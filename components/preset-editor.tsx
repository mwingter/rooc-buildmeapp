"use client";

import { useState } from "react";
import { SkillTreeEditor } from "@/components/skill-tree-editor";
import {
  CardsEditor,
  EquipmentEditor,
  SetsEditor,
} from "@/components/preset-sections-editor";
import type { CardItem, EquipmentItem, SetEntry } from "@/lib/build-types";

type TabId = "skills" | "equipment" | "cards" | "sets";

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "skills", label: "Habilidades" },
  { id: "equipment", label: "Equipamentos" },
  { id: "cards", label: "Cartas" },
  { id: "sets", label: "Conjuntos" },
];

export function PresetEditor({
  skillLevels,
  onSkillLevelsChange,
  className,
  gameServer,
  equipment,
  onEquipmentChange,
  cards,
  onCardsChange,
  sets,
  onSetsChange,
}: {
  skillLevels: Record<string, number>;
  onSkillLevelsChange: (value: Record<string, number>) => void;
  className: string;
  gameServer: "AMERICAS" | "ASIA";
  equipment: EquipmentItem[];
  onEquipmentChange: (value: EquipmentItem[]) => void;
  cards: CardItem[];
  onCardsChange: (value: CardItem[]) => void;
  sets: SetEntry[];
  onSetsChange: (value: SetEntry[]) => void;
}) {
  const [active, setActive] = useState<TabId>("skills");

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            Preset do personagem
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Habilidades vêm do catálogo; equipamentos, cartas e conjuntos são
            preenchidos manualmente.
          </p>
        </div>
        <span className="hidden rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 sm:inline dark:bg-amber-950 dark:text-amber-200">
          {active === "skills" ? "Catálogo" : "Entrada manual"}
        </span>
      </div>
      <div className="grid md:grid-cols-[210px_1fr]">
        <nav
          className="flex gap-2 overflow-x-auto border-b border-slate-200 p-3 md:block md:space-y-1 md:border-b-0 md:border-r dark:border-slate-700"
          aria-label="Categorias do preset"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`flex w-full shrink-0 items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${active === tab.id ? "bg-violet-700 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
              type="button"
              onClick={() => setActive(tab.id)}
              aria-current={active === tab.id ? "page" : undefined}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <section
          className="min-w-0 p-4 sm:p-5"
          aria-labelledby={`preset-${active}`}
        >
          {active === "skills" && (
            <>
              <h2 id={`preset-${active}`} className="sr-only">
                Habilidades da classe {className}
              </h2>
              <SkillTreeEditor
                value={skillLevels}
                onChange={onSkillLevelsChange}
                className={className}
                gameServer={gameServer}
              />
            </>
          )}
          {active === "equipment" && (
            <>
              <h2 id={`preset-${active}`} className="mb-3 text-xl font-black">
                Equipamentos
              </h2>
              <EquipmentEditor value={equipment} onChange={onEquipmentChange} />
            </>
          )}
          {active === "cards" && (
            <>
              <h2 id={`preset-${active}`} className="mb-3 text-xl font-black">
                Cartas
              </h2>
              <CardsEditor value={cards} onChange={onCardsChange} />
            </>
          )}
          {active === "sets" && (
            <>
              <h2 id={`preset-${active}`} className="mb-3 text-xl font-black">
                Conjuntos
              </h2>
              <SetsEditor value={sets} onChange={onSetsChange} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
