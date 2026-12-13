"use client";

import { useEffect, useState } from "react";
import { classes } from "@/lib/catalog";
import { PresetEditor } from "@/components/preset-editor";
import {
  normalizeCards,
  normalizeEquipment,
  normalizeSets,
  type CardItem,
  type EquipmentItem,
  type SetEntry,
} from "@/lib/build-types";

export default function CreateBuildPage() {
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState("");
  const [skillLevels, setSkillLevels] = useState<Record<string, number>>({});
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [cards, setCards] = useState<CardItem[]>([]);
  const [sets, setSets] = useState<SetEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [buildId, setBuildId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    className: "Lord Knight",
    specialization: "Spear",
    patchVersion: "2026.11",
    role: "MVP",
    visibility: "PUBLIC",
    content: ["PvE"],
    baseLevel: 1,
    jobLevel: 1,
    gameServer: "AMERICAS",
    str: 50,
    agi: 30,
    vit: 40,
    int: 20,
    dex: 30,
    luk: 10,
  });
  useEffect(() => {
    const requestedBuildId = new URLSearchParams(window.location.search).get(
      "id",
    );
    if (requestedBuildId) {
      setBuildId(requestedBuildId);
      fetch(`/api/builds/${requestedBuildId}`, { cache: "no-store" })
        .then(async (response) => {
          if (!response.ok)
            throw new Error("Não foi possível abrir esse rascunho.");
          return response.json();
        })
        .then((build) => {
          const attributes = build.attributes as Record<string, number>;
          const content = (build.content as string[]).map((value) =>
            value === "PVE" ? "PvE" : value === "PVP" ? "PvP" : value,
          );
          setForm((current) => ({
            ...current,
            name: build.name,
            description: build.description,
            className: build.class.name,
            specialization: build.specialization,
            patchVersion: build.patchVersion,
            role: build.role,
            visibility: build.status === "DRAFT" ? "PUBLIC" : build.visibility,
            content,
            baseLevel: build.baseLevel,
            jobLevel: build.jobLevel,
            gameServer: build.gameServer,
            str: attributes.str ?? 0,
            agi: attributes.agi ?? 0,
            vit: attributes.vit ?? 0,
            int: attributes.int ?? 0,
            dex: attributes.dex ?? 0,
            luk: attributes.luk ?? 0,
          }));
          setSkillLevels(
            Object.fromEntries(
              build.skillSelections.map(
                (selection: { skillId: string; level: number }) => [
                  selection.skillId,
                  selection.level,
                ],
              ),
            ),
          );
          setEquipment(normalizeEquipment(build.equipment));
          setCards(normalizeCards(build.cards));
          setSets(normalizeSets(build.sets));
        })
        .catch((error: unknown) =>
          setStatus(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar o build.",
          ),
        )
        .finally(() => setHydrated(true));
      return;
    }
    const saved = localStorage.getItem("rooc-build-draft");
    if (saved) {
      try {
        const draft = JSON.parse(saved) as {
          form?: typeof form;
          skills?: Record<string, number>;
          equipment?: EquipmentItem[];
          cards?: CardItem[];
          sets?: SetEntry[];
        };
        if (draft.form) setForm((current) => ({ ...current, ...draft.form }));
        if (draft.skills) setSkillLevels(draft.skills);
        if (draft.equipment) setEquipment(draft.equipment);
        if (draft.cards) setCards(draft.cards);
        if (draft.sets) setSets(draft.sets);
      } catch {
        setStatus("draft-invalid");
      }
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated && !buildId)
      localStorage.setItem(
        "rooc-build-draft",
        JSON.stringify({ form, skills: skillLevels, equipment, cards, sets }),
      );
  }, [buildId, form, hydrated, skillLevels, equipment, cards, sets]);
  function set(field: string, value: string | number | string[]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function publish(draft = false) {
    setStatus("loading");
    try {
      const response = await fetch(
        buildId ? `/api/builds/${buildId}` : "/api/builds",
        {
          method: buildId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            description: form.description,
            className: form.className,
            specialization: form.specialization,
            role: form.role,
            content: form.content,
            patchVersion: form.patchVersion,
            visibility: form.visibility,
            baseLevel: form.baseLevel,
            jobLevel: form.jobLevel,
            gameServer: form.gameServer,
            draft,
            attributes: {
              str: form.str,
              agi: form.agi,
              vit: form.vit,
              int: form.int,
              dex: form.dex,
              luk: form.luk,
            },
            skills: [],
            skillSelections: Object.entries(skillLevels)
              .filter(([, level]) => level > 0)
              .map(([skillId, level]) => ({ skillId, level })),
            equipment,
            cards,
            sets,
            runes: {},
            astrocore: {},
            mechanics: {},
          }),
        },
      );
      if (response.ok) {
        const savedBuild = (await response.json()) as { id: string };
        setBuildId(savedBuild.id);
        localStorage.removeItem("rooc-build-draft");
        setStatus(draft ? "draft-success" : "success");
        return;
      }
      const result = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setStatus(
        result?.error ??
          "Não foi possível salvar. Verifique os campos e sua conexão.",
      );
    } catch (error) {
      console.error("Failed to save build", error);
      setStatus(
        "Não foi possível conectar ao servidor. O salvamento não foi confirmado; tente novamente.",
      );
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-5 overflow-hidden rounded-2xl border border-slate-700 bg-[#101a2d] text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#182d52] via-[#174a72] to-[#1d7890] px-5 py-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-200">
              Ragnarok Origin Classic · editor de builds
            </p>
            <h1 className="mt-1 text-2xl font-black">
              {buildId ? "Editar build" : "Criar build"}
            </h1>
          </div>
          <div className="rounded-xl border border-white/15 bg-black/20 px-4 py-2 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100/70">
              Classe selecionada
            </p>
            <p className="font-black">{form.className}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-white/10 bg-black/20 sm:grid-cols-6">
          {(["str", "agi", "vit", "int", "dex", "luk"] as const).map(
            (attribute) => (
              <div className="px-3 py-2 text-center" key={attribute}>
                <p className="text-[9px] font-black uppercase tracking-wider text-blue-100/60">
                  {attribute}
                </p>
                <p className="text-sm font-black text-cyan-100">
                  {form[attribute]}
                </p>
              </div>
            ),
          )}
        </div>
      </div>
      <nav
        className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
        aria-label="Etapas da configuração"
      >
        {["Personagem", "Atributos", "Habilidades", "Publicar"].map(
          (label, index) => {
            const number = index + 1;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(number)}
                className={`rounded-xl border px-3 py-3 text-left transition ${step === number ? "border-cyan-300 bg-[#173b5a] text-white shadow-lg shadow-cyan-950/30" : step > number ? "border-emerald-700/50 bg-emerald-950/30 text-emerald-100" : "border-slate-300 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"}`}
                aria-current={step === number ? "step" : undefined}
              >
                <span className="block text-[10px] font-black uppercase tracking-wider opacity-70">
                  Etapa {number}
                </span>
                <span className="mt-0.5 block text-sm font-black">{label}</span>
              </button>
            );
          },
        )}
      </nav>
      <div className="mb-5 text-sm text-slate-500">
        Defina o personagem, distribua habilidades e salve ou compartilhe o
        build. Campos sem regras ou catálogo confirmado ficam identificados como
        pendentes.
      </div>
      <div className="card p-5 sm:p-8">
        {step === 1 && (
          <section className="space-y-5">
            <h2 className="text-xl font-black">1. Identificação</h2>
            <div>
              <label className="label" htmlFor="name">
                Nome do build
              </label>
              <input
                className="input"
                id="name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Ex.: Falcon Hunter PvE"
              />
            </div>
            <div>
              <label className="label" htmlFor="description">
                Descrição
              </label>
              <textarea
                className="input h-28 resize-none py-3"
                id="description"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Explique o objetivo e o estilo da build..."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="className">
                  Classe
                </label>
                <select
                  className="input"
                  id="className"
                  value={form.className}
                  onChange={(e) => {
                    const selectedClass = classes.find(
                      (item) => item.name === e.target.value,
                    );
                    setForm((current) => ({
                      ...current,
                      className: e.target.value,
                      specialization:
                        selectedClass?.specializations[0] ??
                        current.specialization,
                    }));
                    setSkillLevels({});
                  }}
                >
                  {classes.map((item) => (
                    <option key={item.slug} value={item.name}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="specialization">
                  Especialização
                </label>
                <input
                  className="input"
                  id="specialization"
                  value={form.specialization}
                  onChange={(e) => set("specialization", e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="baseLevel">
                  Nível base
                </label>
                <input
                  className="input"
                  id="baseLevel"
                  type="number"
                  min="1"
                  value={form.baseLevel}
                  onChange={(e) => set("baseLevel", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="label" htmlFor="jobLevel">
                  Nível de classe (job)
                </label>
                <input
                  className="input"
                  id="jobLevel"
                  type="number"
                  min="1"
                  value={form.jobLevel}
                  onChange={(e) => set("jobLevel", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="label" htmlFor="gameServer">
                  Servidor
                </label>
                <select
                  className="input"
                  id="gameServer"
                  value={form.gameServer}
                  onChange={(e) => set("gameServer", e.target.value)}
                >
                  <option value="AMERICAS">Américas</option>
                  <option value="ASIA">Ásia</option>
                </select>
              </div>
            </div>
          </section>
        )}
        {step === 2 && (
          <section className="space-y-5">
            <h2 className="text-xl font-black">2. Atributos e conteúdo</h2>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-black">Atributos base</p>
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    Valores informativos. Custo de pontos e orçamento ROOC
                    Classic ainda não verificados.
                  </p>
                </div>
                <span className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                  Cálculo parcial
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(["str", "agi", "vit", "int", "dex", "luk"] as const).map(
                  (attribute) => (
                    <div
                      key={attribute}
                      className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <div className="flex items-center justify-between">
                        <label
                          className="text-xs font-black uppercase text-slate-500"
                          htmlFor={attribute}
                        >
                          {attribute}
                        </label>
                        <span className="text-lg font-black text-violet-700 dark:text-violet-300">
                          {form[attribute]}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-1">
                        <button
                          className="button-secondary px-2 py-1 text-xs"
                          type="button"
                          onClick={() =>
                            set(attribute, Math.max(0, form[attribute] - 1))
                          }
                          aria-label={`Diminuir ${attribute}`}
                        >
                          −
                        </button>
                        <input
                          className="input h-8 px-2 text-center text-sm"
                          type="number"
                          min="0"
                          value={form[attribute]}
                          onChange={(e) =>
                            set(attribute, Number(e.target.value))
                          }
                          aria-label={`Valor de ${attribute}`}
                        />
                        <button
                          className="button-secondary px-2 py-1 text-xs"
                          type="button"
                          onClick={() => set(attribute, form[attribute] + 1)}
                          aria-label={`Aumentar ${attribute}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
            <fieldset>
              <legend className="label">Conteúdo recomendado</legend>
              <div className="flex flex-wrap gap-2">
                {["PvE", "PvP", "MVP", "WG"].map((item) => (
                  <label
                    key={item}
                    className="rounded-xl border border-slate-300 px-4 py-2 has-[:checked]:border-violet-600 has-[:checked]:bg-violet-50 dark:border-slate-700 dark:has-[:checked]:bg-violet-950"
                  >
                    <input
                      className="mr-2"
                      type="checkbox"
                      checked={form.content.includes(item)}
                      onChange={(e) =>
                        set(
                          "content",
                          e.target.checked
                            ? [...form.content, item]
                            : form.content.filter((value) => value !== item),
                        )
                      }
                    />
                    {item}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
        )}
        {step === 3 && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-black">3. Preset detalhado</h2>
              <p className="mt-1 text-sm text-slate-500">
                Escolha uma skill no catálogo e configure equipamentos, cartas e
                conjuntos manualmente.
              </p>
            </div>
            <PresetEditor
              skillLevels={skillLevels}
              onSkillLevelsChange={setSkillLevels}
              className={form.className}
              gameServer={form.gameServer === "ASIA" ? "ASIA" : "AMERICAS"}
              equipment={equipment}
              onEquipmentChange={setEquipment}
              cards={cards}
              onCardsChange={setCards}
              sets={sets}
              onSetsChange={setSets}
            />
          </section>
        )}
        {step === 4 && (
          <section className="space-y-5">
            <h2 className="text-xl font-black">4. Revisão e publicação</h2>
            <div className="grid gap-4 rounded-xl bg-slate-100 p-5 sm:grid-cols-2 dark:bg-slate-800">
              <div>
                <p className="text-xs text-slate-500">Preset</p>
                <p className="font-bold">{form.name || "Sem título"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Classe</p>
                <p className="font-bold">
                  {form.className} · {form.specialization}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Skills selecionadas</p>
                <p className="font-bold">
                  {
                    Object.values(skillLevels).filter((level) => level > 0)
                      .length
                  }
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">
                  Equipamentos / cartas / conjuntos
                </p>
                <p className="font-bold">
                  {equipment.length} / {cards.length} / {sets.length}
                </p>
              </div>
              <div>
                <label className="label" htmlFor="visibility">
                  Visibilidade
                </label>
                <select
                  className="input"
                  id="visibility"
                  value={form.visibility}
                  onChange={(e) => set("visibility", e.target.value)}
                >
                  <option value="PUBLIC">Pública</option>
                  <option value="PRIVATE">Privada</option>
                  <option value="FRIENDS">Apenas amigos</option>
                  <option value="GUILD">Apenas guilda</option>
                </select>
              </div>
            </div>
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
              Validação parcial: os dados de skills disponíveis ainda não
              confirmam servidor, pré-requisitos ou efeitos oficiais.
              Equipamentos, cartas e conjuntos foram preenchidos manualmente e
              precisam de conferência antes de ser considerados validados.
            </p>
            {status === "success" && (
              <p
                role="status"
                className="rounded-xl bg-emerald-100 p-3 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              >
                Preset publicado. Ele permanece marcado como não validado.
              </p>
            )}
            {status === "draft-success" && (
              <p
                role="status"
                className="rounded-xl bg-emerald-100 p-3 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              >
                Rascunho salvo como privado.
              </p>
            )}
            {status === "draft-invalid" && (
              <p
                role="alert"
                className="rounded-xl bg-amber-100 p-3 font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200"
              >
                O rascunho local estava corrompido e não foi carregado.
              </p>
            )}
            {status &&
              ![
                "loading",
                "success",
                "draft-success",
                "draft-invalid",
              ].includes(status) && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-100 p-3 font-bold text-red-800 dark:bg-red-950 dark:text-red-300"
                >
                  {status}
                </p>
              )}
          </section>
        )}
        <div className="mt-8 flex justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            className="button-secondary"
            type="button"
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
          >
            Voltar
          </button>
          {step < 4 ? (
            <button
              className="button-primary"
              type="button"
              onClick={() => setStep(step + 1)}
            >
              Continuar
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                className="button-secondary"
                type="button"
                onClick={() => publish(true)}
                disabled={status === "loading"}
              >
                Salvar rascunho
              </button>
              <button
                className="button-primary"
                type="button"
                onClick={() => publish(false)}
                disabled={status === "loading"}
              >
                {status === "loading" ? "Salvando..." : "Publicar build"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
