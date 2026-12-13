import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BuildCard } from "@/components/build-card";
import {
  classInitials,
  classLabel,
  contentLabel,
  originFromQuery,
  originLabel,
  type BuildListItem,
} from "@/lib/build-types";
import type { BuildContent, Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  class?: string;
  content?: string;
  origin?: string;
};

const CONTENT_OPTIONS = [
  { value: "PvE", enum: "PVE" },
  { value: "PvP", enum: "PVP" },
  { value: "MVP", enum: "MVP" },
  { value: "WG", enum: "WG" },
] as const;

export default async function BuildsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const query = (searchParams.q ?? "").trim();
  const classSlug = (searchParams.class ?? "").trim();
  const contentParam = (searchParams.content ?? "").trim();
  const origin = originFromQuery(searchParams.origin);
  const contentOption = CONTENT_OPTIONS.find(
    (option) => option.value === contentParam,
  );

  const where: Prisma.BuildWhereInput = {
    status: "PUBLISHED",
    visibility: "PUBLIC",
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { description: { contains: query, mode: "insensitive" } },
            { specialization: { contains: query, mode: "insensitive" } },
            { jobName: { contains: query, mode: "insensitive" } },
            {
              author: {
                is: { name: { contains: query, mode: "insensitive" } },
              },
            },
            {
              author: {
                is: { gameNick: { contains: query, mode: "insensitive" } },
              },
            },
          ],
        }
      : {}),
    ...(classSlug ? { class: { slug: classSlug } } : {}),
    ...(contentOption
      ? { content: { has: contentOption.enum as BuildContent } }
      : {}),
    ...(origin ? { origin } : {}),
  };

  const [builds, classes] = await Promise.all([
    prisma.build.findMany({
      where,
      include: {
        author: { select: { name: true, gameNick: true } },
        class: true,
        _count: { select: { likes: true } },
      },
      orderBy: [{ origin: "asc" }, { createdAt: "desc" }],
    }),
    prisma.gameClass.findMany({ orderBy: { name: "asc" } }),
  ]);

  const items: BuildListItem[] = builds.map((build) => ({
    id: build.id,
    name: build.name,
    description: build.description,
    class: {
      id: build.class.id,
      name: build.class.name,
      displayName: build.class.displayName,
      slug: build.class.slug,
      specializations: build.class.specializations,
      description: build.class.description,
      mainStats: build.class.mainStats,
      mainAbilities: build.class.mainAbilities,
      difficulty: build.class.difficulty,
      artUrl: build.class.artUrl,
      iconUrl: build.class.iconUrl,
    },
    specialization: build.specialization,
    jobName: build.jobName,
    origin: build.origin,
    levelMarks: build.levelMarks,
    difficulty: build.difficulty,
    baseLevel: build.baseLevel,
    jobLevel: build.jobLevel,
    content: build.content.map((item) => contentLabel(item)),
    patchVersion: build.patchVersion,
    gameServer: build.gameServer,
    author: { name: build.author.name, gameNick: build.author.gameNick },
    likes: build._count.likes,
    createdAt: build.createdAt.toISOString(),
  }));

  const groups = new Map<string, BuildListItem[]>();
  for (const build of items) {
    const key = build.class.id;
    groups.set(key, [...(groups.get(key) ?? []), build]);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-violet-700 dark:text-violet-300">
            Banco de builds
          </p>
          <h1 className="mt-1 text-3xl font-black sm:text-4xl">Builds</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Como jogar cada classe, do começo ao fim de jogo. Filtre por classe,
            modo e origem.
          </p>
        </div>
        <Link href="/builds/create" className="button-primary">
          Criar build
        </Link>
      </div>

      <form
        className="card mt-6 grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_190px_150px_190px_auto]"
        role="search"
        method="get"
        action="/builds"
      >
        <div>
          <label className="label" htmlFor="q">
            Buscar
          </label>
          <input
            className="input"
            id="q"
            name="q"
            defaultValue={query}
            placeholder="Nome, classe ou criador"
          />
        </div>
        <div>
          <label className="label" htmlFor="class">
            Classe
          </label>
          <select
            className="input"
            id="class"
            name="class"
            defaultValue={classSlug}
          >
            <option value="">Todas</option>
            {classes.map((gameClass) => (
              <option key={gameClass.id} value={gameClass.slug}>
                {gameClass.displayName?.trim() || gameClass.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="content">
            Modo
          </label>
          <select
            className="input"
            id="content"
            name="content"
            defaultValue={contentParam}
          >
            <option value="">Todos</option>
            {CONTENT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.value}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="origin">
            Origem
          </label>
          <select
            className="input"
            id="origin"
            name="origin"
            defaultValue={searchParams.origin ?? ""}
          >
            <option value="">Todas</option>
            <option value="game">Do jogo</option>
            <option value="team">Escolha da equipe</option>
            <option value="community">Da comunidade</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button className="button-primary" type="submit">
            Filtrar
          </button>
          <Link className="button-secondary" href="/builds">
            Limpar
          </Link>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
        <p>
          {items.length}{" "}
          {items.length === 1 ? "build encontrada" : "builds encontradas"}
          {origin ? ` · origem: ${originLabel(origin)}` : ""}
        </p>
        {query && <p className="text-xs">Busca: “{query}”</p>}
      </div>

      {items.length > 0 ? (
        <div className="mt-6 space-y-8">
          {[...groups.entries()].map(([classId, group]) => {
            const groupClass = group[0].class;
            return (
              <section key={classId} aria-labelledby={`class-${classId}`}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-sm font-black text-violet-800 dark:bg-violet-950 dark:text-violet-200">
                    {classInitials(classLabel(groupClass))}
                  </span>
                  <div>
                    <h2 id={`class-${classId}`} className="text-xl font-black">
                      {classLabel(groupClass)}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {group.length} {group.length === 1 ? "build" : "builds"}
                    </p>
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {group.map((build) => (
                    <BuildCard key={build.id} build={build} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="card mt-6 py-16 text-center">
          <p className="text-lg font-black">Nenhuma build encontrada</p>
          <p className="mt-1 text-sm text-slate-500">
            Tente remover um filtro ou alterar a busca.
          </p>
          <Link className="button-secondary mt-5 inline-flex" href="/builds">
            Limpar filtros
          </Link>
        </div>
      )}
    </div>
  );
}
