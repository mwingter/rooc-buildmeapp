import { prisma } from "@/lib/prisma";
import type { SkillAllocationRule } from "@/lib/skill-allocation";

export async function getClassSkillRules(gameClassId: string) {
  const evolutions = await prisma.gameClassEvolution.findMany({
    where: { gameClassId },
    include: { skills: { orderBy: { sortOrder: "asc" } } },
    orderBy: { tier: "asc" },
  });
  const skillIds = evolutions.flatMap((evolution) => evolution.skills.map((skill) => skill.id));
  const requirements = skillIds.length
    ? await prisma.skillRequirement.findMany({
        where: { verificationStatus: "VERIFIED", skillId: { in: skillIds } },
      })
    : [];
  const requirementsBySkill = new Map<string, typeof requirements>();
  for (const requirement of requirements) {
    requirementsBySkill.set(requirement.skillId, [...(requirementsBySkill.get(requirement.skillId) ?? []), requirement]);
  }
  const rules: SkillAllocationRule[] = evolutions.flatMap((evolution) =>
    evolution.skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      maxLevel: skill.maxLevel,
      verificationStatus: skill.verificationStatus,
      requirementsVerified: skill.requirementsVerified,
      effectsVerified: skill.effectsVerified,
      tierId: evolution.id,
      tierCap: evolution.skillPointCap,
      requirements: (requirementsBySkill.get(skill.id) ?? []).map((requirement) => ({
        skillId: requirement.requiredSkillId,
        requiredLevel: requirement.requiredLevel,
        verified: true,
      })),
    })),
  );
  return { evolutions, rules };
}

export function getBuildValidationStatus(
  classStatus: "PENDING" | "SOURCE_REPORTED" | "VERIFIED",
  evolutions: Array<{ verificationStatus: "PENDING" | "SOURCE_REPORTED" | "VERIFIED" }>,
  rules: SkillAllocationRule[],
  selectedSkillIds: string[],
) {
  const statusesBySkill = new Map(rules.map((rule) => [rule.id, rule]));
  return classStatus === "VERIFIED" &&
    evolutions.every((evolution) => evolution.verificationStatus === "VERIFIED") &&
    selectedSkillIds.every((skillId) => {
      const skill = statusesBySkill.get(skillId);
      return skill?.verificationStatus === "VERIFIED" && skill.requirementsVerified && skill.effectsVerified;
    })
    ? "VALIDATED"
    : "UNVALIDATED";
}
