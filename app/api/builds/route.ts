import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildSchema } from "@/lib/validation";
import { isRateLimited } from "@/lib/rate-limit";
import type { BuildContent, Prisma } from "@prisma/client";
import { validateSkillSelections } from "@/lib/skill-allocation";
import {
  getBuildValidationStatus,
  getClassSkillRules,
} from "@/lib/skill-catalog";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");
  try {
    const builds = await prisma.build.findMany({
      where: {
        status: "PUBLISHED",
        visibility: "PUBLIC",
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        author: { select: { name: true, gameNick: true } },
        class: true,
        _count: { select: { likes: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(builds);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (isRateLimited(`build:${session.user.id}`, 10, 60_000))
    return NextResponse.json({ error: "Muitas tentativas" }, { status: 429 });
  const parsed = buildSchema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  try {
    const gameClass = await prisma.gameClass.findFirst({
      where: { name: parsed.data.className },
    });
    if (!gameClass)
      return NextResponse.json({ error: "Classe inválida" }, { status: 400 });
    const selectedSkills = parsed.data.skillSelections ?? [];
    const catalog = await getClassSkillRules(gameClass.id);
    const skillError = validateSkillSelections(selectedSkills, catalog.rules);
    if (skillError)
      return NextResponse.json({ error: skillError }, { status: 400 });
    const validationStatus = getBuildValidationStatus(
      gameClass.verificationStatus,
      catalog.evolutions,
      catalog.rules,
      selectedSkills.map((selection) => selection.skillId),
    );
    const content: BuildContent[] = parsed.data.content.map((value) => {
      if (value === "PvE") return "PVE";
      if (value === "PvP") return "PVP";
      if (value === "MVP") return "MVP";
      return "WG";
    });
    const build = await prisma.$transaction(async (transaction) => {
      const created = await transaction.build.create({
        data: {
          authorId: session.user.id,
          name: parsed.data.name,
          description: parsed.data.description,
          classId: gameClass.id,
          specialization: parsed.data.specialization,
          role: parsed.data.role,
          gameServer: parsed.data.gameServer ?? "AMERICAS",
          baseLevel: parsed.data.baseLevel ?? 1,
          jobLevel: parsed.data.jobLevel ?? 1,
          content,
          patchVersion: parsed.data.patchVersion,
          visibility: parsed.data.draft ? "PRIVATE" : parsed.data.visibility,
          status: parsed.data.draft ? "DRAFT" : "PUBLISHED",
          validationStatus,
          attributes: parsed.data.attributes as Prisma.InputJsonValue,
          skills: [] as Prisma.InputJsonValue,
          skillSelections: {
            create: selectedSkills.map(({ skillId, level }) => ({
              skillId,
              level,
            })),
          },
          equipment: parsed.data.equipment as Prisma.InputJsonValue,
          cards: parsed.data.cards as Prisma.InputJsonValue,
          sets: (parsed.data.sets ?? []) as Prisma.InputJsonValue,
          runes: (parsed.data.runes ?? {}) as Prisma.InputJsonValue,
          astrocore: (parsed.data.astrocore ?? {}) as Prisma.InputJsonValue,
          mechanics: (parsed.data.mechanics ?? {}) as Prisma.InputJsonValue,
        },
      });
      await transaction.buildVersion.create({
        data: {
          buildId: created.id,
          snapshot: created,
          note: "Versão inicial",
        },
      });
      return created;
    });
    return NextResponse.json(build, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível salvar a build" },
      { status: 500 },
    );
  }
}
