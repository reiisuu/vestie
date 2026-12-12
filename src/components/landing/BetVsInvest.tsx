import { useId, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { betVsInvest, HOUSE_EDGE, INVEST_RETURN } from "../../lib/betting.ts";
import { tooltipStyle } from "../../lib/chart.ts";
import { formatCompactPeso, formatPeso } from "../../lib/format.ts";

const NAMES: Record<string, string> = { betting: "Betting", investing: "Investing", deposited: "Money Put In" };

export default function BetVsInvest() {
  const id = useId();
  const [weekly, setWeekly] = useState(100);
  const [years, setYears] = useState(10);

  const points = betVsInvest(weekly * 100, years);
  const last = points.at(-1) ?? { deposited: 0, betting: 0, investing: 0 };
  const gap = last.investing - last.betting;

  return (
    <div className="card relative overflow-hidden p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="space-y-5">
            <div>
              <label htmlFor={`${id}-weekly`} className="flex justify-between text-sm font-medium">
                <span>Weekly Amount</span>
                <span className="tabular-nums text-brand-ink">{formatPeso(weekly * 100)}</span>
              </label>
              <input
                id={`${id}-weekly`}
                type="range"
                min={50}
                max={2000}
                step={50}
                value={weekly}
                onChange={(event) => setWeekly(Number(event.target.value))}
                className="mt-2 w-full accent-brand-600"
              />
            </div>
            <div>
              <label htmlFor={`${id}-years`} className="flex justify-between text-sm font-medium">
                <span>Years</span>
                <span className="tabular-nums text-brand-ink">{years}</span>
              </label>
              <input
                id={`${id}-years`}
                type="range"
                min={1}
                max={30}
                value={years}
                onChange={(event) => setYears(Number(event.target.value))}
                className="mt-2 w-full accent-brand-600"
              />
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3" aria-live="polite">
            <div className="rounded-2xl bg-surface-2 p-4">
              <dt className="text-xs text-ink-muted">If You Bet It</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums text-negative">{formatPeso(last.betting)}</dd>
            </div>
            <div className="rounded-2xl bg-surface-2 p-4">
              <dt className="text-xs text-ink-muted">If You Invest It</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums text-positive">{formatPeso(last.investing)}</dd>
            </div>
            <div className="col-span-2 rounded-2xl border border-line bg-surface p-4">
              <dt className="text-sm font-semibold tracking-tight text-ink">
                The Peso Gap After {years} {years === 1 ? "Year" : "Years"}
              </dt>
              <dd className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums">{formatPeso(gap)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-ink-muted">
            Betting assumes a {HOUSE_EDGE * 100}% house edge, so each stake returns {100 - HOUSE_EDGE * 100}% on average.
            Investing assumes an illustrative {INVEST_RETURN * 100}% a year, compounded weekly. Real returns vary and can
            be negative.
          </p>
        </div>

        <div
          className="h-80 lg:col-span-3 lg:h-auto lg:min-h-80"
          role="img"
          aria-label={`Over ${years} years, betting ${formatPeso(weekly * 100)} a week leaves about ${formatPeso(
            last.betting,
          )}, while investing it grows to about ${formatPeso(last.investing)}.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
                stroke="var(--chart-grid)"
                tickFormatter={(year: number) => `Y${year}`}
              />
              <YAxis
                width={64}
                tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
                stroke="var(--chart-grid)"
                tickFormatter={(value: number) => formatCompactPeso(value)}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(year) => `Year ${String(year)}`}
                formatter={(value, name) => [formatPeso(Number(value)), NAMES[String(name)] ?? String(name)]}
              />
              <Line type="monotone" dataKey="investing" stroke="var(--chart-investing)" strokeWidth={3} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="deposited" stroke="var(--chart-deposited)" strokeDasharray="4 4" dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="betting" stroke="var(--chart-betting)" strokeWidth={3} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-4 text-xs text-ink-muted" aria-hidden="true">
        <li className="flex items-center gap-1.5">
          <span className="h-1 w-5 rounded-full" style={{ backgroundColor: "var(--chart-investing)" }} /> Investing
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-1 w-5 rounded-full" style={{ backgroundColor: "var(--chart-deposited)" }} /> Money Put In
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-1 w-5 rounded-full" style={{ backgroundColor: "var(--chart-betting)" }} /> Betting
        </li>
      </ul>
    </div>
  );
}
