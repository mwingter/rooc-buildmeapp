import Link from "next/link";
import {
  classInitials,
  classLabel,
  contentLabel,
  formatLevels,
  maxLevel,
  originHint,
  originLabel,
  type BuildListItem,
} from "@/lib/build-types";

export function BuildCard({ build }: { build: BuildListItem }) {
  const label = classLabel(build.class);
  const levels =
    build.levelMarks.length > 0
      ? build.levelMarks
      : [build.jobLevel, build.baseLevel];
  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-violet-700 via-indigo-700 to-slate-900 p-4 text-white">
        <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex h-full items-center justify-center">
          <span
            className="text-5xl font-black tracking-tight"
            aria-hidden="true"
          >
            {classInitials(label)}
          </span>
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-900">
          {originLabel(build.origin)}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/70 px-3 py-1 text-xs font-black">
          NÍVEL {maxLevel(build.levelMarks, build.jobLevel)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-100 text-[10px] font-black text-violet-800 dark:bg-violet-950 dark:text-violet-200">
            {classInitials(label)}
          </span>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {label}
          </span>
        </div>
        <h3 className="mt-2 text-xl font-black leading-tight">
          <Link
            href={`/builds/${build.id}`}
            className="group-hover:text-violet-700 dark:group-hover:text-violet-300"
          >
            {build.name}
          </Link>
        </h3>
        <p className="mt-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
          {build.jobName
            ? `${build.jobName} · ${build.specialization}`
            : build.specialization}
        </p>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
          {build.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {build.content.map((item) => (
            <span
              key={item}
              className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {contentLabel(item)}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
          <span className="truncate">
            {build.origin === "GAME"
              ? "Build do jogo"
              : `por ${build.author.gameNick ?? build.author.name ?? "Jogador"}`}
          </span>
          <span className="shrink-0">{formatLevels(levels)}</span>
        </div>
        <p className="mt-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
          {originHint(build.origin)}
        </p>
      </div>
    </article>
  );
}
