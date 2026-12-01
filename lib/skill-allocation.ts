export type SkillAllocationRule = {
  id: string;
  name: string;
  maxLevel: number;
  verificationStatus?: "PENDING" | "SOURCE_REPORTED" | "VERIFIED";
  requirementsVerified?: boolean;
  effectsVerified?: boolean;
  tierId: string;
  tierCap: number | null;
  requirements: Array<{ skillId: string; requiredLevel: number; verified: boolean }>;
};

export type SkillSelection = { skillId: string; level: number };

export function getSkillIncrementIssue(
  skillId: string,
  rules: SkillAllocationRule[],
  selections: Record<string, number>,
): string | null {
  const skill = rules.find((rule) => rule.id === skillId);
  if (!skill) return "Habilidade não encontrada para esta classe.";
  const level = selections[skillId] ?? 0;
  if (level >= skill.maxLevel) return `Nível máximo de ${skill.name} atingido.`;
  for (const requirement of skill.requirements) {
    if (requirement.verified && (selections[requirement.skillId] ?? 0) < requirement.requiredLevel) {
      const required = rules.find((rule) => rule.id === requirement.skillId)?.name ?? "habilidade necessária";
      return `Requer ${required} Nv. ${requirement.requiredLevel}.`;
    }
  }
  if (skill.tierCap !== null) {
    const tierPoints = rules
      .filter((rule) => rule.tierId === skill.tierId)
      .reduce((sum, rule) => sum + (selections[rule.id] ?? 0), 0);
    if (tierPoints >= skill.tierCap) return `Limite de pontos da evolução ${skill.tierId} atingido.`;
  }
  return null;
}

export function getSkillDecrementBlocker(
  skillId: string,
  nextLevel: number,
  rules: SkillAllocationRule[],
  selections: Record<string, number>,
): string | null {
  const dependent = rules.find((candidate) =>
    (selections[candidate.id] ?? 0) > 0 &&
    candidate.requirements.some((requirement) =>
      requirement.verified && requirement.skillId === skillId && nextLevel < requirement.requiredLevel,
    ),
  );
  return dependent ? `Reduza primeiro ${dependent.name} para remover o requisito.` : null;
}

export function validateSkillSelections(
  selected: SkillSelection[],
  rules: SkillAllocationRule[],
): string | null {
  const levels: Record<string, number> = {};
  for (const selection of selected) {
    if (levels[selection.skillId] !== undefined) return "A mesma habilidade não pode ser enviada mais de uma vez.";
    const rule = rules.find((candidate) => candidate.id === selection.skillId);
    if (!rule) return "Skill incompatível com a classe selecionada.";
    if (!Number.isInteger(selection.level) || selection.level < 1 || selection.level > rule.maxLevel) {
      return `Nível inválido para ${rule.name}.`;
    }
    levels[selection.skillId] = selection.level;
  }
  for (const selection of selected) {
    const rule = rules.find((candidate) => candidate.id === selection.skillId);
    if (!rule) continue;
    for (const requirement of rule.requirements) {
      if (requirement.verified && (levels[requirement.skillId] ?? 0) < requirement.requiredLevel) {
        return `Uma ou mais habilidades não atendem aos pré-requisitos verificados de ${rule.name}.`;
      }
    }
  }
  for (const rule of rules) {
    if (rule.tierCap === null) continue;
    const tierPoints = rules
      .filter((candidate) => candidate.tierId === rule.tierId)
      .reduce((sum, candidate) => sum + (levels[candidate.id] ?? 0), 0);
    if (tierPoints > rule.tierCap) return `Limite de pontos excedido para a evolução ${rule.tierId}.`;
  }
  return null;
}
