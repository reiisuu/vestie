import { Newspaper, TrendingDown, TrendingUp } from "lucide-react";
import { ASSETS, type AssetId } from "../data/assets.ts";
import type { NewsEvent } from "../data/events.ts";

interface Props {
  event: NewsEvent;
  month: number;
  latest: boolean;
}

export default function NewsEventCard({ event, month, latest }: Props) {
  const effects = Object.entries(event.effects) as [AssetId, number][];

  return (
    <article
      className={`rounded-2xl border p-4 ${
        latest ? "border-accent-300 bg-accent-50 shadow-sm" : "border-slate-200 bg-white"
      }`}
    >
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <Newspaper className="size-4" aria-hidden="true" />
        Month {month} · Simulated headline
      </p>
      <h3 className="mt-1 font-semibold">{event.headline}</h3>
      {latest && <p className="mt-1 text-sm text-slate-700">{event.body}</p>}
      {effects.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2 text-xs">
          {effects.map(([id, effect]) => {
            const Icon = effect >= 0 ? TrendingUp : TrendingDown;
            return (
              <li
                key={id}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                  effect >= 0 ? "bg-brand-100 text-brand-800" : "bg-rose-100 text-rose-800"
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {ASSETS[id].name} {effect >= 0 ? "+" : "−"}
                {Math.abs(effect * 100).toFixed(1)}%
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
