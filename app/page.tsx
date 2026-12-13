import Link from "next/link";
import { BuildCard } from "@/components/build-card";
import { prisma } from "@/lib/prisma";
import { contentLabel, type BuildListItem } from "@/lib/build-types";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let builds: Prisma.BuildGetPayload<{
    include: {
      author: { select: { name: true; gameNick: true } };
      class: true;
      _count: { select: { likes: true } };
    };
  }>[] = [];
  try {
    builds = await prisma.build.findMany({
      where: { status: "PUBLISHED", visibility: "PUBLIC" },
      include: {
        author: { select: { name: true, gameNick: true } },
        class: true,
        _count: { select: { likes: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    });
  } catch {
    builds = [];
  }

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

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white sm:px-10 sm:py-16">
        <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet-700/30 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-violet-300">
            Comunidade Ragnarok Origin
          </p>
          <h1 className="text-4xl font-black leading-tight sm:text-5xl">
            Construa. Compartilhe. Evolua.
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">
            Planos de atributos, equipamentos e cartas revisados pela guilda e
            pela comunidade.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/builds" className="button-primary">
              Explorar builds
            </Link>
            <Link
              href="/builds/create"
              className="button border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              Criar minha build
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold text-violet-700 dark:text-violet-300">
              Em destaque
            </p>
            <h2 className="text-2xl font-black">Builds recomendadas</h2>
          </div>
          <Link
            href="/builds"
            className="text-sm font-bold text-violet-700 dark:text-violet-300"
          >
            Ver todas →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((build) => (
            <BuildCard key={build.id} build={build} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Link
          href="/friends"
          className="card flex items-center justify-between p-5 transition hover:border-violet-400"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Rede social
            </p>
            <h2 className="mt-1 text-xl font-black">
              Veja as builds dos amigos
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Solicitações, amizades, curtidas e comentários.
            </p>
          </div>
          <span className="text-3xl" aria-hidden="true">
            ♡
          </span>
        </Link>
        <Link
          href="/guild"
          className="card flex items-center justify-between p-5 transition hover:border-amber-400"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Guilda
            </p>
            <h2 className="mt-1 text-xl font-black">Recomendações oficiais</h2>
            <p className="mt-1 text-sm text-slate-500">
              Builds destacadas por moderadores e líderes.
            </p>
          </div>
          <span className="text-3xl" aria-hidden="true">
            ◆
          </span>
        </Link>
      </section>
    </div>
  );
}
