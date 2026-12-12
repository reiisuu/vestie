import { Link } from "react-router-dom";
import { Newspaper } from "lucide-react";
import { eventsBetween, eventTags, type MarketEvent } from "../data/events.ts";
import { dateForDay, formatShortDate } from "../lib/calendar.ts";
import { instrumentPath } from "../lib/instruments.ts";

interface Props {
  day: number;
  /** How many days back to look for headlines. */
  windowDays?: number;
  limit?: number;
}

function impactBadge(event: MarketEvent): { label: string; className: string } {
  const shocks = Object.values(event.effects);
  if (shocks.length === 0) return { label: "Macro", className: "bg-surface-2 text-ink-muted" };
  const sum = shocks.reduce((total, value) => total + (value ?? 0), 0);
  if (sum > 0.01) return { label: "Bullish", className: "bg-brand-soft text-brand-ink" };
  if (sum < -0.01) return { label: "Bearish", className: "bg-rose-500/15 text-negative" };
  return { label: "Mixed", className: "bg-accent-soft text-accent-ink" };
}

function TickerItem({
  event,
  dayIndex,
  day,
  latest,
}: {
  event: MarketEvent;
  dayIndex: number;
  day: number;
  latest: boolean;
}) {
  const tags = eventTags(event);
  const impact = impactBadge(event);
  const tag = tags.tickers[0] ?? tags.sectors[0] ?? null;

  return (
    <li className="inline-flex shrink-0 items-center gap-2 px-4 text-sm">
      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${impact.className}`}>{impact.label}</span>
      <time className="text-xs font-medium tabular-nums text-ink-muted" dateTime={dateForDay(dayIndex)}>
        {dayIndex === day ? "Today" : formatShortDate(dateForDay(dayIndex))}
        {latest && dayIndex !== day ? " · Latest" : ""}
      </time>
      <span className="font-semibold text-ink">{event.headline}</span>
      {tag &&
        (tags.tickers[0] ? (
          <Link
            to={instrumentPath(tags.tickers[0])}
            className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs font-semibold text-brand-ink hover:border-brand-500"
          >
            {tags.tickers[0]}
          </Link>
        ) : (
          <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs font-medium text-ink-muted">{tag}</span>
        ))}
      <span className="text-ink-muted" aria-hidden="true">
        ·
      </span>
    </li>
  );
}

export default function NewsStrip({ day, windowDays = 120, limit = 8 }: Props) {
  const news = eventsBetween(Math.max(-90, day - windowDays), day).slice(0, limit);

  if (news.length === 0) {
    return (
      <div className="flex h-10 items-center gap-2 border-b border-line bg-surface/80 px-4 text-sm text-ink-muted backdrop-blur">
        <Newspaper className="size-4 text-brand-ink" aria-hidden="true" />
        No market headlines yet.
      </div>
    );
  }

  const track = (
    <ul className="flex min-w-max items-center">
      {news.map(({ event, dayIndex }, index) => (
        <TickerItem key={`${event.id}-${dayIndex}`} event={event} dayIndex={dayIndex} day={day} latest={index === 0} />
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Market news ticker"
      className="ticker-track relative z-30 h-10 overflow-hidden border-b border-line bg-surface/90 backdrop-blur"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center gap-1.5 bg-gradient-to-r from-surface via-surface to-transparent pl-3 pr-8">
        <Newspaper className="size-3.5 text-brand-ink" aria-hidden="true" />
        <span className="text-xs font-bold tracking-wide text-brand-ink">NEWS</span>
      </div>
      <div className="flex h-full items-center pl-20">
        <div className="animate-ticker flex w-max items-center" tabIndex={0}>
          {track}
          <ul className="flex min-w-max items-center" aria-hidden="true">
            {news.map(({ event, dayIndex }, index) => (
              <TickerItem
                key={`dup-${event.id}-${dayIndex}`}
                event={event}
                dayIndex={dayIndex}
                day={day}
                latest={index === 0}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
