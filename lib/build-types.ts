export type BuildOrigin = "GAME" | "TEAM" | "COMMUNITY";

export type BuildClass = {
  id: string;
  name: string;
  displayName: string | null;
  slug: string;
  specializations: string[];
  description: string | null;
  mainStats: string[];
  mainAbilities: string[];
  difficulty: number;
  artUrl: string | null;
  iconUrl: string | null;
};

export type BuildListItem = {
  id: string;
  name: string;
  description: string;
  class: BuildClass;
  specialization: string;
  jobName: string | null;
  origin: BuildOrigin;
  levelMarks: number[];
  difficulty: number;
  baseLevel: number;
  jobLevel: number;
  content: string[];
  patchVersion: string;
  gameServer: string;
  author: { name: string | null; gameNick: string | null };
  likes: number;
  createdAt: string;
};

export type EquipmentItem = {
  slot: string;
  name: string;
  icon?: string | null;
  refine?: string | null;
  set?: string | null;
  bonuses?: Record<string, string | number> | null;
  bonusText?: string | null;
};

export type CardItem = {
  slot: string;
  name: string;
  tier?: string | null;
  icon?: string | null;
};

export type SetEntry = {
  name: string;
  pieces: number;
  target: number;
  bonus?: string | null;
};

export type SkillEntry = {
  id: string;
  name: string;
  level: number;
  maxLevel: number;
  evolution: string;
  sortOrder: number;
  tierOrder: number;
  iconUrl?: string | null;
};

const TIER_ORDER: Record<string, number> = {
  FIRST_JOB: 0,
  SECOND_JOB: 1,
  TRANS_SECOND_JOB: 2,
};

export function classLabel(
  buildClass: Pick<BuildClass, "name" | "displayName">,
): string {
  return buildClass.displayName?.trim() || buildClass.name;
}

export function classInitials(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function originLabel(
  origin: BuildOrigin | string | null | undefined,
): string {
  if (origin === "GAME") return "Build do jogo";
  if (origin === "TEAM") return "Escolha da equipe";
  return "Da comunidade";
}

export function originHint(
  origin: BuildOrigin | string | null | undefined,
): string {
  if (origin === "GAME") return "sugerida pelo jogo";
  if (origin === "TEAM") return "escolhida pela equipe";
  return "publicada pela comunidade";
}

export function originFromQuery(
  value: string | null | undefined,
): BuildOrigin | "" {
  if (value === "game" || value === "team" || value === "community")
    return value.toUpperCase() as BuildOrigin;
  return "";
}

export function contentLabel(value: string): string {
  if (value === "PVE") return "PvE";
  if (value === "PVP") return "PvP";
  return value === "MVP" ? "MVP" : value === "WG" ? "WG" : value;
}

export function formatLevels(levels: number[] | null | undefined): string {
  const unique = [
    ...new Set((levels ?? []).filter((level) => Number.isFinite(level))),
  ].sort((a, b) => a - b);
  return unique.map((level) => `Nv. ${level}`).join(", ");
}

export function maxLevel(
  levelMarks: number[] | null | undefined,
  fallback: number,
): number {
  const numeric = (levelMarks ?? []).filter((level) => Number.isFinite(level));
  return numeric.length > 0 ? Math.max(...numeric, fallback) : fallback;
}

export function difficultyLabel(value: number | null | undefined): string {
  const difficulty = Math.max(0, Math.min(3, Math.round(value ?? 0)));
  if (difficulty === 0) return "—";
  return `${"★".repeat(difficulty)}${"☆".repeat(3 - difficulty)}`;
}

export function parseBonusText(
  text: string | null | undefined,
): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  if (!text) return result;
  for (const rawLine of text.split(/\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const separator = line.indexOf(":");
    if (separator < 1) continue;
    const label = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    if (!label || !value) continue;
    const numeric = Number(
      value.replace(/^\+/, "").replace(/\./g, "").replace(",", "."),
    );
    if (Number.isFinite(numeric) && /^[+-]?[\d.,]+%$/.test(value))
      result[label] = `${numeric}%`;
    else if (Number.isFinite(numeric) && /^[+-]?[\d.,]+$/.test(value))
      result[label] = numeric;
    else result[label] = value;
  }
  return result;
}

function bonusParts(
  value: string | number,
): { amount: number; suffix: string } | null {
  if (typeof value === "number")
    return Number.isFinite(value) ? { amount: value, suffix: "" } : null;
  const raw = value.trim();
  const suffix = raw.endsWith("%") ? "%" : "";
  const normalized = raw
    .replace(/^\+/, "")
    .replace(/\./g, "")
    .replace(",", ".")
    .replace("%", "");
  const amount = Number(normalized);
  if (!Number.isFinite(amount)) return null;
  return { amount, suffix };
}

export function sumEquipmentBonuses(
  items: EquipmentItem[],
): Array<{ label: string; value: string }> {
  const totals = new Map<string, number>();
  const suffixes = new Map<string, string>();
  for (const item of items) {
    const bonuses: Record<string, string | number> = {
      ...(item.bonuses ?? {}),
    };
    Object.assign(bonuses, parseBonusText(item.bonusText));
    for (const [label, value] of Object.entries(bonuses)) {
      const parts = bonusParts(value);
      if (!parts) continue;
      totals.set(label, (totals.get(label) ?? 0) + parts.amount);
      suffixes.set(label, parts.suffix);
    }
  }
  return [...totals.entries()]
    .map(([label, amount]) => ({
      label,
      amount,
      suffix: suffixes.get(label) ?? "",
    }))
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .map(({ label, amount, suffix }) => ({
      label,
      value: `${amount > 0 ? "+" : ""}${amount.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}${suffix}`,
    }));
}

export function normalizeEquipment(value: unknown): EquipmentItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object",
    )
    .map((item) => ({
      slot: String(item.slot ?? ""),
      name: String(item.name ?? ""),
      icon: item.icon ? String(item.icon) : null,
      refine: item.refine ? String(item.refine) : null,
      set: item.set ? String(item.set) : null,
      bonuses:
        item.bonuses && typeof item.bonuses === "object"
          ? (item.bonuses as Record<string, string | number>)
          : null,
      bonusText: item.bonusText ? String(item.bonusText) : null,
    }))
    .filter((item) => item.slot && item.name);
}

export function normalizeCards(value: unknown): CardItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object",
    )
    .map((item) => ({
      slot: String(item.slot ?? ""),
      name: String(item.name ?? ""),
      tier: item.tier ? String(item.tier).toUpperCase() : null,
      icon: item.icon ? String(item.icon) : null,
    }))
    .filter((item) => item.slot && item.name);
}

export function normalizeSets(value: unknown): SetEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object",
    )
    .map((item) => ({
      name: String(item.name ?? ""),
      pieces: Number.isFinite(Number(item.pieces)) ? Number(item.pieces) : 0,
      target:
        Number.isFinite(Number(item.target)) && Number(item.target) > 0
          ? Number(item.target)
          : 6,
      bonus: item.bonus ? String(item.bonus) : null,
    }))
    .filter((item) => item.name);
}

export function deriveSets(
  sets: SetEntry[],
  equipment: EquipmentItem[],
): SetEntry[] {
  if (sets.length > 0) return sets;
  const counts = new Map<string, number>();
  for (const item of equipment) {
    if (!item.set) continue;
    counts.set(item.set, (counts.get(item.set) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, pieces]) => pieces > 0)
    .map(([name, pieces]) => ({
      name,
      pieces,
      target: 6,
      bonus: "Bônus de conjunto",
    }));
}

type SkillSelectionLike = {
  level: number;
  skill: {
    id: string;
    name: string;
    maxLevel: number;
    sortOrder: number;
    iconUrl?: string | null;
    evolution: { name: string; tier: string };
  };
};

type LegacySkill = { name: string; level: number; iconUrl?: string | null };

export function getBuildSkills(build: {
  skillSelections: SkillSelectionLike[];
  skills: unknown;
}): SkillEntry[] {
  const selections: SkillEntry[] = (build.skillSelections ?? []).map(
    (selection) => ({
      id: selection.skill.id,
      name: selection.skill.name,
      level: selection.level,
      maxLevel: selection.skill.maxLevel,
      evolution: selection.skill.evolution.name,
      sortOrder: selection.skill.sortOrder,
      tierOrder: TIER_ORDER[selection.skill.evolution.tier] ?? 99,
      iconUrl: selection.skill.iconUrl ?? null,
    }),
  );
  const legacy = Array.isArray(build.skills)
    ? (build.skills as LegacySkill[]).map((skill, index) => ({
        id: skill.name,
        name: skill.name,
        level: skill.level,
        maxLevel: 0,
        evolution: "",
        sortOrder: index,
        tierOrder: 99,
        iconUrl: skill.iconUrl ?? null,
      }))
    : [];
  return [...selections, ...legacy].sort(
    (a, b) => a.tierOrder - b.tierOrder || a.sortOrder - b.sortOrder,
  );
}
