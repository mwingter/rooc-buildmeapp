import type { CardItem, EquipmentItem, SetEntry } from "@/lib/build-types";

const EQUIPMENT_SLOTS = [
  "Chapéu",
  "Boca",
  "Arma",
  "Capa",
  "Acessório 1",
  "Fantasia",
  "Face",
  "Armadura",
  "Mão secundária",
  "Sapatos",
  "Acessório 2",
  "Costas",
];

const CARD_TIERS = [
  { value: "RECOMMENDED", label: "Recomendada" },
  { value: "ADVANCED", label: "Avançada" },
];

export function EquipmentEditor({
  value,
  onChange,
}: {
  value: EquipmentItem[];
  onChange: (value: EquipmentItem[]) => void;
}) {
  function update(index: number, item: EquipmentItem) {
    onChange(
      value.map((current, currentIndex) =>
        currentIndex === index ? item : current,
      ),
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Informe o slot, o item e, opcionalmente, refino, conjunto e bônus. Um
          bônus por linha no formato “Chave: valor”.
        </p>
        <button
          className="button-secondary"
          type="button"
          onClick={() =>
            onChange([
              ...value,
              {
                slot: EQUIPMENT_SLOTS[value.length % EQUIPMENT_SLOTS.length],
                name: "",
              },
            ])
          }
        >
          Adicionar item
        </button>
      </div>

      {value.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/40">
          Nenhum equipamento informado. Adicione os itens para exatar a tabela e
          o total no preset.
        </div>
      )}

      {value.map((item, index) => (
        <div
          key={`${index}-${item.slot}-${item.name}`}
          className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800"
        >
          <div className="grid gap-2 sm:grid-cols-6">
            <label className="sm:col-span-1">
              <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
                Slot
              </span>
              <select
                className="input h-10"
                value={item.slot}
                onChange={(event) =>
                  update(index, { ...item, slot: event.target.value })
                }
              >
                {EQUIPMENT_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-2">
              <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
                Item
              </span>
              <input
                className="input h-10"
                value={item.name}
                placeholder="Nome do item"
                onChange={(event) =>
                  update(index, { ...item, name: event.target.value })
                }
              />
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
                Refino
              </span>
              <input
                className="input h-10"
                value={item.refine ?? ""}
                placeholder="+3"
                onChange={(event) =>
                  update(index, { ...item, refine: event.target.value })
                }
              />
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
                Conjunto
              </span>
              <input
                className="input h-10"
                value={item.set ?? ""}
                placeholder="Eco"
                onChange={(event) =>
                  update(index, { ...item, set: event.target.value })
                }
              />
            </label>
            <button
              className="button-secondary h-10 text-red-700 dark:text-red-300"
              type="button"
              onClick={() =>
                onChange(
                  value.filter((_, currentIndex) => currentIndex !== index),
                )
              }
              aria-label={`Remover item ${index + 1}`}
            >
              Remover
            </button>
          </div>
          <label className="mt-2 block">
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Bônus
            </span>
            <textarea
              className="input h-20 resize-none py-2 text-xs"
              value={item.bonusText ?? ""}
              placeholder={
                "ATQ: +120\nDano contra Humanoide: +8%\nPV máximo: +400"
              }
              onChange={(event) =>
                update(index, { ...item, bonusText: event.target.value })
              }
            />
          </label>
        </div>
      ))}
    </div>
  );
}

export function CardsEditor({
  value,
  onChange,
}: {
  value: CardItem[];
  onChange: (value: CardItem[]) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Cartas recomendadas e avançadas usadas na build.
        </p>
        <button
          className="button-secondary"
          type="button"
          onClick={() =>
            onChange([
              ...value,
              { slot: "Arma", name: "", tier: "RECOMMENDED" },
            ])
          }
        >
          Adicionar carta
        </button>
      </div>
      {value.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
          Nenhuma carta informada.
        </p>
      )}
      {value.map((card, index) => (
        <div
          key={`${index}-${card.slot}-${card.name}`}
          className="grid gap-2 rounded-2xl border border-slate-200 p-3 sm:grid-cols-6 dark:border-slate-800"
        >
          <label>
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Slot
            </span>
            <input
              className="input h-10"
              value={card.slot}
              onChange={(event) =>
                onChange(
                  value.map((current, currentIndex) =>
                    currentIndex === index
                      ? { ...current, slot: event.target.value }
                      : current,
                  ),
                )
              }
            />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Carta
            </span>
            <input
              className="input h-10"
              value={card.name}
              placeholder="Nome da carta"
              onChange={(event) =>
                onChange(
                  value.map((current, currentIndex) =>
                    currentIndex === index
                      ? { ...current, name: event.target.value }
                      : current,
                  ),
                )
              }
            />
          </label>
          <label>
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Classificação
            </span>
            <select
              className="input h-10"
              value={card.tier ?? ""}
              onChange={(event) =>
                onChange(
                  value.map((current, currentIndex) =>
                    currentIndex === index
                      ? { ...current, tier: event.target.value || null }
                      : current,
                  ),
                )
              }
            >
              <option value="">Sem classificação</option>
              {CARD_TIERS.map((tier) => (
                <option key={tier.value} value={tier.value}>
                  {tier.label}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button-secondary h-10 text-red-700 dark:text-red-300"
            type="button"
            onClick={() =>
              onChange(
                value.filter((_, currentIndex) => currentIndex !== index),
              )
            }
            aria-label={`Remover carta ${index + 1}`}
          >
            Remover
          </button>
        </div>
      ))}
    </div>
  );
}

export function SetsEditor({
  value,
  onChange,
}: {
  value: SetEntry[];
  onChange: (value: SetEntry[]) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Conjuntos com peças concluídas e o total necessário para o bônus.
        </p>
        <button
          className="button-secondary"
          type="button"
          onClick={() =>
            onChange([...value, { name: "", pieces: 0, target: 6, bonus: "" }])
          }
        >
          Adicionar conjunto
        </button>
      </div>
      {value.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
          Nenhum conjunto informado.
        </p>
      )}
      {value.map((set, index) => (
        <div
          key={`${index}-${set.name}`}
          className="grid gap-2 rounded-2xl border border-slate-200 p-3 sm:grid-cols-6 dark:border-slate-800"
        >
          <label className="sm:col-span-2">
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Conjunto
            </span>
            <input
              className="input h-10"
              value={set.name}
              placeholder="Eco"
              onChange={(event) =>
                onChange(
                  value.map((current, currentIndex) =>
                    currentIndex === index
                      ? { ...current, name: event.target.value }
                      : current,
                  ),
                )
              }
            />
          </label>
          <label>
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Peças
            </span>
            <input
              className="input h-10"
              type="number"
              min={0}
              value={set.pieces}
              onChange={(event) =>
                onChange(
                  value.map((current, currentIndex) =>
                    currentIndex === index
                      ? { ...current, pieces: Number(event.target.value) }
                      : current,
                  ),
                )
              }
            />
          </label>
          <label>
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Meta
            </span>
            <input
              className="input h-10"
              type="number"
              min={1}
              value={set.target}
              onChange={(event) =>
                onChange(
                  value.map((current, currentIndex) =>
                    currentIndex === index
                      ? { ...current, target: Number(event.target.value) }
                      : current,
                  ),
                )
              }
            />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-500">
              Bônus
            </span>
            <input
              className="input h-10"
              value={set.bonus ?? ""}
              placeholder="Fortalecimento +30"
              onChange={(event) =>
                onChange(
                  value.map((current, currentIndex) =>
                    currentIndex === index
                      ? { ...current, bonus: event.target.value }
                      : current,
                  ),
                )
              }
            />
          </label>
          <button
            className="button-secondary h-10 text-red-700 dark:text-red-300 sm:col-start-6"
            type="button"
            onClick={() =>
              onChange(
                value.filter((_, currentIndex) => currentIndex !== index),
              )
            }
            aria-label={`Remover conjunto ${index + 1}`}
          >
            Remover
          </button>
        </div>
      ))}
    </div>
  );
}
