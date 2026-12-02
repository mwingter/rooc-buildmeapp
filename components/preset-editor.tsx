"use client";

import { useState } from "react";
import { SkillTreeEditor } from "@/components/skill-tree-editor";

type PresetCategory = {
  id: string;
  label: string;
  description: string;
  sourceUrl?: string;
};

const categories: PresetCategory[] = [
  { id: "equipment", label: "Equipamentos", description: "Slots, compatibilidade por classe, atributos, refino e conjuntos.", sourceUrl: "https://roocdb.com/pt/equipamentos" },
  { id: "cards", label: "Cartas", description: "Cartas equipadas, slots compatíveis, despertar e bônus de álbum.", sourceUrl: "https://roocdb.com/pt/cartas" },
  { id: "refinements", label: "Refinamentos", description: "Níveis e efeitos de refino vinculados ao equipamento selecionado." },
  { id: "enchantments", label: "Encantamentos", description: "Encantamentos, valores por nível e peças compatíveis." },
  { id: "feathers", label: "Plumas", description: "Plumas escolhidas, atributos e bônus de conjunto." },
  { id: "statues", label: "Estátuas", description: "Estátuas, espaços de plumas e totais por conjunto.", sourceUrl: "https://roocdb.com/pt/tools/build-guides/new" },
  { id: "astrocore", label: "Ymir Astrocore", description: "Constelações, estrela principal, subestrelas e níveis individuais.", sourceUrl: "https://roocdb.com/pt/astrocore" },
  { id: "medals", label: "Medalhas", description: "Medalhas, níveis, atributos e requisitos." },
  { id: "pets", label: "Pets", description: "Pet ativo, nível, potencial e habilidades." },
  { id: "mounts", label: "Montarias", description: "Montaria, traços, equipamentos e bônus." },
  { id: "divineArmament", label: "Armamento Divino", description: "Arma, nível, aprimoramento, traços e habilidades beneficiadas." },
  { id: "otherBonuses", label: "Outros bônus", description: "Bônus permanentes e temporários, com origem identificada." },
];

export function PresetEditor({
  skillLevels,
  onSkillLevelsChange,
  className,
  gameServer,
}: {
  skillLevels: Record<string, number>;
  onSkillLevelsChange: (value: Record<string, number>) => void;
  className: string;
  gameServer: "AMERICAS" | "ASIA";
}) {
  const [active, setActive] = useState("skills");
  const category = categories.find((item) => item.id === active) ?? categories[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">Preset do personagem</p>
          <p className="mt-1 text-sm text-slate-500">A árvore de skills está conectada ao catálogo. Outras categorias ficam explicitamente pendentes até haver dados ROOC verificáveis.</p>
        </div>
        <span className="hidden rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 sm:inline dark:bg-amber-950 dark:text-amber-200">Dados incompletos</span>
      </div>
      <div className="grid md:grid-cols-[210px_1fr]">
        <nav className="flex gap-2 overflow-x-auto border-b border-slate-200 p-3 md:block md:space-y-1 md:border-b-0 md:border-r dark:border-slate-700" aria-label="Categorias do preset">
          <button
            className={`flex w-full shrink-0 items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${active === "skills" ? "bg-violet-700 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
            type="button"
            onClick={() => setActive("skills")}
            aria-current={active === "skills" ? "page" : undefined}
          >
            Habilidades <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">Catálogo</span>
          </button>
          {categories.map((item) => (
            <button
              className={`flex w-full shrink-0 items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${active === item.id ? "bg-violet-700 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
              key={item.id}
              type="button"
              onClick={() => setActive(item.id)}
              aria-current={active === item.id ? "page" : undefined}
            >
              <span>{item.label}</span>
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-700 dark:text-amber-300">Pendente</span>
            </button>
          ))}
        </nav>
        <section className="min-w-0 p-4 sm:p-5" aria-labelledby={`preset-${active}`}>
          {active === "skills" ? (
            <SkillTreeEditor value={skillLevels} onChange={onSkillLevelsChange} className={className} gameServer={gameServer} />
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">Catálogo sem dados verificados</p>
              <h3 className="mt-2 text-xl font-black" id={`preset-${active}`}>{category.label}</h3>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">{category.description}</p>
              <p className="mt-4 rounded-xl bg-white p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Não há registros compatíveis e licenciados disponíveis no banco mestre. Nenhum item fictício foi adicionado. A estrutura será habilitada quando os dados da região/servidor e seus direitos de uso forem confirmados.
              </p>
              {category.sourceUrl && <a className="mt-4 inline-block text-sm font-semibold text-violet-700 underline underline-offset-2 dark:text-violet-300" href={category.sourceUrl} target="_blank" rel="noreferrer">Consultar referência pública</a>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
