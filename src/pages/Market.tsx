import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import FictionalBadge from "../components/FictionalBadge.tsx";
import Sparkline from "../components/Sparkline.tsx";
import { SECTORS, STOCKS, TICKERS, type Sector } from "../data/stocks.ts";
import { useSimulation } from "../hooks/useSimulation.ts";
import { formatLongDate } from "../lib/calendar.ts";
import { formatPeso, formatSignedPct } from "../lib/format.ts";
import { dailyChange, priceOn, priceRange } from "../lib/prices.ts";
import { currentDate } from "../lib/simulate.ts";

type Sort = "all" | "gainers" | "losers";

const SORTS: readonly { value: Sort; label: string }[] = [
  { value: "all", label: "All Stocks" },
  { value: "gainers", label: "Top Gainers" },
  { value: "losers", label: "Top Losers" },
];

export default function Market() {
  const { state } = useSimulation();
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState<Sector | null>(null);
  const [sort, setSort] = useState<Sort>("all");

  const rows = TICKERS.map((ticker) => ({
    stock: STOCKS[ticker],
    price: priceOn(ticker, state.day),
    change: dailyChange(ticker, state.day),
    trend: priceRange(ticker, state.day - 30, state.day).map((point) => point.price),
    owned: state.stockShares[ticker],
  }));

  const needle = query.trim().toLowerCase();
  let visible = rows.filter(
    ({ stock }) =>
      (sector === null || stock.sector === sector) &&
      (needle === "" || stock.ticker.toLowerCase().includes(needle) || stock.name.toLowerCase().includes(needle)),
  );
  if (sort === "gainers") visible = visible.filter((row) => row.change.pct > 0).sort((a, b) => b.change.pct - a.change.pct);
  if (sort === "losers") visible = visible.filter((row) => row.change.pct < 0).sort((a, b) => a.change.pct - b.change.pct);

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-10">
      <div className="glow -right-40 -top-20 size-96" aria-hidden="true" />
      <header className="relative">
        <p className="label-pill">Practice Market</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">The Vestie Market</h1>
        <p className="mt-2 max-w-2xl text-ink-muted">
          Ten made-up Philippine companies with simulated prices. Use the cash from your Sandbox paydays to buy whole
          shares. Prices shown are as of {formatLongDate(currentDate(state))}.
        </p>
        <p className="mt-2 text-sm font-medium">
          Cash available: <span className="tabular-nums text-brand-ink">{formatPeso(state.cash)}</span>
        </p>
      </header>

      <div className="relative mt-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative sm:w-72">
            <label htmlFor="stock-search" className="sr-only">
              Search Stocks
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              id="stock-search"
              type="search"
              placeholder="Search by ticker or name"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="field pl-9"
            />
          </div>
          <div role="radiogroup" aria-label="Sort Stocks" className="inline-flex self-start rounded-full border border-line bg-surface-2 p-0.5">
            {SORTS.map((item) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={sort === item.value}
                onClick={() => setSort(item.value)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  sort === item.value ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by Sector">
          {[null, ...SECTORS].map((item) => (
            <button
              key={item ?? "all"}
              type="button"
              aria-pressed={sector === item}
              onClick={() => setSector(item)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                sector === item ? "border-primary bg-primary text-on-primary" : "border-line text-ink-muted hover:text-ink"
              }`}
            >
              {item ?? "All Sectors"}
            </button>
          ))}
        </div>
      </div>

      <ul className="relative mt-6 grid gap-3">
        {visible.length === 0 && (
          <li className="card p-6 text-center text-sm text-ink-muted">No stocks match these filters today.</li>
        )}
        {visible.map(({ stock, price, change, trend, owned }) => (
          <li key={stock.ticker}>
            <Link
              to={`/market/${stock.ticker}`}
              className="card flex flex-col gap-3 p-4 transition-colors hover:border-brand-500 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: stock.color }} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{stock.ticker}</span>
                    <span className="truncate text-sm text-ink-muted">{stock.name}</span>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    {stock.sector}
                    <FictionalBadge />
                    {owned > 0 && <span className="font-medium text-brand-ink">You own {owned}</span>}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <Sparkline values={trend} label={`${stock.ticker} one-month trend`} />
                <div className="w-28 text-right">
                  <p className="font-semibold tabular-nums">{formatPeso(price)}</p>
                  <p className={`text-xs font-medium tabular-nums ${change.pct >= 0 ? "text-positive" : "text-negative"}`}>
                    {formatSignedPct(change.pct)}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
