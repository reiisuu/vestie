import { Link } from "react-router-dom";
import { Newspaper } from "lucide-react";
import { eventsBetween, eventTags } from "../data/events.ts";
import { FUNDS } from "../data/funds.ts";
import { dateForDay, formatShortDate } from "../lib/calendar.ts";
import { instrumentPath } from "../lib/instruments.ts";

interface Props {
  day: number;
  /** How many days back to look for headlines. */
  windowDays?: number;
  limit?: number;
}

export default function NewsStrip({ day, windowDays = 120, limit = 6 }: Props) {
  const news = eventsBetween(Math.max(-90, day - windowDays), day).slice(0, limit);

  return (
    <section aria-labelledby="news-heading" className="card p-4">
      <div className="flex items-center gap-2">
        <Newspaper className="size-4 text-brand-ink" aria-hidden="true" />
        <h2 id="news-heading" className="text-sm font-semibold">
          Market News
        </h2>
        <span className="text-xs text-ink-muted">Simulated headlines, not real news.</span>
      </div>
      {news.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">It has been a quiet stretch with no big headlines.</p>
      ) : (
        <ul className="mt-3 flex snap-x gap-3 overflow-x-auto pb-2">
          {news.map(({ event, dayIndex }, index) => {
            const tags = eventTags(event);
            const isToday = dayIndex === day;
            return (
              <li
                key={`${event.id}-${dayIndex}`}
                className={`w-72 shrink-0 snap-start rounded-2xl border p-3 ${
                  isToday ? "border-accent-500 bg-accent-soft" : "border-line bg-surface-2"
                }`}
              >
                <p className="text-xs font-medium text-ink-muted">
                  {isToday ? "Today" : formatShortDate(dateForDay(dayIndex))}
                  {index === 0 && !isToday && " · Latest"}
                </p>
                <p className="mt-1 text-sm font-semibold leading-snug">{event.headline}</p>
                <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{event.body}</p>
                {(tags.tickers.length > 0 || tags.funds.length > 0) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tags.tickers.map((ticker) => (
                      <Link
                        key={ticker}
                        to={instrumentPath(ticker)}
                        className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs font-semibold text-brand-ink hover:border-brand-500"
                      >
                        {ticker}
                      </Link>
                    ))}
                    {tags.funds.map((id) => (
                      <Link
                        key={id}
                        to={instrumentPath(id)}
                        className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs font-medium text-ink-muted hover:border-brand-500 hover:text-ink"
                      >
                        {FUNDS[id].name}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
