import { PrismaClient, type Prisma } from "@prisma/client";
import { roocClassTrees, roocSources } from "./rooc-sourced-skills";

const prisma = new PrismaClient();

async function main() {
  for (const source of roocSources) {
    await prisma.gameDataSource.upsert({
      where: { id: source.id },
      update: {
        name: source.name,
        url: source.url,
        dataUseNote: source.dataUseNote,
        checkedAt: new Date(),
      },
      create: { ...source, checkedAt: new Date() },
    });
  }

  const classes = [
    {
      name: "Lord Knight",
      displayName: "Lorde",
      slug: "lord-knight",
      specializations: ["Cavaleiro de AGI", "Cavaleiro de Lança"],
      description:
        "Lorde é uma classe de combate corpo a corpo que usa espada ou lança. A especialização em AGI prioriza velocidade, crítico e ataques rápidos.",
      mainStats: ["FOR", "AGI"],
      mainAbilities: ["Golpe Fulminante", "Proteção da Vanguarda"],
      difficulty: 2,
      sourceUrl: "https://roocdb.com/pt/classes/2102",
    },
    {
      name: "High Priest",
      displayName: "Sumo Sacerdote",
      slug: "high-priest",
      specializations: ["Exorcista", "Sacerdote Louvor"],
      description:
        "Sumo Sacerdote é a especialização curandeira e suporta o time, combinando cura massiva, conjuração rápida e bônus de equipe.",
      mainStats: ["VIT", "INT"],
      mainAbilities: ["Cura Massiva", "Conjuração Rápida"],
      difficulty: 1,
      sourceUrl: "https://roocdb.com/pt/classes/3102",
    },
    {
      name: "Sniper",
      displayName: "Atirador de Elite",
      slug: "sniper",
      specializations: ["Caçador Falcão", "Armadilha de Caçador"],
      description:
        "Atirador de Elite usa arco e precisão para causar dano à distância, com foco em posicionamento e dano consistente.",
      mainStats: ["AGI", "DEX"],
      mainAbilities: ["Caçador Falcão", "VATQ Suprema"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Paladino",
      displayName: "Paladino",
      slug: "paladino",
      specializations: ["Judex"],
      description:
        "Paladino é uma classe de combate com defesa e dano híbrido, capaz de consumo de vida para causar efeitos poderosos.",
      mainStats: ["FOR", "VIT"],
      mainAbilities: ["Judex", "Ala Sagrada"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Mestre",
      displayName: "Mestre",
      slug: "mestre",
      specializations: ["Ataque Triplo", "Soco Final"],
      description:
        "Mestre combina ataques em sequência e explosões para acumular dano durante a troca de turnos.",
      mainStats: ["AGI", "DEX"],
      mainAbilities: ["Ataque Triplo", "Soco Final"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Arquimago",
      displayName: "Arquimago",
      slug: "arquimago",
      specializations: [
        "Bruxo do Meteoro",
        "Bruxo Gravitacional",
        "Bruxo de Colisão",
      ],
      description:
        "Arquimago lança feitiços de dano alto e controle, com especializações para meteoro, gravidade e colisão.",
      mainStats: ["INT", "AGI"],
      mainAbilities: ["Bruxo do Meteoro", "Saída de Alto Dano"],
      difficulty: 3,
      sourceUrl: null,
    },
    {
      name: "Professor",
      displayName: "Professor",
      slug: "professor",
      specializations: ["Elemento", "Espírito"],
      description:
        "Troca elemental e usa buffs de espírito para manter DPS consistente e sustentar o time.",
      mainStats: ["INT", "AGI"],
      mainAbilities: ["Elemento", "Espírito"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Algoz",
      displayName: "Algoz",
      slug: "algoz",
      specializations: ["Mercenário de CRÍT", "Destruidor de Almas"],
      description:
        "Algoz aposta em crítico e dano alto, com especializações para mercenários e destruição de almas.",
      mainStats: ["AGI", "LUK"],
      mainAbilities: ["Mercenário de CRÍT", "Destruidor de Almas"],
      difficulty: 3,
      sourceUrl: null,
    },
    {
      name: "Desordeiro",
      displayName: "Desordeiro",
      slug: "desordeiro",
      specializations: ["Besta e Punhal"],
      description:
        "Desordeiro usa troca contínua e explosões para causar dano eficiente em combate curto.",
      mainStats: ["AGI", "DEX"],
      mainAbilities: ["Besta e Punhal", "Troca Contínua"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Mestre-Ferreiro",
      displayName: "Mestre-Ferreiro",
      slug: "mestre-ferreiro",
      specializations: ["Carrinho Supremo"],
      description:
        "Mestre-Ferreiro combina vitalidade e dano de habilidade para um carrinho robusto e versátil.",
      mainStats: ["VIT", "FOR"],
      mainAbilities: ["Carrinho Supremo", "Vitalidade Robusta"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Criador",
      displayName: "Criador",
      slug: "criador",
      specializations: ["Arremesso"],
      description:
        "Criador causa dano à distância com arremessos e foco em alvos grandes.",
      mainStats: ["AGI", "DEX"],
      mainAbilities: ["Arremesso", "Dano F a Distância"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Menestrel",
      displayName: "Menestrel",
      slug: "menestrel",
      specializations: ["Rapsódia", "Hino"],
      description:
        "Menestrel é uma classe de suporte com cura alta, bônus de time e canto rápido.",
      mainStats: ["VIT", "INT"],
      mainAbilities: ["Rapsódia", "Hino"],
      difficulty: 1,
      sourceUrl: null,
    },
    {
      name: "Cigana",
      displayName: "Cigana",
      slug: "cigana",
      specializations: ["Rapsódia", "Hino"],
      description:
        "Cigana compartilha o kit de suporte do Menestrel, com foco em cura e bônus de time.",
      mainStats: ["VIT", "INT"],
      mainAbilities: ["Rapsódia", "Hino"],
      difficulty: 1,
      sourceUrl: null,
    },
    {
      name: "Invocador",
      displayName: "Invocador",
      slug: "invocador",
      specializations: ["Fauna", "Selva", "Maré"],
      description:
        "Invocador usa invocações, cura alta e bônus de time para sustentar o combate.",
      mainStats: ["VIT", "INT"],
      mainAbilities: ["Fauna", "Maré"],
      difficulty: 1,
      sourceUrl: null,
    },
    {
      name: "Insurgente",
      displayName: "Insurgente",
      slug: "insurgente",
      specializations: ["Atirador Ascendente"],
      description:
        "Insurgente usa dano alto e controle flexível para liderar a pressão do time.",
      mainStats: ["AGI", "DEX"],
      mainAbilities: ["Atirador Ascendente", "Controle Flexível"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Espadachim",
      displayName: "Espadachim",
      slug: "espadachim",
      specializations: ["Cavaleiro de AGI"],
      description:
        "Espadachim é a classe base de combate corpo a corpo que evolui para especializações de espada e lança.",
      mainStats: ["FOR", "AGI"],
      mainAbilities: ["Cavaleiro de AGI", "Golpe Fulminante"],
      difficulty: 2,
      sourceUrl: null,
    },
    {
      name: "Cavaleiro",
      displayName: "Cavaleiro",
      slug: "cavaleiro",
      specializations: ["Cavaleiro de AGI"],
      description:
        "Cavaleiro evolui para especializações de combate próximo, com foco em agilidade e crítico.",
      mainStats: ["FOR", "AGI"],
      mainAbilities: ["Cavaleiro de AGI", "Perícia com Espada"],
      difficulty: 2,
      sourceUrl: null,
    },
  ];

  for (const gameClass of classes) {
    const classData = {
      name: gameClass.name,
      displayName: gameClass.displayName,
      slug: gameClass.slug,
      specializations: gameClass.specializations,
      description: gameClass.description,
      mainStats: gameClass.mainStats,
      mainAbilities: gameClass.mainAbilities,
      difficulty: gameClass.difficulty,
      sourceUrl: gameClass.sourceUrl,
      verificationStatus: (gameClass.sourceUrl
        ? "SOURCE_REPORTED"
        : "PENDING") as "SOURCE_REPORTED" | "PENDING",
      license:
        "Dados textuais atribuídos à fonte; nenhum asset do jogo incluído.",
    };
    await prisma.gameClass.upsert({
      where: { slug: gameClass.slug },
      update: classData,
      create: classData,
    });
  }

  for (const tree of roocClassTrees) {
    const gameClass = await prisma.gameClass.findUniqueOrThrow({
      where: { slug: tree.classSlug },
    });
    for (const evolutionData of tree.evolutions) {
      const { skills, ...evolution } = evolutionData;
      const record = await prisma.gameClassEvolution.upsert({
        where: {
          gameClassId_tier: { gameClassId: gameClass.id, tier: evolution.tier },
        },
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
          update: {
            sourceId: evolution.sourceId,
            placeholder: true,
            assetUrl: null,
            licenseStatus: "PENDING",
          },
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

  const demo = await prisma.user.upsert({
    where: { email: "demo@rooc.local" },
    update: {},
    create: {
      name: "Build Demo",
      email: "demo@rooc.local",
      gameNick: "Exemplo",
      nickVerified: true,
    },
  });

  const classId = async (name: string) =>
    (await prisma.gameClass.findUniqueOrThrow({ where: { name } })).id;

  function eq(
    slot: string,
    name: string,
    bonuses: Record<string, string | number> = {},
    extra: { refine?: string; set?: string } = {},
  ) {
    return { slot, name, bonuses, ...extra };
  }

  function card(
    slot: string,
    name: string,
    tier: "RECOMMENDED" | "ADVANCED" = "RECOMMENDED",
  ) {
    return { slot, name, tier };
  }

  function setEntry(
    name: string,
    pieces: number,
    target: number,
    bonus: string,
  ) {
    return { name, pieces, target, bonus };
  }

  type BuildContent = "PVE" | "PVP" | "MVP" | "WG";

  async function createBuild(input: {
    name: string;
    description: string;
    className: string;
    specialization: string;
    jobName: string;
    role: string;
    content: BuildContent[];
    baseLevel: number;
    jobLevel: number;
    levelMarks: number[];
    difficulty: number;
    attributes: Record<string, number>;
    skills: { name: string; level: number }[];
    equipment: Prisma.InputJsonValue[];
    cards: Prisma.InputJsonValue[];
    sets: Prisma.InputJsonValue[];
  }) {
    const id = await classId(input.className);
    await prisma.build.create({
      data: {
        authorId: demo.id,
        name: input.name,
        description: input.description,
        classId: id,
        specialization: input.specialization,
        jobName: input.jobName,
        role: input.role,
        content: input.content,
        patchVersion: "2026.11",
        baseLevel: input.baseLevel,
        jobLevel: input.jobLevel,
        levelMarks: input.levelMarks,
        difficulty: input.difficulty,
        origin: "GAME",
        visibility: "PUBLIC",
        status: "PUBLISHED",
        validationStatus: "UNVALIDATED",
        attributes: input.attributes,
        skills: input.skills,
        equipment: input.equipment,
        cards: input.cards,
        sets: input.sets,
        runes: {},
        astrocore: {},
        mechanics: {},
      },
    });
  }

  await createBuild({
    name: "Cavaleiro de AGI — PvE",
    description:
      "Combate próximo para explorar e dar MVP. Foco em agilidade, crítico e velocidade de execução.",
    className: "Lord Knight",
    specialization: "Cavaleiro de AGI",
    jobName: "Cavaleiro de AGI",
    role: "MVP",
    content: ["PVE", "MVP"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 2,
    attributes: { str: 84, agi: 96, vit: 32, int: 12, dex: 46, luk: 14 },
    skills: [
      { name: "Golpe Fulminante", level: 10 },
      { name: "Impacto Explosivo", level: 5 },
      { name: "Provocar", level: 5 },
      { name: "Vigor", level: 10 },
      { name: "Perícia com Espada", level: 10 },
      { name: "Montaria", level: 1 },
      { name: "Perícia em Montaria", level: 5 },
      { name: "Rapidez com Espada", level: 10 },
      { name: "Impacto de Tyr", level: 10 },
      { name: "Proteção da Vanguarda", level: 10 },
      { name: "Avanço Ofensivo", level: 1 },
      { name: "Ataque Robusto", level: 3 },
      { name: "Dedicação", level: 10 },
      { name: "Lâmina de Aura", level: 10 },
      { name: "Frenesi", level: 5 },
      { name: "Ataque Vital", level: 9 },
    ],
    equipment: [
      eq(
        "Chapéu",
        "Capa de Salvador",
        { "PV máximo": 210, AGI: 1 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Boca",
        "Honorário de Salvador",
        { ATQ: 42, "Dano contra Humanoide": "8%" },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Arma",
        "Espada de Salvador",
        { ATQ: 422, DEFF: 745, DEFM: 210 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Capa",
        "Manto de Salvador",
        { "PV máximo": 4692, VIT: 40 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Acessório 1",
        "Anel de Salvador",
        { AGI: 6, Crítico: "3%" },
        { refine: "+2", set: "Eco" },
      ),
      eq(
        "Fantasia",
        "Fantasia de Salvador",
        { "PV máximo": 300 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Armadura",
        "Armadura de Salvador",
        { DEFM: 320, DEFF: 420 },
        { refine: "+3" },
      ),
      eq(
        "Sapatos",
        "Botas de Salvador",
        { Velocidade: "5%" },
        { refine: "+2" },
      ),
    ],
    cards: [
      card("Arma", "Carta Ilusória: Hidra"),
      card("Arma", "Carta Ilusória: Minorous"),
      card("Acessório 1", "Carta: Maior General", "ADVANCED"),
      card("Armadura", "Carta: Kobold", "ADVANCED"),
      card("Sapatos", "Carta: Matyr"),
      card("Face", "Carta: Esqueleto Operário", "ADVANCED"),
    ],
    sets: [
      setEntry("Eco", 6, 6, "Fortalecimento +30"),
      setEntry("Sintonia", 2, 6, "Encantamento 10 por peça"),
    ],
  });

  await createBuild({
    name: "Exorcista — Cura e Suporte",
    description:
      "Build curandeira para explorar em grupo. Prioriza mana, cura massiva e bônus de time.",
    className: "High Priest",
    specialization: "Exorcista",
    jobName: "Exorcista",
    role: "MVP",
    content: ["PVE"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 1,
    attributes: { str: 20, agi: 30, vit: 110, int: 120, dex: 24, luk: 10 },
    skills: [
      { name: "Meditatio", level: 10 },
      { name: "Riqueza de Espírito", level: 5 },
      { name: "Assumptio", level: 10 },
      { name: "Basílica", level: 5 },
      { name: "Lex Divina", level: 5 },
      { name: "Lex Aeterna", level: 5 },
      { name: "Suffragium", level: 3 },
      { name: "Judex", level: 10 },
      { name: "Ala Sagrada", level: 10 },
      { name: "Destino Vinculado", level: 10 },
      { name: "Lauda Agnus", level: 1 },
      { name: "Salto de Fé", level: 1 },
      { name: "Epiclesis", level: 3 },
    ],
    equipment: [
      eq(
        "Chapéu",
        "São Pedro",
        { "PV máximo": 320, INT: 12 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Boca",
        "Livro de São Pedro",
        { INT: 24, Cura: "5%" },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Arma",
        "Cajado de São Pedro",
        { ATQ: 180, INT: 80 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Capa",
        "Manto de São Pedro",
        { "PV máximo": 520, INT: 30 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Acessório 1",
        "Anel de São Pedro",
        { INT: 18, Cura: "4%" },
        { refine: "+2", set: "Sintonia" },
      ),
      eq(
        "Fantasia",
        "Fantasia de São Pedro",
        { "PV máximo": 380 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Armadura",
        "Armadura de São Pedro",
        { DEFM: 280, VIT: 60 },
        { refine: "+3" },
      ),
      eq(
        "Sapatos",
        "Botas de São Pedro",
        { Velocidade: "4%" },
        { refine: "+2" },
      ),
    ],
    cards: [
      card("Arma", "Carta: Louva-a-Deus"),
      card("Acessório 1", "Carta: Kobold", "ADVANCED"),
      card("Armadura", "Carta: Cãibra"),
      card("Sapatos", "Carta: Matyr"),
      card("Face", "Carta: Golem", "ADVANCED"),
    ],
    sets: [
      setEntry("Sintonia", 4, 6, "Encantamento 10 por peça"),
      setEntry("Eco", 3, 6, "Fortalecimento +30"),
    ],
  });

  await createBuild({
    name: "Caçador Falcão — Precisão",
    description:
      "Dano à distância para PvE e PvP. Foco em agilidade, precisão e alcance.",
    className: "Sniper",
    specialization: "Caçador Falcão",
    jobName: "Caçador Falcão",
    role: "MVP",
    content: ["PVE", "PVP"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 2,
    attributes: { str: 20, agi: 110, vit: 40, int: 20, dex: 120, luk: 14 },
    skills: [
      { name: "Raio", level: 10 },
      { name: "Duplo Tiro", level: 10 },
      { name: "Disparo Aéreo", level: 5 },
      { name: "Rasteira", level: 5 },
      { name: "Percurso", level: 10 },
      { name: "Velocidade", level: 10 },
      { name: "Armadilha", level: 5 },
      { name: "Explosão de Arco", level: 10 },
      { name: "Primeiro Tiro", level: 1 },
      { name: "Ataque Alternado", level: 10 },
    ],
    equipment: [
      eq(
        "Arma",
        "Arco Falcon",
        { ATQ: 360, DEX: 40 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Capa",
        "Manto do Caçador",
        { "PV máximo": 260, AGI: 20 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Acessório 1",
        "Quiver de Falcon",
        { DEX: 24, Velocidade: "5%" },
        { refine: "+2", set: "Eco" },
      ),
      eq(
        "Armadura",
        "Armadura do Caçador",
        { DEFM: 240, DEX: 30 },
        { refine: "+3" },
      ),
      eq("Sapatos", "Botas de Falcão", { Velocidade: "8%" }, { refine: "+3" }),
      eq(
        "Fantasia",
        "Fantasia do Caçador",
        { "PV máximo": 220 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Mão secundária",
        "Escudo de Falcon",
        { DEFM: 160, DEFF: 180 },
        { refine: "+2" },
      ),
    ],
    cards: [
      card("Arma", "Carta Ilusória: Esqueleto Operário"),
      card("Acessório 1", "Carta: Maior General", "ADVANCED"),
      card("Armadura", "Carta: Kobold"),
      card("Sapatos", "Carta: Matyr"),
      card("Mão secundária", "Carta: Golem", "ADVANCED"),
    ],
    sets: [
      setEntry("Eco", 4, 6, "Fortalecimento +30"),
      setEntry("Sintonia", 2, 6, "Encantamento 10 por peça"),
    ],
  });

  await createBuild({
    name: "Judex — Dano e Defesa",
    description:
      "Combate híbrido para MVP. Usa consumo de vida para causar dano e mantém defesa equilibrada.",
    className: "Paladino",
    specialization: "Judex",
    jobName: "Judex",
    role: "MVP",
    content: ["PVE"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 2,
    attributes: { str: 120, agi: 40, vit: 100, int: 20, dex: 30, luk: 10 },
    skills: [
      { name: "Judex", level: 10 },
      { name: "Ala Sagrada", level: 10 },
      { name: "Ataque Sagrado", level: 10 },
      { name: "Bloqueio Sagrado", level: 10 },
      { name: "Renovação", level: 5 },
      { name: "Escudo Divino", level: 5 },
      { name: "Golpe do Sol", level: 10 },
      { name: "Proteção do Aliado", level: 10 },
      { name: "Consumo de Vida", level: 1 },
      { name: "Fúria de Ferro", level: 5 },
    ],
    equipment: [
      eq(
        "Arma",
        "Espada de Judex",
        { ATQ: 480, DEFF: 300 },
        { refine: "+4", set: "Eco" },
      ),
      eq(
        "Mão secundária",
        "Escudo de Judex",
        { DEFM: 420, DEFF: 380 },
        { refine: "+4", set: "Eco" },
      ),
      eq(
        "Armadura",
        "Armadura de Judex",
        { DEFM: 460, VIT: 80 },
        { refine: "+3" },
      ),
      eq(
        "Capa",
        "Manto de Judex",
        { "PV máximo": 620, FOR: 30 },
        { refine: "+3", set: "Eco" },
      ),
      eq("Sapatos", "Botas de Judex", { Velocidade: "4%" }, { refine: "+2" }),
      eq(
        "Acessório 1",
        "Anel de Judex",
        { FOR: 20, Crítico: "3%" },
        { refine: "+2", set: "Eco" },
      ),
    ],
    cards: [
      card("Arma", "Carta: Louva-a-Deus"),
      card("Mão secundária", "Carta: Maior General"),
      card("Armadura", "Carta: Kobold"),
      card("Acessório 1", "Carta: Matyr", "ADVANCED"),
    ],
    sets: [
      setEntry("Eco", 5, 6, "Fortalecimento +30"),
      setEntry("Sintonia", 2, 6, "Encantamento 10 por peça"),
    ],
  });

  await createBuild({
    name: "Ataque Triplo — Sequência",
    description:
      "Dano em sequência para PvE e PvP. Foco em agilidade, dex e acúmulo de crítico.",
    className: "Mestre",
    specialization: "Ataque Triplo",
    jobName: "Ataque Triplo",
    role: "MVP",
    content: ["PVE", "PVP"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 2,
    attributes: { str: 30, agi: 120, vit: 50, int: 20, dex: 110, luk: 16 },
    skills: [
      { name: "Ataque Triplo", level: 10 },
      { name: "Soco Final", level: 10 },
      { name: "Ataque Rápido", level: 10 },
      { name: "Ataque Duplo", level: 5 },
      { name: "Reflexo", level: 10 },
      { name: "Frenesi", level: 5 },
      { name: "Golpe Crítico", level: 10 },
      { name: "Deslocamento", level: 5 },
      { name: "Precisão", level: 10 },
      { name: "Explosão", level: 10 },
    ],
    equipment: [
      eq(
        "Arma",
        "Dual Blade de Mestre",
        { ATQ: 420, DEX: 50 },
        { refine: "+4", set: "Eco" },
      ),
      eq(
        "Armadura",
        "Armadura de Mestre",
        { DEFM: 300, AGI: 30 },
        { refine: "+3" },
      ),
      eq(
        "Capa",
        "Manto de Mestre",
        { "PV máximo": 400, AGI: 20 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Acessório 1",
        "Anel de Mestre",
        { DEX: 24, Crítico: "4%" },
        { refine: "+2", set: "Eco" },
      ),
      eq("Sapatos", "Botas de Mestre", { Velocidade: "6%" }, { refine: "+3" }),
      eq(
        "Fantasia",
        "Fantasia de Mestre",
        { "PV máximo": 300 },
        { refine: "+3" },
      ),
    ],
    cards: [
      card("Arma", "Carta Ilusória: Minorous"),
      card("Acessório 1", "Carta: Kobold", "ADVANCED"),
      card("Armadura", "Carta: Cãibra"),
      card("Sapatos", "Carta: Matyr"),
    ],
    sets: [
      setEntry("Eco", 4, 6, "Fortalecimento +30"),
      setEntry("Sintonia", 2, 6, "Encantamento 10 por peça"),
    ],
  });

  await createBuild({
    name: "Bruxo do Meteoro — Dano Alto",
    description:
      "Dano de habilidade para PvE. Foco em inteligência, feitiços poderosos e saída de dano.",
    className: "Arquimago",
    specialization: "Bruxo do Meteoro",
    jobName: "Bruxo do Meteoro",
    role: "MVP",
    content: ["PVE"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 3,
    attributes: { str: 10, agi: 60, vit: 60, int: 140, dex: 40, luk: 12 },
    skills: [
      { name: "Meteoro", level: 10 },
      { name: "Gravidade", level: 10 },
      { name: "Colisão", level: 10 },
      { name: "Raio", level: 10 },
      { name: "Tempestade", level: 10 },
      { name: "Gelo", level: 5 },
      { name: "Fogo", level: 5 },
      { name: "Vento", level: 5 },
      { name: "Mutação", level: 5 },
      { name: "Sorceria", level: 10 },
    ],
    equipment: [
      eq(
        "Arma",
        "Cajado de Meteoro",
        { ATQ: 260, INT: 120 },
        { refine: "+4", set: "Eco" },
      ),
      eq(
        "Capa",
        "Manto de Meteoro",
        { "PV máximo": 380, INT: 40 },
        { refine: "+3", set: "Eco" },
      ),
      eq(
        "Acessório 1",
        "Anel de Meteoro",
        { INT: 30, Dano: "5%" },
        { refine: "+2", set: "Eco" },
      ),
      eq(
        "Armadura",
        "Armadura de Meteoro",
        { DEFM: 260, INT: 40 },
        { refine: "+3" },
      ),
      eq("Sapatos", "Botas de Meteoro", { Velocidade: "4%" }, { refine: "+2" }),
      eq(
        "Fantasia",
        "Fantasia de Meteoro",
        { "PV máximo": 280 },
        { refine: "+3" },
      ),
    ],
    cards: [
      card("Arma", "Carta Ilusória: Hidra"),
      card("Acessório 1", "Carta: Maior General", "ADVANCED"),
      card("Armadura", "Carta: Esqueleto Operário"),
      card("Sapatos", "Carta: Matyr"),
    ],
    sets: [
      setEntry("Eco", 4, 6, "Fortalecimento +30"),
      setEntry("Sintonia", 2, 6, "Encantamento 10 por peça"),
    ],
  });

  await createBuild({
    name: "Rapsódia — Cura e Time",
    description:
      "Suporte para explorar em grupo. Foco em cura alta, bônus de time e canto rápido.",
    className: "Menestrel",
    specialization: "Rapsódia",
    jobName: "Rapsódia",
    role: "MVP",
    content: ["PVE"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 1,
    attributes: { str: 20, agi: 30, vit: 120, int: 130, dex: 24, luk: 12 },
    skills: [
      { name: "Rapsódia", level: 10 },
      { name: "Hino", level: 10 },
      { name: "Cura Massiva", level: 10 },
      { name: "Bênção de Time", level: 10 },
      { name: "Regeneração", level: 10 },
      { name: "Proteção", level: 5 },
      { name: "Acelerar", level: 5 },
      { name: "Reforço", level: 10 },
      { name: "Encantamento", level: 5 },
      { name: "Lauda", level: 1 },
    ],
    equipment: [
      eq(
        "Arma",
        "Cajado de Rapsódia",
        { ATQ: 180, INT: 100 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Capa",
        "Manto de Rapsódia",
        { "PV máximo": 520, INT: 40 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Acessório 1",
        "Anel de Rapsódia",
        { INT: 24, Cura: "5%" },
        { refine: "+2", set: "Sintonia" },
      ),
      eq(
        "Armadura",
        "Armadura de Rapsódia",
        { DEFM: 300, VIT: 80 },
        { refine: "+3" },
      ),
      eq(
        "Sapatos",
        "Botas de Rapsódia",
        { Velocidade: "4%" },
        { refine: "+2" },
      ),
      eq(
        "Fantasia",
        "Fantasia de Rapsódia",
        { "PV máximo": 400 },
        { refine: "+3", set: "Sintonia" },
      ),
    ],
    cards: [
      card("Arma", "Carta: Louva-a-Deus"),
      card("Acessório 1", "Carta: Kobold", "ADVANCED"),
      card("Armadura", "Carta: Cãibra"),
      card("Sapatos", "Carta: Matyr"),
    ],
    sets: [
      setEntry("Sintonia", 4, 6, "Encantamento 10 por peça"),
      setEntry("Eco", 3, 6, "Fortalecimento +30"),
    ],
  });

  await createBuild({
    name: "Fauna — Invocação e Suporte",
    description:
      "Invocação para PvE. Foco em vitalidade, inteligência e bônus de time.",
    className: "Invocador",
    specialization: "Fauna",
    jobName: "Fauna",
    role: "MVP",
    content: ["PVE"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 1,
    attributes: { str: 20, agi: 30, vit: 120, int: 120, dex: 24, luk: 14 },
    skills: [
      { name: "Invocação", level: 10 },
      { name: "Fauna", level: 10 },
      { name: "Cura", level: 10 },
      { name: "Bênção", level: 10 },
      { name: "Escudo", level: 10 },
      { name: "Reforço", level: 5 },
      { name: "Acelerar", level: 5 },
      { name: "Proteção", level: 10 },
      { name: "Regeneração", level: 5 },
      { name: "Chamado", level: 1 },
    ],
    equipment: [
      eq(
        "Arma",
        "Cajado de Fauna",
        { ATQ: 200, INT: 110 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Capa",
        "Manto de Fauna",
        { "PV máximo": 540, INT: 40 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Acessório 1",
        "Anel de Fauna",
        { INT: 24, Cura: "4%" },
        { refine: "+2", set: "Sintonia" },
      ),
      eq(
        "Armadura",
        "Armadura de Fauna",
        { DEFM: 320, VIT: 90 },
        { refine: "+3" },
      ),
      eq("Sapatos", "Botas de Fauna", { Velocidade: "4%" }, { refine: "+2" }),
      eq(
        "Fantasia",
        "Fantasia de Fauna",
        { "PV máximo": 420 },
        { refine: "+3", set: "Sintonia" },
      ),
    ],
    cards: [
      card("Arma", "Carta: Golem"),
      card("Acessório 1", "Carta: Kobold", "ADVANCED"),
      card("Armadura", "Carta: Cãibra"),
      card("Sapatos", "Carta: Matyr"),
    ],
    sets: [
      setEntry("Sintonia", 4, 6, "Encantamento 10 por peça"),
      setEntry("Eco", 3, 6, "Fortalecimento +30"),
    ],
  });

  await createBuild({
    name: "Hino — Canto e Time",
    description:
      "Suporte para PvE. Foco em cura, bônus de time e canto rápido.",
    className: "Cigana",
    specialization: "Hino",
    jobName: "Hino",
    role: "MVP",
    content: ["PVE"],
    baseLevel: 70,
    jobLevel: 110,
    levelMarks: [70, 100, 110],
    difficulty: 1,
    attributes: { str: 20, agi: 30, vit: 120, int: 130, dex: 24, luk: 12 },
    skills: [
      { name: "Hino", level: 10 },
      { name: "Rapsódia", level: 10 },
      { name: "Cura Massiva", level: 10 },
      { name: "Bênção de Time", level: 10 },
      { name: "Regeneração", level: 10 },
      { name: "Proteção", level: 5 },
      { name: "Acelerar", level: 5 },
      { name: "Reforço", level: 10 },
      { name: "Encantamento", level: 5 },
      { name: "Lauda", level: 1 },
    ],
    equipment: [
      eq(
        "Arma",
        "Cajado de Hino",
        { ATQ: 190, INT: 110 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Capa",
        "Manto de Hino",
        { "PV máximo": 540, INT: 40 },
        { refine: "+3", set: "Sintonia" },
      ),
      eq(
        "Acessório 1",
        "Anel de Hino",
        { INT: 24, Cura: "5%" },
        { refine: "+2", set: "Sintonia" },
      ),
      eq(
        "Armadura",
        "Armadura de Hino",
        { DEFM: 320, VIT: 90 },
        { refine: "+3" },
      ),
      eq("Sapatos", "Botas de Hino", { Velocidade: "4%" }, { refine: "+2" }),
      eq(
        "Fantasia",
        "Fantasia de Hino",
        { "PV máximo": 420 },
        { refine: "+3", set: "Sintonia" },
      ),
    ],
    cards: [
      card("Arma", "Carta: Louva-a-Deus"),
      card("Acessório 1", "Carta: Kobold", "ADVANCED"),
      card("Armadura", "Carta: Cãibra"),
      card("Sapatos", "Carta: Matyr"),
    ],
    sets: [
      setEntry("Sintonia", 4, 6, "Encantamento 10 por peça"),
      setEntry("Eco", 3, 6, "Fortalecimento +30"),
    ],
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
