import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildSchema } from "@/lib/validation";
import { validateSkillSelections } from "@/lib/skill-allocation";
import {
  getBuildValidationStatus,
  getClassSkillRules,
} from "@/lib/skill-catalog";
import type { BuildContent, Prisma } from "@prisma/client";

type SessionShape = { user?: { id?: string } } | null;
type BuildShape = {
  id: string;
  authorId: string;
  status: "DRAFT" | "PUBLISHED";
  visibility: "PUBLIC" | "PRIVATE" | "FRIENDS" | "GUILD";
};

async function canRead(session: SessionShape, build: BuildShape | null) {
  if (!build) return false;
  if (build.status === "DRAFT" && session?.user?.id !== build.authorId)
    return false;
  if (build.visibility === "PUBLIC") return true;
  const userId = session?.user?.id;
  if (!userId) return false;
  if (build.authorId === userId) return true;
  if (build.visibility === "FRIENDS") {
    return !!(await prisma.friendship.findFirst({
      where: {
        status: "ACCEPTED",
        OR: [
          { requesterId: userId, recipientId: build.authorId },
          { requesterId: build.authorId, recipientId: userId },
        ],
      },
    }));
  }
  if (build.visibility === "GUILD") {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    return !!user && ["MODERATOR", "ADMIN"].includes(user.role);
  }
  return false;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  try {
    const build = await prisma.build.findUnique({
      where: { id: params.id },
      include: {
        author: true,
        class: true,
        skillSelections: {
          include: { skill: { include: { evolution: true } } },
        },
        comments: { include: { author: true } },
      },
    });
    if (!(await canRead(session as unknown as SessionShape, build)))
      return NextResponse.json({ error: "Acesso negado" }, { status: 404 });
    return NextResponse.json(build);
  } catch {
    return NextResponse.json(
      { error: "Build não encontrada" },
      { status: 404 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const parsed = buildSchema.partial().safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  const build = await prisma.build.findUnique({
    where: { id: params.id },
    include: { class: true, skillSelections: true },
  });
  if (!build || build.authorId !== session.user.id)
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  const nextClass = parsed.data.className
    ? await prisma.gameClass.findFirst({
        where: { name: parsed.data.className },
      })
    : build.class;
  if (!nextClass)
    return NextResponse.json({ error: "Classe inválida" }, { status: 400 });
  const classChanged = nextClass.id !== build.classId;
  const selectedSkills =
    parsed.data.skillSelections ??
    (classChanged
      ? []
      : build.skillSelections.map(({ skillId, level }) => ({
          skillId,
          level,
        })));
  const catalog = await getClassSkillRules(nextClass.id);
  const skillError = validateSkillSelections(selectedSkills, catalog.rules);
  if (skillError)
    return NextResponse.json({ error: skillError }, { status: 400 });
  const validationStatus = getBuildValidationStatus(
    nextClass.verificationStatus,
    catalog.evolutions,
    catalog.rules,
    selectedSkills.map((selection) => selection.skillId),
  );
  const draft = parsed.data.draft ?? build.status === "DRAFT";
  const content = parsed.data.content?.map((value): BuildContent =>
    value === "PvE"
      ? "PVE"
      : value === "PvP"
        ? "PVP"
        : value === "MVP"
          ? "MVP"
          : "WG",
  );

  const updated = await prisma.$transaction(async (transaction) => {
    await transaction.buildVersion.create({
      data: {
        buildId: build.id,
        snapshot: build as unknown as Prisma.InputJsonValue,
        note: "Versão anterior",
      },
    });
    return transaction.build.update({
      where: { id: params.id },
      data: {
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.description !== undefined
          ? { description: parsed.data.description }
          : {}),
        ...(parsed.data.className !== undefined
          ? { classId: nextClass.id }
          : {}),
        ...(parsed.data.specialization !== undefined
          ? { specialization: parsed.data.specialization }
          : {}),
        ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
        ...(parsed.data.visibility !== undefined ||
        parsed.data.draft !== undefined
          ? {
              visibility: draft
                ? "PRIVATE"
                : (parsed.data.visibility ?? build.visibility),
            }
          : {}),
        ...(parsed.data.patchVersion !== undefined
          ? { patchVersion: parsed.data.patchVersion }
          : {}),
        ...(parsed.data.baseLevel !== undefined
          ? { baseLevel: parsed.data.baseLevel }
          : {}),
        ...(parsed.data.jobLevel !== undefined
          ? { jobLevel: parsed.data.jobLevel }
          : {}),
        ...(parsed.data.gameServer !== undefined
          ? { gameServer: parsed.data.gameServer }
          : {}),
        ...(content ? { content } : {}),
        ...(parsed.data.attributes
          ? { attributes: parsed.data.attributes as Prisma.InputJsonValue }
          : {}),
        ...(parsed.data.equipment
          ? { equipment: parsed.data.equipment as Prisma.InputJsonValue }
          : {}),
        ...(parsed.data.cards
          ? { cards: parsed.data.cards as Prisma.InputJsonValue }
          : {}),
        ...(parsed.data.sets !== undefined
          ? { sets: parsed.data.sets as Prisma.InputJsonValue }
          : {}),
        ...(parsed.data.runes
          ? { runes: parsed.data.runes as Prisma.InputJsonValue }
          : {}),
        ...(parsed.data.astrocore
          ? { astrocore: parsed.data.astrocore as Prisma.InputJsonValue }
          : {}),
        ...(parsed.data.mechanics
          ? { mechanics: parsed.data.mechanics as Prisma.InputJsonValue }
          : {}),
        status: draft ? "DRAFT" : "PUBLISHED",
        validationStatus,
        skillSelections: {
          deleteMany: {},
          create: selectedSkills.map(({ skillId, level }) => ({
            skillId,
            level,
          })),
        },
      },
    });
  });
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const build = await prisma.build.findUnique({ where: { id: params.id } });
  if (!build || build.authorId !== session.user.id)
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  await prisma.build.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
