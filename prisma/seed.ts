import { PrismaClient } from "@prisma/client";
import { gameClasses } from "../lib/game-classes";
import { roocClassTrees, roocSources } from "./rooc-sourced-skills";

const prisma = new PrismaClient();

async function main() {
  for (const source of roocSources) {
    await prisma.gameDataSource.upsert({
      where: { id: source.id },
      update: {},
      create: { ...source, checkedAt: new Date() },
    });
  }

  for (const gameClass of gameClasses) {
    await prisma.gameClass.upsert({
      where: { slug: gameClass.slug },
      update: {},
      create: {
        name: gameClass.name,
        slug: gameClass.slug,
        specializations: gameClass.specializations,
        sourceUrl: gameClass.sourceUrl,
        verificationStatus: gameClass.verificationStatus,
        license: "Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.",
      },
    });
  }

  for (const tree of roocClassTrees) {
    const gameClass = await prisma.gameClass.findUniqueOrThrow({ where: { slug: tree.classSlug } });
    for (const evolutionData of tree.evolutions) {
      const { skills, ...evolution } = evolutionData;
      const record = await prisma.gameClassEvolution.upsert({
        where: { gameClassId_tier: { gameClassId: gameClass.id, tier: evolution.tier } },
        update: {},
        create: {
          ...evolution,
          gameClassId: gameClass.id,
        },
      });

      for (const [order, [skillSlug, name, maxLevel]] of skills.entries()) {
        const slug = `${tree.classSlug}:${skillSlug}`;
        const skill = await prisma.gameSkill.upsert({
          where: { slug },
          update: {},
          create: {
            id: `skill-${slug}`,
            evolutionId: record.id,
            slug,
            name,
            maxLevel,
            sortOrder: order,
            sourceId: evolution.sourceId,
            verificationStatus: "SOURCE_REPORTED",
          },
        });

        await prisma.gameAsset.upsert({
          where: { skillId: skill.id },
          update: {},
          create: {
            id: `asset-${skill.id}`,
            skillId: skill.id,
            sourceId: evolution.sourceId,
            placeholder: true,
            licenseStatus: "PENDING",
          },
        });
      }
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
