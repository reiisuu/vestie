import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import FictionalBadge from "../components/FictionalBadge.tsx";
import Sparkline from "../components/Sparkline.tsx";
import type { InstrumentId } from "../data/events.ts";
import { FUND_IDS, FUNDS } from "../data/funds.ts";
import { SECTORS, STOCKS, TICKERS, type Sector } from "../data/stocks.ts";
import { useSimulation } from "../hooks/useSimulation.ts";
import { formatLongDate } from "../lib/calendar.ts";
import { formatCount, formatPeso, formatSignedPct, formatUnits } from "../lib/format.ts";
import { instrumentPath } from "../lib/instruments.ts";
import { dailyChange, priceOn, priceRange } from "../lib/prices.ts";
import { currentDate, isReit } from "../lib/simulate.ts";

type Sort = "all" | "gainers" | "losers";
type Kind = "all" | "stock" | "reit" | "fund";

const SORTS: readonly { value: Sort; label: string }[] = [
  { value: "all", label: "All" },
  { value: "gainers", label: "Top Gainers" },
  { value: "losers", label: "Top Losers" },
];

const KINDS: readonly { value: Kind; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "stock", label: "Stocks" },
  { value: "reit", label: "REITs" },
  { value: "fund", label: "Funds" },
];

const STOCK_SECTORS = SECTORS.filter((sector) => sector !== "REIT");

interface Row {
  id: InstrumentId;
  kind: Exclude<Kind, "all">;
  title: string;
  name: string;
  detail: string;
  sector: Sector | null;
  color: string;
  owned: string | null;
}

export default function Market() {
  const { state } = useSimulation();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [sector, setSector] = useState<Sector | null>(null);
  const [sort, setSort] = useState<Sort>("all");

  const catalog: Row[] = [
    ...TICKERS.map((ticker): Row => {
      const stock = STOCKS[ticker];
      const shares = state.stockShares[ticker];
      return {
        id: ticker,
        kind: isReit(ticker) ? "reit" : "stock",
        title: ticker,
        name: stock.name,
        detail: isReit(ticker) ? `REIT · ${stock.subsector}` : stock.sector,
        sector: stock.sector,
        color: stock.color,
        owned: shares > 0 ? `You own ${formatCount(shares)}` : null,
      };
    }),
    ...FUND_IDS.map((id): Row => {
      const fund = FUNDS[id];
      const units = state.fundUnits[id];
      return {
        id,
        kind: "fund",
        title: fund.name,
        name: fund.analogy,
        detail: `Fund · ${fund.category}`,
        sector: null,
        color: `var(--chart-${id})`,
        owned: units > 0 ? `You hold ${formatUnits(units)} units` : null,
      };
    }),
  ];

  const rows = catalog.map((row) => ({
    ...row,
    price: priceOn(row.id, state.day),
    change: dailyChange(row.id, state.day),
    trend: priceRange(row.id, state.day - 30, state.day).map((point) => point.price),
  }));

  const needle = query.trim().toLowerCase();
  let visible = rows.filter(
    (row) =>
      (kind === "all" || row.kind === kind) &&
      (sector === null || row.sector === sector) &&
      (needle === "" || row.id.toLowerCase().includes(needle) || row.title.toLowerCase().includes(needle) || row.name.toLowerCase().includes(needle)),
  );
  if (sort === "gainers") visible = visible.filter((row) => row.change.pct > 0).sort((a, b) => b.change.pct - a.change.pct);
  if (sort === "losers") visible = visible.filter((row) => row.change.pct < 0).sort((a, b) => a.change.pct - b.change.pct);

  const showSectors = kind === "all" || kind === "stock";

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-10">
      <div className="glow -right-40 -top-20 size-96" aria-hidden="true" />
      <header className="relative">
        <p className="label-pill">Practice Market</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">The Enbi Market</h1>
        <p className="mt-2 max-w-2xl text-ink-muted">
          Made-up Philippine stocks and REITs plus three funds, all with simulated prices. Spend Brokerage Buying Power
          on whole shares or any peso amount of a fund. Transfer cash from your Bank Account in the Live Sandbox first.
          Prices shown are as of {formatLongDate(currentDate(state))}.
        </p>
        <p className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium">
          Buying Power:
          <span className="min-w-24 text-right tabular-nums text-brand-ink">{formatPeso(state.investingCash)}</span>
          <Link to="/simulate" className="text-xs text-ink-muted underline underline-offset-2 hover:text-ink">
            Transfer from Bank
          </Link>
        </p>
      </header>

      <div className="relative mt-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative lg:w-72">
            <label htmlFor="stock-search" className="sr-only">
              Search the Market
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
          <div className="flex flex-wrap gap-2">
            <div role="radiogroup" aria-label="Asset Type" className="inline-flex rounded-full border border-line bg-surface-2 p-0.5">
              {KINDS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={kind === item.value}
                  onClick={() => {
                    setKind(item.value);
                    if (item.value !== "all" && item.value !== "stock") setSector(null);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    kind === item.value ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div role="radiogroup" aria-label="Sort" className="inline-flex rounded-full border border-line bg-surface-2 p-0.5">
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
        </div>
        {showSectors && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by Sector">
            {[null, ...STOCK_SECTORS].map((item) => (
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
        )}
      </div>

      <ul className="relative mt-6 grid gap-3">
        {visible.length === 0 && (
          <li className="card p-6 text-center text-sm text-ink-muted">Nothing matches these filters today.</li>
        )}
        {visible.map((row) => (
          <li key={row.id}>
            <Link
              to={instrumentPath(row.id)}
              className="card flex flex-col gap-3 p-4 transition-colors hover:border-brand-500 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{row.title}</span>
                    <span className="truncate text-sm text-ink-muted">{row.name}</span>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    {row.detail}
                    {row.kind !== "fund" && <FictionalBadge />}
                    {row.owned && <span className="font-medium text-brand-ink">{row.owned}</span>}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <Sparkline values={row.trend} label={`${row.title} one-month trend`} />
                <div className="w-28 text-right">
                  <p className="font-semibold tabular-nums">{formatPeso(row.price)}</p>
                  <p className={`text-xs font-medium tabular-nums ${row.change.pct >= 0 ? "text-positive" : "text-negative"}`}>
                    {formatSignedPct(row.change.pct)}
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
