import { describe, expect, it } from "vitest";
import {
  getSkillDecrementBlocker,
  getSkillIncrementIssue,
  validateSkillSelections,
  type SkillAllocationRule,
} from "../lib/skill-allocation";

const rules: SkillAllocationRule[] = [
  { id: "base", name: "Skill base", maxLevel: 5, tierId: "first", tierCap: 5, requirements: [] },
  { id: "advanced", name: "Skill avançada", maxLevel: 3, tierId: "second", tierCap: 3, requirements: [{ skillId: "base", requiredLevel: 3, verified: true }] },
  { id: "unknown-req", name: "Skill sem dados de requisitos", maxLevel: 2, tierId: "second", tierCap: 3, requirements: [{ skillId: "missing", requiredLevel: 9, verified: false }] },
];

describe("skill allocation rules", () => {
  it("enforces skill level, verified prerequisites, and tier points", () => {
    expect(getSkillIncrementIssue("base", rules, { base: 5 })).toContain("máximo");
    expect(getSkillIncrementIssue("advanced", rules, { base: 2 })).toContain("Requer");
    expect(getSkillIncrementIssue("unknown-req", rules, {})).toBeNull();
    expect(getSkillIncrementIssue("advanced", rules, { base: 3, advanced: 1, "unknown-req": 2 })).toContain("Limite");
  });

  it("prevents lowering a prerequisite while a verified dependent skill remains invested", () => {
    expect(getSkillDecrementBlocker("base", 2, rules, { base: 3, advanced: 1 })).toContain("Skill avançada");
    expect(getSkillDecrementBlocker("base", 2, rules, { base: 3 })).toBeNull();
  });

  it("validates submitted selections server-side and allows only the configured class skills", () => {
    expect(validateSkillSelections([{ skillId: "unknown", level: 1 }], rules)).toContain("incompatível");
    expect(validateSkillSelections([{ skillId: "base", level: 6 }], rules)).toContain("inválido");
    expect(validateSkillSelections([{ skillId: "advanced", level: 1 }], rules)).toContain("pré-requisitos");
    expect(validateSkillSelections([{ skillId: "base", level: 3 }, { skillId: "advanced", level: 1 }], rules)).toBeNull();
  });
});
