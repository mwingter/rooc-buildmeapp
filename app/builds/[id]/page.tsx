import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { BuildActions } from "@/components/build-actions";
import { BuildComments } from "@/components/build-comments";
import {
  classInitials,
  classLabel,
  contentLabel,
  deriveSets,
  difficultyLabel,
  formatLevels,
  getBuildSkills,
  maxLevel,
  normalizeCards,
  normalizeEquipment,
  normalizeSets,
  originLabel,
  parseBonusText,
  sumEquipmentBonuses,
  type BuildOrigin,
  type CardItem,
  type EquipmentItem,
  type SetEntry,
} from "@/lib/build-types";

export const dynamic = "force-dynamic";

const SLOTS = [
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

const STATS = [
  { key: "STR", label: "Força" },
  { key: "AGI", label: "Agilidade" },
  { key: "VIT", label: "Vitalidade" },
  { key: "INT", label: "Inteligência" },
  { key: "DEX", label: "Destreza" },
  { key: "LUK", label: "Sorte" },
];

function originLabelSafe(
  origin: BuildOrigin | string | null | undefined,
): string {
  return originLabel(origin as BuildOrigin);
}

function equipmentBonuses(
  item: EquipmentItem,
): Array<{ label: string; value: string }> {
  const bonuses: Record<string, string | number> = { ...(item.bonuses ?? {}) };
  Object.assign(bonuses, parseBonusText(item.bonusText));
  return Object.entries(bonuses).map(([label, value]) => ({
    label,
    value: String(value),
  }));
}

function CardTile({ card }: { card: CardItem }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {card.slot}
          </p>
          <p className="mt-1 font-black leading-tight">{card.name}</p>
        </div>
        {card.icon ? (
          <img
            src={card.icon}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
          />
        ) : (
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-dashed border-slate-300 text-[9px] font-bold text-slate-400 dark:border-slate-700">
            CARTA
          </span>
        )}
      </div>
      {card.tier && (
        <p className="mt-2 inline-flex rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-black uppercase text-violet-800 dark:bg-violet-950 dark:text-violet-200">
          {card.tier === "RECOMMENDED"
            ? "Recomendada"
            : card.tier === "ADVANCED"
              ? "Avançada"
              : card.tier}
        </p>
      )}
    </div>
  );
}

function SlotCard({ slot, item }: { slot: string; item?: EquipmentItem }) {
  return (
    <div
      className={`rounded-xl border p-3 ${item ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" : "border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-950/40"}`}
    >
      <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
        {slot}
      </p>
      {item ? (
        <>
          <p className="mt-1 font-black leading-tight">{item.name}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {item.refine && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                {item.refine}
              </span>
            )}
            {item.set && (
              <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-black text-violet-900 dark:bg-violet-950 dark:text-violet-200">
                {item.set}
              </span>
            )}
          </div>
          {equipmentBonuses(item).length > 0 && (
            <ul className="mt-2 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-400">
              {equipmentBonuses(item).map((bonus) => (
                <li key={bonus.label} className="flex justify-between gap-2">
                  <span>{bonus.label}</span>
                  <span className="font-bold">{bonus.value}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="mt-1 text-sm text-slate-400">Vazio</p>
      )}
    </div>
  );
}

function SetCard({ set }: { set: SetEntry }) {
  const percent = Math.max(
    0,
    Math.min(100, (set.pieces / Math.max(1, set.target)) * 100),
  );
  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <div className="flex items-center justify-between gap-3">
        <p className="font-black">{set.name}</p>
        <p className="text-sm font-bold text-slate-500">
          {set.pieces}/{set.target}
        </p>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={set.target}
        aria-valuenow={set.pieces}
      >
        <div
          className="h-full rounded-full bg-violet-600"
          style={{ width: `${percent}%` }}
        />
      </div>
      {set.bonus && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {set.bonus}
        </p>
      )}
    </div>
  );
}

export default async function BuildDetailPage({
  params,
}: {
  params: { id: string };
}) {
  let build: Prisma.BuildGetPayload<{
    include: {
      author: true;
      class: true;
      skillSelections: {
        include: { skill: { include: { evolution: true; asset: true } } };
      };
      comments: {
        include: { author: true; replies: { include: { author: true } } };
      };
      _count: { select: { likes: true; comments: true; favorites: true } };
    };
  }> | null = null;

  try {
    build = await prisma.build.findUnique({
      where: { id: params.id },
      include: {
        author: true,
        class: true,
        skillSelections: {
          include: { skill: { include: { evolution: true, asset: true } } },
        },
        comments: {
          include: { author: true, replies: { include: { author: true } } },
          orderBy: { createdAt: "desc" },
        },
        _count: { select: { likes: true, comments: true, favorites: true } },
      },
    });
  } catch {
    build = null;
  }

  if (!build) notFound();

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (build.status === "DRAFT" && build.authorId !== userId) notFound();
  if (build.visibility !== "PUBLIC") {
    if (!userId) notFound();
    if (build.authorId !== userId) {
      if (build.visibility === "FRIENDS") {
        const friend = await prisma.friendship.findFirst({
          where: {
            status: "ACCEPTED",
            OR: [
              { requesterId: userId, recipientId: build.authorId },
              { requesterId: build.authorId, recipientId: userId },
            ],
          },
        });
        if (!friend) notFound();
      } else if (build.visibility === "GUILD") {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { role: true },
        });
        if (!user || !["MODERATOR", "ADMIN"].includes(user.role)) notFound();
      } else {
        notFound();
      }
    }
  }

  const label = classLabel(build.class);
  const equipment = normalizeEquipment(build.equipment);
  const cards = normalizeCards(build.cards);
  const sets = deriveSets(normalizeSets(build.sets), equipment);
  const bonuses = sumEquipmentBonuses(equipment);
  const levels =
    build.levelMarks.length > 0
      ? build.levelMarks
      : [...new Set([build.jobLevel, build.baseLevel])];
  const topLevel = maxLevel(build.levelMarks, build.jobLevel);
  const skills = getBuildSkills({
    skillSelections: build.skillSelections.map(({ skill, level }) => ({
      level,
      skill: {
        id: skill.id,
        name: skill.name,
        maxLevel: skill.maxLevel,
        sortOrder: skill.sortOrder,
        iconUrl: skill.asset?.assetUrl ?? null,
        evolution: skill.evolution,
      },
    })),
    skills: build.skills,
  });

  const attributes = build.attributes as unknown as Record<string, number>;
  const statEntries = [
    ...STATS.map((stat) => ({
      key: stat.key,
      label: stat.label,
      value: attributes[stat.key] ?? null,
    })),
    ...Object.entries(attributes)
      .filter(([key]) => !STATS.some((stat) => stat.key === key))
      .map(([key, value]) => ({ key, label: key, value })),
  ];
  const allSlots = [
    ...SLOTS,
    ...equipment
      .map((item) => item.slot)
      .filter((slot) => !SLOTS.includes(slot)),
  ];
  const slotMap = new Map(equipment.map((item) => [item.slot, item]));
  const recommendedCards = cards.filter((card) => card.tier === "RECOMMENDED");
  const advancedCards = cards.filter((card) => card.tier === "ADVANCED");
  const otherCards = cards.filter((card) => !card.tier);
  const cardGroups = [
    { title: "Cartas recomendadas", items: recommendedCards },
    { title: "Cartas avançadas", items: advancedCards },
    { title: "Cartas", items: otherCards },
  ].filter((group) => group.items.length > 0);
  const authorName = build.author.gameNick ?? build.author.name ?? "Jogador";
  const serverLabel = build.gameServer === "ASIA" ? "Ásia" : "Américas";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/builds"
        className="text-sm font-bold text-violet-700 hover:underline dark:text-violet-300"
      >
        ← Voltar para builds
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-700 via-indigo-800 to-slate-950 p-6 text-white">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex h-full flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                {originLabelSafe(build.origin)}
              </span>
              <span className="text-xs font-bold text-white/70">
                {difficultyLabel(build.difficulty)}
              </span>
            </div>
            <div className="py-6 text-center">
              <p
                className="text-7xl font-black tracking-tight"
                aria-hidden="true"
              >
                {classInitials(label)}
              </p>
              <p className="mt-2 text-sm font-bold text-white/80">{label}</p>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-black/20 px-4 py-3">
              <span className="text-xs font-bold text-white/70">
                Nível máximo
              </span>
              <span className="text-lg font-black">{topLevel}</span>
            </div>
          </div>
        </aside>

        <article className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-violet-100 px-3 py-1.5 text-sm font-black text-violet-900 dark:bg-violet-950 dark:text-violet-200">
              {build.jobName
                ? `${build.jobName} · ${build.specialization}`
                : `${label} · ${build.specialization}`}
            </span>
            {build.official && (
              <span className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-black text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                ◆ Guilda oficial
              </span>
            )}
            <span className="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">
              {build.origin === "GAME"
                ? "Build do jogo"
                : build.origin === "TEAM"
                  ? "Escolha da equipe"
                  : "Build da comunidade"}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
            {build.name}
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            {build.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {build.content.map((item) => (
              <span
                key={item}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {contentLabel(item)}
              </span>
            ))}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                Autor
              </dt>
              <dd className="mt-1 font-bold">{authorName}</dd>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                Servidor
              </dt>
              <dd className="mt-1 font-bold">{serverLabel}</dd>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                Patch
              </dt>
              <dd className="mt-1 font-bold">{build.patchVersion}</dd>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <dt className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                Níveis
              </dt>
              <dd className="mt-1 font-bold">{formatLevels(levels)}</dd>
            </div>
          </dl>

          {build.validationStatus !== "VALIDATED" && (
            <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
              Build não validada: dados oficiais do servidor, requisitos ou
              efeitos podem estar incompletos.
            </p>
          )}
        </article>
      </div>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-black">Sobre a classe</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/40">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Atributos principais
            </p>
            <p className="mt-2 text-sm font-bold">
              {build.class.mainStats.length > 0
                ? build.class.mainStats.join(" · ")
                : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/40">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Habilidades principais
            </p>
            <p className="mt-2 text-sm font-bold">
              {build.class.mainAbilities.length > 0
                ? build.class.mainAbilities.join(" · ")
                : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/40">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Dificuldade
            </p>
            <p className="mt-2 text-sm font-bold">
              {difficultyLabel(build.difficulty)}
            </p>
          </div>
        </div>
        {build.class.description && (
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {build.class.description}
          </p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-black">Pontos de atributo</h2>
        <p className="mt-1 text-sm text-slate-500">
          Distribuição para o nível {topLevel}.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statEntries.map((stat) => (
            <div
              key={stat.key}
              className="rounded-xl bg-slate-100 p-3 text-center dark:bg-slate-800"
            >
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                {stat.label}
              </p>
              <p className="mt-1 text-xl font-black">{stat.value ?? "—"}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Valores informativos. O custo de pontos e o orçamento oficial da
          classe ainda podem não estar confirmados.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-black">Equipamento</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {allSlots.map((slot) => (
            <SlotCard key={slot} slot={slot} item={slotMap.get(slot)} />
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
            <h3 className="font-black">O equipamento soma</h3>
            {bonuses.length > 0 ? (
              <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                {bonuses.map((bonus) => (
                  <li
                    key={bonus.label}
                    className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-950/40"
                  >
                    <span className="text-slate-600 dark:text-slate-400">
                      {bonus.label}
                    </span>
                    <strong className="shrink-0">{bonus.value}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                Nenhum bônus numérico informado nos equipamentos.
              </p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              A soma traz o item, os atributos sorteados, a construção divina, o
              refino e as cartas; efeitos especiais (por atributo, por chance ou
              de habilidade) ficam de fora.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
            <h3 className="font-black">Resumo</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Itens equipados</dt>
                <dd className="text-right font-bold">{equipment.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Conjuntos informados</dt>
                <dd className="text-right font-bold">{sets.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Cartas</dt>
                <dd className="text-right font-bold">{cards.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Habilidades</dt>
                <dd className="text-right font-bold">{skills.length}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {sets.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-black">Conjuntos</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sets.map((set) => (
              <SetCard key={set.name} set={set} />
            ))}
          </div>
        </section>
      )}

      {cardGroups.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-black">Cartas</h2>
          <div className="mt-3 space-y-4">
            {cardGroups.map((group) => (
              <div key={group.title}>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">
                  {group.title}
                </h3>
                <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {group.items.map((card, index) => (
                    <CardTile
                      key={`${group.title}-${card.name}-${index}`}
                      card={card}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-black">Ordem dos pontos de habilidade</h2>
        {skills.length > 0 ? (
          <>
            <ol className="mt-3 space-y-2">
              {skills.map((skill, index) => (
                <li
                  key={`${skill.id}-${index}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-black dark:bg-slate-800">
                    {index + 1}
                  </span>
                  {skill.iconUrl ? (
                    <img
                      src={skill.iconUrl}
                      alt=""
                      className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                    />
                  ) : (
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-dashed border-slate-300 text-[8px] font-bold text-slate-400 dark:border-slate-700">
                      SKILL
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-black">{skill.name}</p>
                    {skill.evolution && (
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {skill.evolution}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-black dark:bg-slate-800">
                    Nv. {skill.level}
                    {skill.maxLevel > 0 ? `/${skill.maxLevel}` : ""}
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-slate-500">
              {build.origin === "GAME"
                ? "Do próprio jogo, pela tela de Builds e pela distribuição automática de pontos."
                : "Ordem definida pelo autor, organizada por evolução e ordem de aquisição."}
            </p>
          </>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-slate-700">
            Nenhuma habilidade informada nesta build.
          </p>
        )}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
            <h2 className="font-black">Conteúdo e origem</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {build.content.map((item) => (
                <span
                  key={item}
                  className="rounded-lg bg-violet-100 px-3 py-1.5 text-sm font-bold text-violet-900 dark:bg-violet-950 dark:text-violet-200"
                >
                  {contentLabel(item)}
                </span>
              ))}
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Origem</dt>
                <dd className="text-right font-bold">
                  {originLabelSafe(build.origin)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Dificuldade</dt>
                <dd className="text-right font-bold">
                  {difficultyLabel(build.difficulty)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Atualizado em</dt>
                <dd className="text-right font-bold">
                  {new Date(build.updatedAt).toLocaleDateString("pt-BR")}
                </dd>
              </div>
            </dl>
          </div>
          <BuildActions buildId={build.id} />
        </aside>
        <BuildComments
          buildId={build.id}
          initialComments={build.comments.map((comment) => ({
            id: comment.id,
            body: comment.body,
            author: {
              name: comment.author.name,
              gameNick: comment.author.gameNick,
            },
            replies: comment.replies.map((reply) => ({
              id: reply.id,
              body: reply.body,
              author: {
                name: reply.author.name,
                gameNick: reply.author.gameNick,
              },
              replies: [],
            })),
          }))}
        />
      </div>
    </div>
  );
}
