"use client";

import { useEffect, useMemo, useState } from "react";
import { getSkillDecrementBlocker, getSkillIncrementIssue, type SkillAllocationRule } from "@/lib/skill-allocation";

type Requirement = { skillId: string; skillName: string; level: number };
type Skill = {
  id: string;
  name: string;
  description: string | null;
  maxLevel: number;
  verificationStatus: "PENDING" | "SOURCE_REPORTED" | "VERIFIED";
  iconUrl: string | null;
  requirements: Requirement[];
  effects: Array<{ level: number; description: string }>;
};
type Evolution = {
  id: string;
  tier: "FIRST_JOB" | "SECOND_JOB" | "TRANS_SECOND_JOB";
  name: string;
  skillPointCap: number | null;
  verificationStatus: "PENDING" | "SOURCE_REPORTED" | "VERIFIED";
  skills: Skill[];
};
type SkillCatalog = {
  className: string;
  sourceUrl: string | null;
  evolutions: Evolution[];
  limitations: string[];
};

const tierNames = {
  FIRST_JOB: "1st Job",
  SECOND_JOB: "2nd Job",
  TRANS_SECOND_JOB: "Trans. 2nd",
} as const;

export function SkillTreeEditor({
  value,
  onChange,
  className,
  gameServer,
}: {
  value: Record<string, number>;
  onChange: (skills: Record<string, number>) => void;
  className: string;
  gameServer: "AMERICAS" | "ASIA";
}) {
  const [catalog, setCatalog] = useState<SkillCatalog | null>(null);
  const [levels, setLevels] = useState(value);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    setCatalog(null);
    setSelectedId(null);
    setLoadError("");
    fetch(`/api/catalog/skills?className=${encodeURIComponent(className)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível carregar o catálogo desta classe.");
        return response.json() as Promise<SkillCatalog>;
      })
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "Falha ao carregar skills.");
      });
    return () => { active = false; };
  }, [className]);

  const skills = useMemo(() => catalog?.evolutions.flatMap((evolution) => evolution.skills) ?? [], [catalog]);
  const rules = useMemo<SkillAllocationRule[]>(() => catalog?.evolutions.flatMap((evolution) =>
    evolution.skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      maxLevel: skill.maxLevel,
      tierId: evolution.id,
      tierCap: evolution.skillPointCap,
      requirements: skill.requirements.map((requirement) => ({
        skillId: requirement.skillId,
        requiredLevel: requirement.level,
        verified: true,
      })),
    })),
  ) ?? [], [catalog]);
  const selectedSkill = skills.find((skill) => skill.id === selectedId) ?? null;
  const pointsUsed = Object.values(levels).reduce((total, level) => total + level, 0);
  const totalCap = catalog?.evolutions.reduce((total, evolution) => total + (evolution.skillPointCap ?? 0), 0) ?? 0;
  const filtered = (items: Skill[]) => items.filter((skill) => skill.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()));

  useEffect(() => { setLevels(value); }, [value]);
  useEffect(() => {
    if (!catalog) return;
    const skillIds = new Set(catalog.evolutions.flatMap((evolution) => evolution.skills.map((skill) => skill.id)));
    const filteredLevels = Object.fromEntries(Object.entries(value).filter(([skillId]) => skillIds.has(skillId)));
    if (Object.keys(filteredLevels).length !== Object.keys(value).length) {
      setLevels(filteredLevels);
      onChange(filteredLevels);
    }
  }, [catalog, onChange, value]);

  function canIncrease(skill: Skill) {
    return !getSkillIncrementIssue(skill.id, rules, levels);
  }

  function decreaseBlocker(skill: Skill) {
    const nextLevel = (levels[skill.id] ?? 0) - 1;
    return nextLevel < 0 ? null : getSkillDecrementBlocker(skill.id, nextLevel, rules, levels);
  }

  function update(skill: Skill, nextLevel: number) {
    const currentLevel = levels[skill.id] ?? 0;
    if (nextLevel > currentLevel && !canIncrease(skill)) return;
    if (nextLevel < currentLevel && decreaseBlocker(skill)) return;
    const next = { ...levels, [skill.id]: Math.max(0, Math.min(skill.maxLevel, nextLevel)) };
    setLevels(next);
    onChange(next);
  }

  if (loadError) return <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">{loadError}</p>;
  if (!catalog) return <div className="rounded-2xl bg-slate-950 p-8 text-center text-sm text-slate-200" aria-live="polite">Carregando árvore de habilidades…</div>;

  return (
    <div className="overflow-hidden rounded-[1.25rem] border border-slate-700 bg-[#101a2d] text-white shadow-2xl">
      <header className="border-b border-white/10 bg-gradient-to-r from-[#182d52] via-[#174a72] to-[#1d7890] p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-200">Livro de habilidades</p>
            <h3 className="mt-1 text-xl font-black">{className} · árvore de skills</h3>
            <p className="mt-1 text-xs text-blue-100">Distribua níveis por evolução; os dados sem confirmação aparecem sinalizados.</p>
          </div>
          <div className="flex items-center gap-2">
            <input className="h-9 w-44 rounded-lg border border-white/20 bg-black/20 px-3 text-sm text-white outline-none placeholder:text-blue-100 focus:border-cyan-300" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar skill" aria-label="Buscar skill" />
            <div className="rounded-lg bg-black/20 px-3 py-2 text-right" aria-live="polite">
              <span className="block text-xs font-black">{pointsUsed} pts</span>
              <span className="block text-[9px] text-blue-100/70">investidos</span>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
          <span className="rounded-full bg-amber-300/15 px-2.5 py-1 font-bold text-amber-100">Dados da fonte; servidor {gameServer === "AMERICAS" ? "Américas" : "Ásia"} não confirmado</span>
          <span className="rounded-full bg-white/10 px-2.5 py-1">Pré-requisitos e efeitos não exibidos sem verificação</span>
        </div>
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_250px]">
        <div className="space-y-5 overflow-x-auto p-4 sm:p-6">
          {catalog.evolutions.length === 0 && <p className="rounded-xl border border-dashed border-white/20 p-5 text-sm text-blue-100">Árvore sem dados cadastrados. Dados ROOCDB para esta classe ainda estão pendentes.</p>}
          {catalog.evolutions.map((evolution) => {
            const visible = filtered(evolution.skills);
            const tierUsed = evolution.skills.reduce((total, skill) => total + (levels[skill.id] ?? 0), 0);
            const tierRemaining = evolution.skillPointCap === null
              ? null
              : Math.max(0, evolution.skillPointCap - tierUsed);
            const tierProgress = evolution.skillPointCap === null
              ? 0
              : Math.min(100, (tierUsed / Math.max(1, evolution.skillPointCap)) * 100);
            return (
              <section key={evolution.id} aria-labelledby={`skill-tier-${evolution.id}`}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-cyan-400 text-xs font-black text-slate-950">{tierNames[evolution.tier].startsWith("1") ? 1 : tierNames[evolution.tier].startsWith("2") ? 2 : 3}</span>
                  <div className="min-w-0 flex-1">
                    <h4 id={`skill-tier-${evolution.id}`} className="text-sm font-black uppercase tracking-wider text-cyan-100">{tierNames[evolution.tier]} · {evolution.name}</h4>
                    <p className="text-[10px] text-blue-100/70">
                      {evolution.verificationStatus === "SOURCE_REPORTED" ? "Dados listados pela fonte" : "Verificação pendente"}
                      {evolution.skillPointCap !== null && ` · ${tierUsed}/${evolution.skillPointCap} pts investidos · ${tierRemaining} dentro do limite reportado`}
                    </p>
                    {evolution.skillPointCap !== null && (
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/40" aria-label={`${tierUsed} de ${evolution.skillPointCap} pontos alocados`}>
                        <div className="h-full rounded-full bg-cyan-300 transition-[width]" style={{ width: `${tierProgress}%` }} />
                      </div>
                    )}
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-r from-cyan-400/60 to-transparent" />
                </div>
                {visible.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/15 bg-white/[.03] p-4 text-xs text-blue-100/80">{evolution.skills.length ? "Nenhuma skill corresponde à busca." : "A lista de habilidades desta evolução ainda não foi confirmada na fonte consultada."}</p>
                ) : (
                  <div className="grid min-w-[670px] grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {visible.map((skill) => {
                      const level = levels[skill.id] ?? 0;
                      const blocker = decreaseBlocker(skill);
                      const prereqMissing = skill.requirements.find((requirement) => (levels[requirement.skillId] ?? 0) < requirement.level);
                      const capped = evolution.skillPointCap !== null && tierUsed >= evolution.skillPointCap;
                      const locked = Boolean(prereqMissing) || (capped && level === 0);
                      return (
                        <article key={skill.id} className={`relative rounded-xl border p-3 transition ${selectedId === skill.id ? "border-cyan-200 ring-2 ring-cyan-300/30" : level > 0 ? "border-cyan-300 bg-cyan-950/60" : "border-white/15 bg-white/[.06]"}`}>
                          <button type="button" className="flex w-full items-start gap-2 text-left" onClick={() => setSelectedId(skill.id)} aria-label={`Detalhes de ${skill.name}`}>
                            {skill.iconUrl?.startsWith("/") ? <span role="img" aria-label={`Ícone de ${skill.name}`} className="h-12 w-12 shrink-0 rounded-xl bg-cover bg-center" style={{ backgroundImage: `url("${skill.iconUrl}")` }} /> : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-dashed border-white/25 bg-black/20 text-center text-[9px] font-bold text-slate-300">ÍCONE<br />PENDENTE</span>}
                            <span className="min-w-0 flex-1"><span className="block min-h-9 text-xs font-black leading-4">{skill.name}</span><span className="mt-1 block text-[10px] text-blue-100/70">{skill.verificationStatus === "SOURCE_REPORTED" ? "Fonte reportada" : "Pendente"}</span></span>
                          </button>
                          <div className="mt-3 flex items-center gap-1">
                            <button type="button" className="grid h-7 w-7 place-items-center rounded-md bg-white/10 font-black disabled:opacity-30" disabled={level === 0 || Boolean(blocker)} onClick={() => update(skill, level - 1)} title={blocker ?? undefined} aria-label={`Diminuir ${skill.name}`}>−</button>
                            <span className="min-w-0 flex-1 rounded-md border border-white/15 bg-black/20 py-1 text-center text-xs font-black">{level}/{skill.maxLevel}</span>
                            <button type="button" className="grid h-7 w-7 place-items-center rounded-md bg-cyan-400 font-black text-slate-950 disabled:opacity-30" disabled={level === skill.maxLevel || locked || !canIncrease(skill)} onClick={() => update(skill, level + 1)} aria-label={`Aumentar ${skill.name}`}>+</button>
                          </div>
                          {prereqMissing && <p className="mt-2 text-[10px] text-amber-200">Requer {prereqMissing.skillName} Nv. {prereqMissing.level}</p>}
                          {blocker && level > 0 && <p className="mt-2 text-[10px] text-amber-200">{blocker}</p>}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
          {catalog.sourceUrl && <a className="inline-block text-xs font-semibold text-cyan-200 underline underline-offset-2" href={catalog.sourceUrl} target="_blank" rel="noreferrer">Consultar fonte de dados (ROOCDB)</a>}
        </div>

        <aside className="border-t border-white/10 bg-black/20 p-4 lg:border-l lg:border-t-0">
          <h4 className="text-xs font-black uppercase tracking-wider text-cyan-100">Detalhes da habilidade</h4>
          {selectedSkill ? (
            <div className="mt-3 space-y-3">
              <p className="text-base font-black">{selectedSkill.name}</p>
              <p className="text-xs text-blue-100/80">{selectedSkill.description || "Descrição oficial ainda não cadastrada."}</p>
              <p className="rounded-lg bg-white/[.06] p-3 text-xs">Nível selecionado: <strong>{levels[selectedSkill.id] ?? 0}/{selectedSkill.maxLevel}</strong></p>
              <div><p className="text-[10px] font-bold uppercase text-blue-100/70">Requisitos verificados</p>{selectedSkill.requirements.length ? <ul className="mt-1 space-y-1 text-xs">{selectedSkill.requirements.map((requirement) => <li key={requirement.skillId}>{requirement.skillName} Nv. {requirement.level}</li>)}</ul> : <p className="mt-1 text-xs text-blue-100/60">Não disponíveis na fonte consultada.</p>}</div>
              <div><p className="text-[10px] font-bold uppercase text-blue-100/70">Efeitos por nível</p>{selectedSkill.effects.length ? <ul className="mt-1 space-y-1 text-xs">{selectedSkill.effects.filter((effect) => effect.level <= (levels[selectedSkill.id] ?? 0)).map((effect) => <li key={effect.level}>Nv. {effect.level}: {effect.description}</li>)}</ul> : <p className="mt-1 text-xs text-blue-100/60">Efeitos ainda não verificados.</p>}</div>
            </div>
          ) : <p className="mt-3 text-xs text-blue-100/70">Selecione uma skill para ver seus dados.</p>}
          <p className="mt-5 border-t border-white/10 pt-4 text-[10px] leading-4 text-blue-100/60">Ícones indisponíveis são marcados como pendentes. Não usamos imagens extraídas do cliente ou sem autorização.</p>
        </aside>
      </div>
      <footer className="border-t border-white/10 bg-black/20 px-4 py-3 text-xs text-blue-100/80">
        {totalCap > 0
          ? `${pointsUsed} pontos investidos · limite somado por evolução: ${totalCap} (referência reportada, não orçamento oficial de personagem).`
          : `${pointsUsed} pontos investidos · limite de pontos ainda não informado para esta classe.`}
        {" "}A configuração permanece não validada enquanto requisitos e dados do servidor não forem confirmados.
      </footer>
    </div>
  );
}
