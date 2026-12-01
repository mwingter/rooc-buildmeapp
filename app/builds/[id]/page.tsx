import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { BuildActions } from "@/components/build-actions";
import { BuildComments } from "@/components/build-comments";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function BuildDetailPage({ params }: { params: { id: string } }) {
  let build: Prisma.BuildGetPayload<{ include: { author: true; class: true; skillSelections: { include: { skill: { include: { evolution: true } } } }; comments: { include: { author: true; replies: { include: { author: true } } } } } }> | null = null;
  try {
    build = await prisma.build.findUnique({
      where: { id: params.id },
      include: {
        author: true,
        class: true,
        skillSelections: { include: { skill: { include: { evolution: true } } } },
        comments: { include: { author: true, replies: { include: { author: true } } }, orderBy: { createdAt: "desc" } },
      },
    });
  } catch {}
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
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
        if (!user || !["MODERATOR", "ADMIN"].includes(user.role)) notFound();
      } else {
        notFound();
      }
    }
  }
  const attributes = build.attributes as unknown as Record<string, number>;
  const legacySkills = build.skills as unknown as { name: string; level: number }[];
  const skills = build.skillSelections.length
    ? build.skillSelections.map(({ skill, level }) => ({ id: skill.id, name: skill.name, level, evolution: skill.evolution.name, verificationStatus: skill.verificationStatus }))
    : legacySkills.map((skill) => ({ ...skill, id: skill.name, evolution: "", verificationStatus: "PENDING" }));
  const equipment = build.equipment as unknown as { slot: string; name: string }[];
  const cards = build.cards as unknown as { slot: string; name: string }[];
  const content = build.content.map((item) => item === "PVE" ? "PvE" : item === "PVP" ? "PvP" : item);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <article className="card p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase text-violet-700 dark:text-violet-300">{build.class.name} · {build.specialization}</p>
            <h1 className="mt-1 text-3xl font-black">{build.name}</h1>
            <p className="mt-2 text-sm text-slate-500">por {build.author.gameNick ?? build.author.name ?? "Jogador"} · Nv. {build.baseLevel} · Job {build.jobLevel} · {build.gameServer === "AMERICAS" ? "Américas" : "Ásia"} · Patch {build.patchVersion}</p>
          </div>
          {build.official && <span className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-black text-amber-800 dark:bg-amber-950 dark:text-amber-300">◆ Build oficial da guilda</span>}
        </div>
        {build.validationStatus !== "VALIDATED" && <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">Build não validada: dados oficiais do servidor, requisitos ou efeitos podem estar incompletos.</p>}
        <p className="mt-6 text-slate-700 dark:text-slate-300">{build.description}</p>

        <section className="mt-8">
          <h2 className="text-xl font-black">Atributos</h2>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {Object.entries(attributes).map(([name, value]) => (
              <div key={name} className="rounded-xl bg-slate-100 p-3 text-center dark:bg-slate-800"><p className="text-xs font-bold text-slate-500">{name}</p><p className="text-xl font-black">{value}</p></div>
            ))}
          </div>
        </section>

        <section className="mt-8 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-black">Skills</h2>
            <ul className="mt-3 space-y-2">{skills.map((skill) => <li key={skill.id} className="flex justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800"><span>{skill.evolution && <span className="mr-2 block text-[10px] font-bold uppercase text-slate-500">{skill.evolution}</span>}{skill.name}</span><strong className="shrink-0">Nv. {skill.level}</strong></li>)}</ul>
          </div>
          <div>
            <h2 className="text-xl font-black">Equipamentos</h2>
            <ul className="mt-3 space-y-2">{equipment.map((item) => <li key={item.slot} className="flex justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800"><span className="text-slate-500">{item.slot}</span><strong>{item.name}</strong></li>)}</ul>
          </div>
        </section>
        <section className="mt-8">
          <h2 className="text-xl font-black">Cartas</h2>
          <div className="mt-3 flex flex-wrap gap-3">{cards.map((card) => <div key={card.name} className="rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800"><span className="text-slate-500">{card.slot}</span><strong className="ml-2">{card.name}</strong></div>)}</div>
        </section>
      </article>

      <aside className="space-y-4">
        <div className="card p-5">
          <p className="text-sm font-bold text-slate-500">Conteúdo recomendado</p>
          <div className="mt-3 flex flex-wrap gap-2">{content.map((item) => <span key={item} className="rounded-lg bg-violet-100 px-3 py-1.5 text-sm font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-300">{item}</span>)}</div>
        </div>
        <BuildActions buildId={build.id} />
        <BuildComments
          buildId={build.id}
          initialComments={build.comments.map((comment) => ({
            id: comment.id,
            body: comment.body,
            author: { name: comment.author.name, gameNick: comment.author.gameNick },
            replies: comment.replies.map((reply) => ({
              id: reply.id,
              body: reply.body,
              author: { name: reply.author.name, gameNick: reply.author.gameNick },
              replies: [],
            })),
          }))}
        />
      </aside>
    </div>
  );
}
