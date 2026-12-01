import { PrismaClient } from "@prisma/client";
import { roocClassTrees, roocSources } from "./rooc-sourced-skills";

const prisma = new PrismaClient();

async function main() {
  for (const source of roocSources) {
    await prisma.gameDataSource.upsert({
      where: { id: source.id },
      update: { name: source.name, url: source.url, dataUseNote: source.dataUseNote, checkedAt: new Date() },
      create: { ...source, checkedAt: new Date() },
    });
  }

  const classes = [
    { name: "Lord Knight", slug: "lord-knight", specializations: ["Spear", "Two-Hand Sword"], sourceUrl: "https://roocdb.com/pt/classes/2102" },
    { name: "High Priest", slug: "high-priest", specializations: ["Full Support", "Melee", "Magic"], sourceUrl: "https://roocdb.com/pt/classes/3102" },
    { name: "Sniper", slug: "sniper", specializations: ["Bow", "Gunslinger"], sourceUrl: null },
  ];

  for (const gameClass of classes) {
    await prisma.gameClass.upsert({
      where: { slug: gameClass.slug },
      update: {
        name: gameClass.name,
        specializations: gameClass.specializations,
        sourceUrl: gameClass.sourceUrl,
        verificationStatus: gameClass.sourceUrl ? "SOURCE_REPORTED" : "PENDING",
        license: "Dados textuais atribuídos à fonte; nenhum asset do jogo incluído.",
      },
      create: {
        ...gameClass,
        verificationStatus: gameClass.sourceUrl ? "SOURCE_REPORTED" : "PENDING",
        license: "Dados textuais atribuídos à fonte; nenhum asset do jogo incluído.",
      },
    });
  }

  for (const tree of roocClassTrees) {
    const gameClass = await prisma.gameClass.findUniqueOrThrow({ where: { slug: tree.classSlug } });
    for (const evolutionData of tree.evolutions) {
      const { skills, ...evolution } = evolutionData;
      const record = await prisma.gameClassEvolution.upsert({
        where: { gameClassId_tier: { gameClassId: gameClass.id, tier: evolution.tier } },
        update: {
          name: evolution.name,
          skillPointCap: evolution.skillPointCap,
          sourceId: evolution.sourceId,
          verificationStatus: evolution.verificationStatus,
        },
        create: {
          ...evolution,
          gameClassId: gameClass.id,
        },
      });

      for (const [order, [skillSlug, name, maxLevel]] of skills.entries()) {
        const slug = `${tree.classSlug}:${skillSlug}`;
        const skill = await prisma.gameSkill.upsert({
          where: { slug },
          update: {
            evolutionId: record.id,
            name,
            maxLevel,
            sortOrder: order,
            sourceId: evolution.sourceId,
            verificationStatus: "SOURCE_REPORTED",
          },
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
          update: { sourceId: evolution.sourceId, placeholder: true, assetUrl: null, licenseStatus: "PENDING" },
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
