import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Newspaper } from "lucide-react";
import FictionalBadge from "../components/FictionalBadge.tsx";
import PriceChart from "../components/PriceChart.tsx";
import TradePanel from "../components/TradePanel.tsx";
import { eventsBetween, eventTags } from "../data/events.ts";
import { isTicker, STOCKS } from "../data/stocks.ts";
import { useSimulation } from "../hooks/useSimulation.ts";
import { dateForDay, formatLongDate } from "../lib/calendar.ts";
import { formatCompactCount, formatCompactPeso, formatCount, formatPeso, formatSignedPct, formatSignedPeso } from "../lib/format.ts";
import { HISTORY_DAYS, dailyChange, dayStats, lastTradingDay, priceRange } from "../lib/prices.ts";
import NotFound from "./NotFound.tsx";

export default function StockDetail() {
  const { ticker = "" } = useParams();
  const [searchParams] = useSearchParams();
  const sim = useSimulation();
  const { state } = sim;
  const symbol = ticker.toUpperCase();
  if (!isTicker(symbol)) return <NotFound />;

  const stock = STOCKS[symbol];
  const tradingDay = lastTradingDay(state.day);
  const stats = dayStats(symbol, tradingDay);
  const change = dailyChange(symbol, state.day);
  const yearCloses = priceRange(symbol, state.day - 365, state.day).map((point) => point.price);
  const yearLow = Math.min(...yearCloses);
  const yearHigh = Math.max(...yearCloses);
  const price = stats.close;
  const news = eventsBetween(-HISTORY_DAYS, state.day).filter(({ event }) => eventTags(event).tickers.includes(symbol));
  const side = searchParams.get("side") === "sell" ? "sell" : "buy";

  const keyStats = [
    { label: "Open", value: formatPeso(stats.open) },
    { label: "High", value: formatPeso(stats.high) },
    { label: "Low", value: formatPeso(stats.low) },
    { label: "52-Week Range", value: `${formatPeso(yearLow)} to ${formatPeso(yearHigh)}` },
    { label: "Market Cap", value: formatCompactPeso(price * stock.sharesOutstanding) },
    { label: "P/E Ratio", value: (price / stock.eps).toFixed(1) },
    { label: "Dividend Yield", value: `${(stock.dividendYield * 100).toFixed(1)}%` },
    { label: "Volume", value: formatCompactCount(stats.volume) },
  ];

  const about = [
    { label: "Sector", value: `${stock.sector} · ${stock.subsector}` },
    { label: "Founded", value: String(stock.founded) },
    { label: "Headquarters", value: stock.headquarters },
    { label: "Shares Outstanding", value: formatCount(stock.sharesOutstanding) },
  ];

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-10">
      <div className="glow -left-40 -top-20 size-96" aria-hidden="true" />
      <Link to="/market" className="btn-ghost relative -ml-3">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Market
      </Link>

      <header className="relative mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full px-2.5 py-0.5 text-sm font-bold" style={{ boxShadow: `inset 0 0 0 2px ${stock.color}` }}>
              {stock.ticker}
            </span>
            <FictionalBadge />
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{stock.name}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {stock.sector} · Close on {formatLongDate(dateForDay(tradingDay))}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-4xl font-bold tabular-nums">{formatPeso(price)}</p>
          <p className={`text-sm font-semibold tabular-nums ${change.pct >= 0 ? "text-positive" : "text-negative"}`}>
            {formatSignedPeso(change.amount)} ({formatSignedPct(change.pct)})
          </p>
        </div>
      </header>

      <div className="relative mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <PriceChart id={symbol} day={state.day} label={stock.ticker} />

          <section aria-labelledby="stats-heading" className="card p-5">
            <h2 id="stats-heading" className="text-lg font-semibold">
              Key Statistics
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
              {keyStats.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-ink-muted">{item.label}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="about-heading" className="card p-5">
            <h2 id="about-heading" className="text-lg font-semibold">
              About {stock.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{stock.description}</p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {about.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-ink-muted">{item.label}</dt>
                  <dd className="mt-0.5 font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="timeline-heading" className="card p-5">
            <h2 id="timeline-heading" className="flex items-center gap-2 text-lg font-semibold">
              <Newspaper className="size-5 text-brand-ink" aria-hidden="true" />
              News Timeline
            </h2>
            <p className="mt-1 text-xs text-ink-muted">Simulated headlines, not real news.</p>
            {news.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">There is no news about {stock.ticker} yet.</p>
            ) : (
              <ol className="mt-4 space-y-4 border-l border-line pl-5">
                {news.map(({ event, dayIndex }) => {
                  const effect = event.effects[symbol] ?? 0;
                  return (
                    <li key={`${event.id}-${dayIndex}`} className="relative">
                      <span
                        className={`absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full ${effect >= 0 ? "bg-positive" : "bg-negative"}`}
                        aria-hidden="true"
                      />
                      <p className="text-xs text-ink-muted">
                        <time dateTime={dateForDay(dayIndex)}>{formatLongDate(dateForDay(dayIndex))}</time>
                        {dayIndex < 0 && " · Before your run"}
                      </p>
                      <p className="mt-0.5 font-semibold">{event.headline}</p>
                      <p className="mt-0.5 text-sm text-ink-muted">{event.body}</p>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <TradePanel
            key={`${symbol}-${side}`}
            state={state}
            ticker={symbol}
            initialSide={side}
            onBuy={(shares) => sim.buy(symbol, shares)}
            onSell={(shares) => sim.sell(symbol, shares)}
          />
          <p className="mt-3 text-xs text-ink-muted">
            Trades use your Sandbox cash at the simulated close price. Move the calendar forward in the{" "}
            <Link to="/simulate" className="font-medium text-brand-ink underline underline-offset-2">
              Sandbox
            </Link>{" "}
            to see prices change.
          </p>
        </div>
      </div>
    </div>
  );
}
