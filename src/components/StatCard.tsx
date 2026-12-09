import { ExternalLink } from "lucide-react";
import type { Stat } from "../data/stats.ts";

const TONE: Record<Stat["side"], string> = {
  betting: "border-rose-200 bg-rose-50/60",
  investing: "border-brand-200 bg-brand-50/60",
  literacy: "border-accent-200 bg-accent-50/60",
};

export default function StatCard({ stat }: { stat: Stat }) {
  return (
    <article className={`flex h-full flex-col rounded-2xl border p-5 ${TONE[stat.side]}`}>
      <p className="text-3xl font-extrabold tracking-tight tabular-nums">{stat.value}</p>
      <p className="mt-1 font-medium text-slate-800">{stat.label}</p>
      {stat.note && <p className="mt-2 text-sm text-slate-600">{stat.note}</p>}
      <p className="mt-auto pt-4 text-xs text-slate-600">
        <a
          href={stat.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-brand-700"
        >
          {stat.source}: {stat.sourceTitle}
          <ExternalLink className="size-3" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <span className="block">As of {stat.asOf}</span>
      </p>
    </article>
  );
}
