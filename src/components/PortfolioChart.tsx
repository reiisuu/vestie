import { useState } from "react";
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dateForDay, formatShortDate } from "../lib/calendar.ts";
import { thin, tooltipStyle } from "../lib/chart.ts";
import { formatCompactPeso, formatPeso } from "../lib/format.ts";
import { valueSeries, type SimState, type ValuePoint } from "../lib/simulate.ts";
import RangeTabs, { type Range } from "./RangeTabs.tsx";

type SeriesKey = Exclude<keyof ValuePoint, "day">;

const SERIES: readonly { key: SeriesKey; label: string; color: string }[] = [
  { key: "cash", label: "Cash", color: "var(--chart-cash)" },
  { key: "safe-saver", label: "Safe Saver", color: "var(--chart-safe-saver)" },
  { key: "dividend-builder", label: "Dividend Builder", color: "var(--chart-dividend-builder)" },
  { key: "growth-index", label: "Growth Index", color: "var(--chart-growth-index)" },
  { key: "stocks", label: "Stocks", color: "var(--chart-stocks)" },
  { key: "deposited", label: "Deposited", color: "var(--chart-deposited)" },
];

const RANGES: readonly Range[] = [
  { label: "1M", days: 30 },
  { label: "3M", days: 91 },
  { label: "1Y", days: 365 },
  { label: "All", days: null },
];

export default function PortfolioChart({ state }: { state: SimState }) {
  const [view, setView] = useState<"combined" | "separate">("combined");
  const [range, setRange] = useState<Range>(RANGES[3] as Range);
  const [hidden, setHidden] = useState<Set<SeriesKey>>(() => new Set());

  const from = range.days === null ? 0 : Math.max(0, state.day - range.days);
  const data = thin(valueSeries(state, from, state.day));
  const hasMoney = state.ledger.length > 0;

  function toggle(key: SeriesKey) {
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const nameOf = (key: string) => SERIES.find((series) => series.key === key)?.label ?? (key === "total" ? "Net Worth" : key);

  return (
    <section aria-labelledby="chart-heading" className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="chart-heading" className="text-lg font-semibold">
          Portfolio Value
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label="Chart View" className="inline-flex rounded-full border border-line bg-surface-2 p-0.5">
            {(["combined", "separate"] as const).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={view === option}
                onClick={() => setView(option)}
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  view === option ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <RangeTabs ranges={RANGES} value={range} onChange={setRange} label="Portfolio Chart Range" />
        </div>
      </div>

      {view === "separate" && (
        <fieldset className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          <legend className="sr-only">Lines to Show</legend>
          {SERIES.map((series) => (
            <label key={series.key} className="flex cursor-pointer items-center gap-1.5 text-xs font-medium">
              <input
                type="checkbox"
                checked={!hidden.has(series.key)}
                onChange={() => toggle(series.key)}
                className="accent-brand-600"
              />
              <span className="size-2.5 rounded-full" style={{ backgroundColor: series.color }} aria-hidden="true" />
              {series.label}
            </label>
          ))}
        </fieldset>
      )}

      {!hasMoney ? (
        <p className="mt-4 flex h-64 items-center justify-center rounded-2xl bg-surface-2 text-center text-sm text-ink-muted">
          Your chart starts after your first payday.
        </p>
      ) : (
        <div
          className="mt-4 h-72"
          role="img"
          aria-label={`${view === "combined" ? "Net worth" : "Portfolio parts"} from ${formatShortDate(
            dateForDay(from),
          )} to ${formatShortDate(dateForDay(state.day))}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
                stroke="var(--chart-grid)"
                tickFormatter={(day: number) => formatShortDate(dateForDay(day))}
                minTickGap={24}
              />
              <YAxis
                width={64}
                tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
                stroke="var(--chart-grid)"
                tickFormatter={(value: number) => formatCompactPeso(value)}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(day) => formatShortDate(dateForDay(Number(day)))}
                formatter={(value, name) => [formatPeso(Number(value)), nameOf(String(name))]}
              />
              {view === "combined" ? (
                <>
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="var(--chart-total)"
                    fill="var(--chart-total)"
                    fillOpacity={0.18}
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="deposited"
                    stroke="var(--chart-deposited)"
                    strokeDasharray="4 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                </>
              ) : (
                SERIES.filter((series) => !hidden.has(series.key)).map((series) => (
                  <Line
                    key={series.key}
                    type={series.key === "deposited" ? "stepAfter" : "monotone"}
                    dataKey={series.key}
                    stroke={series.color}
                    strokeWidth={2}
                    strokeDasharray={series.key === "deposited" ? "4 4" : undefined}
                    dot={false}
                    isAnimationActive={false}
                  />
                ))
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
      {view === "combined" && hasMoney && (
        <p className="mt-2 text-xs text-ink-muted">The solid area is your net worth. The dashed line is what you deposited.</p>
      )}
    </section>
  );
}
