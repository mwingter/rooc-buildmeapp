"use client";

import { useEffect, useState } from "react";
import { classes } from "@/lib/catalog";
import { PresetEditor } from "@/components/preset-editor";

export default function CreateBuildPage() {
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState("");
  const [skillLevels, setSkillLevels] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);
  const [buildId, setBuildId] = useState<string | null>(null);
  const [localDraftWarning, setLocalDraftWarning] = useState("");
  const [form, setForm] = useState({
    name: "", description: "", className: "Lord Knight", specialization: "Spear", patchVersion: "2026.11",
    role: "MVP", visibility: "PUBLIC", content: ["PvE"], baseLevel: 1, jobLevel: 1, gameServer: "AMERICAS",
    str: 50, agi: 30, vit: 40, int: 20, dex: 30, luk: 10,
  });
  useEffect(() => {
    const requestedBuildId = new URLSearchParams(window.location.search).get("id");
    if (requestedBuildId) {
      setBuildId(requestedBuildId);
      fetch(`/api/builds/${requestedBuildId}`, { cache: "no-store" })
        .then(async (response) => {
          if (!response.ok) throw new Error("Não foi possível abrir esse rascunho.");
          return response.json();
        })
        .then((build) => {
          const attributes = build.attributes as Record<string, number>;
          const content = (build.content as string[]).map((value) => value === "PVE" ? "PvE" : value === "PVP" ? "PvP" : value);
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
          setSkillLevels(Object.fromEntries(build.skillSelections.map((selection: { skillId: string; level: number }) => [selection.skillId, selection.level])));
        })
        .catch((error: unknown) => setStatus(error instanceof Error ? error.message : "Não foi possível carregar o preset."))
        .finally(() => setHydrated(true));
      return;
    }
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("rooc-build-draft");
    } catch {
      setLocalDraftWarning("O armazenamento local está indisponível; o rascunho será salvo somente no servidor.");
    }
    if (saved) {
      try {
        const draft = JSON.parse(saved) as { form?: typeof form; skills?: Record<string, number> };
        if (draft.form) setForm((current) => ({ ...current, ...draft.form }));
        if (draft.skills) setSkillLevels(draft.skills);
      } catch {
        setStatus("draft-invalid");
      }
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated && !buildId) {
      try {
        localStorage.setItem("rooc-build-draft", JSON.stringify({ form, skills: skillLevels }));
      } catch {
        setLocalDraftWarning("O armazenamento local está indisponível; o rascunho será salvo somente no servidor.");
      }
    }
  }, [buildId, form, hydrated, skillLevels]);
  function set(field: string, value: string | number | string[]) { setForm((current) => ({ ...current, [field]: value })); }
  const selectedClass = classes.find((item) => item.name === form.className);
  const classFamilies = Array.from(new Set(classes.map((item) => item.family)));

  async function publish(draft = false) {
    setStatus("loading");
    try {
      const response = await fetch(buildId ? `/api/builds/${buildId}` : "/api/builds", {
        method: buildId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, description: form.description, className: form.className, specialization: form.specialization,
          role: form.role, content: form.content, patchVersion: form.patchVersion, visibility: form.visibility,
          baseLevel: form.baseLevel, jobLevel: form.jobLevel, gameServer: form.gameServer, draft,
          attributes: { str: form.str, agi: form.agi, vit: form.vit, int: form.int, dex: form.dex, luk: form.luk },
          skills: [],
          skillSelections: Object.entries(skillLevels)
            .filter(([, level]) => level > 0)
            .map(([skillId, level]) => ({ skillId, level })),
          equipment: [],
          cards: [],
          runes: {},
          astrocore: {},
          mechanics: {},
        }),
      });
      if (response.ok) {
        const savedBuild = await response.json() as { id?: unknown };
        if (typeof savedBuild.id !== "string") throw new Error("Resposta inválida ao salvar a build.");
        setBuildId(savedBuild.id);
        try {
          localStorage.removeItem("rooc-build-draft");
        } catch {
          setLocalDraftWarning("A build foi salva, mas o rascunho local não pôde ser removido deste navegador.");
        }
        setStatus(draft ? "draft-success" : "success");
        return;
      }
      const result = await response.json().catch(() => null) as { error?: unknown } | null;
      setStatus(
        typeof result?.error === "string"
          ? result.error
          : `Não foi possível salvar a build (erro ${response.status}). Revise os dados ou tente novamente.`,
      );
    } catch {
      setStatus("Falha de conexão ao salvar. Seus dados continuam no formulário; verifique a conexão e tente novamente.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <p className="text-sm font-bold text-violet-700 dark:text-violet-300">Editor de build</p>
        <h1 className="text-3xl font-black">{buildId ? "Editar preset" : "Criar novo preset"}</h1>
        <p className="mt-2 text-sm text-slate-500">Organize sua build como no menu de presets do jogo: cada categoria pode ser configurada e revisada separadamente.</p>
      </div>
      <div className="mb-6 flex gap-2" aria-label="Etapas">
        {[1, 2, 3, 4].map((number) => <button key={number} type="button" onClick={() => setStep(number)} className={`h-2 flex-1 rounded-full ${step >= number ? "bg-violet-700" : "bg-slate-200 dark:bg-slate-800"}`} aria-label={`Ir para etapa ${number}`} />)}
      </div>
      <div className="card p-5 sm:p-8">
        {localDraftWarning && <p role="status" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">{localDraftWarning}</p>}
        {step === 1 && (
          <section className="space-y-5">
            <h2 className="text-xl font-black">1. Identificação</h2>
            <div><label className="label" htmlFor="name">Nome do preset</label><input className="input" id="name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex.: Falcon Hunter PvE" /></div>
            <div><label className="label" htmlFor="description">Descrição</label><textarea className="input h-28 resize-none py-3" id="description" value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Explique o objetivo e o estilo da build..." /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="className">Classe</label>
                <select className="input" id="className" value={form.className} onChange={(e) => { set("className", e.target.value); setSkillLevels({}); }}>
                  {classFamilies.map((family) => <optgroup key={family} label={family}>{classes.filter((item) => item.family === family).map((item) => <option key={item.slug}>{item.name}</option>)}</optgroup>)}
                </select>
                {selectedClass && <p className="mt-1 text-xs text-slate-500">{selectedClass.jobPath.join(" → ")} · {selectedClass.verificationStatus === "SOURCE_REPORTED" ? "caminho reportado; servidor não confirmado" : "caminho pendente de verificação"}</p>}
              </div>
              <div><label className="label" htmlFor="specialization">Especialização</label><input className="input" id="specialization" value={form.specialization} onChange={(e) => set("specialization", e.target.value)} /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label className="label" htmlFor="baseLevel">Nível base</label><input className="input" id="baseLevel" type="number" min="1" value={form.baseLevel} onChange={(e) => set("baseLevel", Number(e.target.value))} /></div>
              <div><label className="label" htmlFor="jobLevel">Nível de classe (job)</label><input className="input" id="jobLevel" type="number" min="1" value={form.jobLevel} onChange={(e) => set("jobLevel", Number(e.target.value))} /></div>
              <div><label className="label" htmlFor="gameServer">Servidor</label><select className="input" id="gameServer" value={form.gameServer} onChange={(e) => set("gameServer", e.target.value)}><option value="AMERICAS">Américas</option><option value="ASIA">Ásia</option></select></div>
            </div>
          </section>
        )}
        {step === 2 && (
          <section className="space-y-5">
            <h2 className="text-xl font-black">2. Atributos e conteúdo</h2>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70">
              <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-black">Atributos base</p><p className="text-xs text-amber-700 dark:text-amber-300">Valores informativos. Custo de pontos e orçamento ROOC Classic ainda não verificados.</p></div><span className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">Cálculo parcial</span></div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(["str", "agi", "vit", "int", "dex", "luk"] as const).map((attribute) => <div key={attribute} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><div className="flex items-center justify-between"><label className="text-xs font-black uppercase text-slate-500" htmlFor={attribute}>{attribute}</label><span className="text-lg font-black text-violet-700 dark:text-violet-300">{form[attribute]}</span></div><div className="mt-2 flex items-center justify-between gap-1"><button className="button-secondary px-2 py-1 text-xs" type="button" onClick={() => set(attribute, Math.max(0, form[attribute] - 1))} aria-label={`Diminuir ${attribute}`}>−</button><input className="input h-8 px-2 text-center text-sm" type="number" min="0" value={form[attribute]} onChange={(e) => set(attribute, Number(e.target.value))} aria-label={`Valor de ${attribute}`} /><button className="button-secondary px-2 py-1 text-xs" type="button" onClick={() => set(attribute, form[attribute] + 1)} aria-label={`Aumentar ${attribute}`}>+</button></div></div>)}
              </div>
            </div>
            <fieldset><legend className="label">Conteúdo recomendado</legend><div className="flex flex-wrap gap-2">{["PvE", "PvP", "MVP", "WG"].map((item) => <label key={item} className="rounded-xl border border-slate-300 px-4 py-2 has-[:checked]:border-violet-600 has-[:checked]:bg-violet-50 dark:border-slate-700 dark:has-[:checked]:bg-violet-950"><input className="mr-2" type="checkbox" checked={form.content.includes(item)} onChange={(e) => set("content", e.target.checked ? [...form.content, item] : form.content.filter((value) => value !== item))} />{item}</label>)}</div></fieldset>
          </section>
        )}
        {step === 3 && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-black">3. Preset detalhado</h2>
              <p className="mt-1 text-sm text-slate-500">Escolha uma skill no catálogo. As demais áreas aparecem como pendentes até terem dados ROOC verificáveis.</p>
            </div>
            <PresetEditor skillLevels={skillLevels} onSkillLevelsChange={setSkillLevels} className={form.className} />
          </section>
        )}
        {step === 4 && (
          <section className="space-y-5">
            <h2 className="text-xl font-black">4. Revisão e publicação</h2>
            <div className="grid gap-4 rounded-xl bg-slate-100 p-5 sm:grid-cols-2 dark:bg-slate-800">
              <div><p className="text-xs text-slate-500">Preset</p><p className="font-bold">{form.name || "Sem título"}</p></div>
              <div><p className="text-xs text-slate-500">Classe</p><p className="font-bold">{form.className} · {form.specialization}</p></div>
              <div><p className="text-xs text-slate-500">Skills selecionadas</p><p className="font-bold">{Object.values(skillLevels).filter((level) => level > 0).length}</p></div>
              <div><label className="label" htmlFor="visibility">Visibilidade</label><select className="input" id="visibility" value={form.visibility} onChange={(e) => set("visibility", e.target.value)}><option value="PUBLIC">Pública</option><option value="PRIVATE">Privada</option><option value="FRIENDS">Apenas amigos</option><option value="GUILD">Apenas guilda</option></select></div>
            </div>
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">Validação parcial: os dados de skills disponíveis ainda não confirmam servidor, pré-requisitos ou efeitos oficiais. Atributos, equipamentos e sistemas complementares também aguardam dados ROOC verificados.</p>
            {status === "success" && <p role="status" className="rounded-xl bg-emerald-100 p-3 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Preset publicado. Ele permanece marcado como não validado.</p>}
            {status === "draft-success" && <p role="status" className="rounded-xl bg-emerald-100 p-3 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Rascunho salvo como privado.</p>}
            {status === "draft-invalid" && <p role="alert" className="rounded-xl bg-amber-100 p-3 font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">O rascunho local estava corrompido e não foi carregado.</p>}
            {status && !["loading", "success", "draft-success", "draft-invalid"].includes(status) && <p role="alert" className="rounded-xl bg-red-100 p-3 font-bold text-red-800 dark:bg-red-950 dark:text-red-300">{status}</p>}
          </section>
        )}
        <div className="mt-8 flex justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
          <button className="button-secondary" type="button" disabled={step === 1} onClick={() => setStep(step - 1)}>Voltar</button>
          {step < 4 ? <button className="button-primary" type="button" onClick={() => setStep(step + 1)}>Continuar</button> : <div className="flex gap-2"><button className="button-secondary" type="button" onClick={() => publish(true)} disabled={status === "loading"}>Salvar rascunho</button><button className="button-primary" type="button" onClick={() => publish(false)} disabled={status === "loading"}>{status === "loading" ? "Salvando..." : "Publicar preset"}</button></div>}
        </div>
      </div>
    </div>
  );
}
