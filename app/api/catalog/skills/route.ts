import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const className = request.nextUrl.searchParams.get("className");
  if (!className) return NextResponse.json({ error: "Classe obrigatória" }, { status: 400 });

  const gameClass = await prisma.gameClass.findFirst({
    where: { name: { equals: className, mode: "insensitive" } },
    include: {
      evolutions: {
        orderBy: { tier: "asc" },
        include: {
          skills: {
            orderBy: { sortOrder: "asc" },
            include: {
              requirements: {
                where: { verificationStatus: "VERIFIED" },
                include: { requiredSkill: { select: { id: true, name: true } } },
              },
              effects: { where: { verificationStatus: "VERIFIED" }, orderBy: { level: "asc" } },
              asset: true,
            },
          },
        },
      },
    },
  });

  if (!gameClass) return NextResponse.json({ error: "Classe não encontrada" }, { status: 404 });

  return NextResponse.json({
    className: gameClass.name,
    classVerificationStatus: gameClass.verificationStatus,
    sourceUrl: gameClass.sourceUrl,
    evolutions: gameClass.evolutions.map((evolution) => ({
      id: evolution.id,
      tier: evolution.tier,
      name: evolution.name,
      skillPointCap: evolution.skillPointCap,
      verificationStatus: evolution.verificationStatus,
      skills: evolution.skills.map((skill) => ({
        id: skill.id,
        name: skill.name,
        description: skill.description,
        maxLevel: skill.maxLevel,
        verificationStatus: skill.verificationStatus,
        requirementsVerified: skill.requirementsVerified,
        effectsVerified: skill.effectsVerified,
        iconUrl: skill.asset?.licenseStatus === "LICENSED" && skill.asset.verificationStatus === "VERIFIED" ? skill.asset.assetUrl : null,
        requirements: skill.requirements.map((requirement) => ({
          skillId: requirement.requiredSkillId,
          skillName: requirement.requiredSkill.name,
          level: requirement.requiredLevel,
        })),
        effects: skill.effects.map((effect) => ({ level: effect.level, description: effect.description })),
      })),
    })),
    limitations: [
      "Dados listados pela fonte comunitária; compatibilidade com o servidor América ainda não foi confirmada independentemente.",
      "Pré-requisitos, efeitos por nível e ícones licenciados são omitidos enquanto não estiverem verificados.",
    ],
  });
}
