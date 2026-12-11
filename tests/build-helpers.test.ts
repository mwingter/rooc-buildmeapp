import { describe, expect, it } from "vitest";
import {
  contentLabel,
  deriveSets,
  difficultyLabel,
  formatLevels,
  getBuildSkills,
  maxLevel,
  normalizeEquipment,
  normalizeSets,
  originLabel,
  parseBonusText,
  sumEquipmentBonuses,
  type EquipmentItem,
} from "../lib/build-types";

describe("parseBonusText", () => {
  it("parses numeric and percentage bonuses", () => {
    expect(
      parseBonusText(
        "ATQ: +422\nDano contra Humanoide: 8%\nPV máximo: 4.692\nForça: 1,5",
      ),
    ).toEqual({
      ATQ: 422,
      "Dano contra Humanoide": "8%",
      "PV máximo": 4692,
      Força: 1.5,
    });
  });

  it("ignores malformed lines", () => {
    expect(parseBonusText("\nsem valor\n: vazio\nOk: ruim\n")).toEqual({
      Ok: "ruim",
    });
  });

  it("returns an empty object for missing text", () => {
    expect(parseBonusText(null)).toEqual({});
  });
});

describe("sumEquipmentBonuses", () => {
  it("adds bonuses from items and bonus text", () => {
    const items = [
      {
        slot: "Arma",
        name: "Espada",
        bonuses: { ATQ: 100, "Dano contra Humanoide": "8%" },
        bonusText: "DEFF: 745",
      },
      {
        slot: "Armadura",
        name: "Armadura",
        bonuses: { "Dano contra Humanoide": "8%" },
        bonusText: "ATQ: +222\nDano contra Humanoide: 5%",
      },
    ] as EquipmentItem[];

    const totals = sumEquipmentBonuses(items);
    const byLabel = Object.fromEntries(
      totals.map(({ label, value }) => [label, value]),
    );

    expect(byLabel.ATQ).toBe("+322");
    expect(byLabel.DEFF).toBe("+745");
    expect(byLabel["Dano contra Humanoide"]).toBe("+13%");
  });
});

describe("normalizeEquipment / normalizeSets", () => {
  it("drops rows without a slot and name", () => {
    expect(
      normalizeEquipment([
        { slot: "Arma", name: "Espada" },
        { slot: "", name: "Incompleto" },
        { name: "Sem slot" },
      ]),
    ).toEqual([
      {
        slot: "Arma",
        name: "Espada",
        icon: null,
        refine: null,
        set: null,
        bonuses: null,
        bonusText: null,
      },
    ]);
  });

  it("defaults set targets to six", () => {
    expect(normalizeSets([{ name: "Eco", pieces: 4 }])).toEqual([
      { name: "Eco", pieces: 4, target: 6, bonus: null },
    ]);
  });

  it("derives sets from equipment when the build has none", () => {
    expect(
      deriveSets(
        [],
        [
          { slot: "Arma", name: "A", set: "Eco" },
          { slot: "Armadura", name: "B", set: "Eco" },
          { slot: "Capa", name: "C", set: "Sintonia" },
        ],
      ),
    ).toEqual([
      { name: "Eco", pieces: 2, target: 6, bonus: "Bônus de conjunto" },
      { name: "Sintonia", pieces: 1, target: 6, bonus: "Bônus de conjunto" },
    ]);
  });

  it("keeps explicit sets", () => {
    const sets = [
      { name: "Eco", pieces: 6, target: 6, bonus: "Fortalecimento" },
    ];
    expect(deriveSets(sets, [{ slot: "Arma", name: "Arma", set: "Eco" }])).toBe(
      sets,
    );
  });
});

describe("getBuildSkills", () => {
  it("sorts by evolution tier and skill order", () => {
    const build = {
      skillSelections: [
        {
          level: 10,
          skill: {
            id: "b",
            name: "Segunda",
            maxLevel: 10,
            sortOrder: 2,
            evolution: { name: "Trans", tier: "TRANS_SECOND_JOB" },
          },
        },
        {
          level: 5,
          skill: {
            id: "a",
            name: "Primeira",
            maxLevel: 10,
            sortOrder: 1,
            evolution: { name: "Primo", tier: "FIRST_JOB" },
          },
        },
      ],
      skills: [],
    };

    const skills = getBuildSkills(build);
    expect(skills.map((skill) => skill.name)).toEqual(["Primeira", "Segunda"]);
    expect(skills[0].tierOrder).toBe(0);
  });

  it("appends legacy skills without losing them", () => {
    const build = {
      skillSelections: [],
      skills: [{ name: "Treinamento", level: 3 }],
    };

    const skills = getBuildSkills(build);
    expect(skills).toHaveLength(1);
    expect(skills[0]).toMatchObject({
      name: "Treinamento",
      level: 3,
      tierOrder: 99,
    });
  });
});

describe("labels and levels", () => {
  it("maps content codes to display labels", () => {
    expect(contentLabel("PVE")).toBe("PvE");
    expect(contentLabel("PVP")).toBe("PvP");
    expect(contentLabel("MVP")).toBe("MVP");
  });

  it("maps origins and difficulty", () => {
    expect(originLabel("GAME")).toBe("Build do jogo");
    expect(originLabel("COMMUNITY")).toBe("Da comunidade");
    expect(difficultyLabel(2)).toBe("★★☆");
    expect(difficultyLabel(0)).toBe("—");
  });

  it("formats and computes levels", () => {
    expect(formatLevels([100, 70, 100])).toBe("Nv. 70, Nv. 100");
    expect(maxLevel([70, 100], 110)).toBe(110);
  });
});
