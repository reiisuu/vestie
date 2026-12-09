import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ASSET_IDS, ASSETS } from "../data/assets.ts";
import { formatPeso } from "../lib/format.ts";
import type { HistoryPoint } from "../lib/simulate.ts";

interface Props {
  history: HistoryPoint[];
}

export default function PortfolioChart({ history }: Props) {
  const data = history.map((point) => ({
    month: `M${point.month}`,
    deposited: point.deposited,
    ...point.balances,
  }));

  return (
    <section aria-labelledby="chart-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 id="chart-heading" className="text-lg font-semibold">
        Portfolio value
      </h2>
      {history.length === 0 ? (
        <p className="mt-4 flex h-64 items-center justify-center rounded-xl bg-slate-50 text-center text-sm text-slate-500">
          Your chart starts after your first payday.
        </p>
      ) : (
        <div className="mt-4 h-64" role="img" aria-label={`Stacked chart of portfolio value over ${history.length} months`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis
                width={72}
                tick={{ fontSize: 12 }}
                stroke="#94a3b8"
                tickFormatter={(value: number) => `₱${Math.round(value / 100).toLocaleString("en-PH")}`}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatPeso(Number(value)),
                  ASSETS[name as keyof typeof ASSETS]?.name ?? String(name),
                ]}
              />
              {ASSET_IDS.map((id) => (
                <Area
                  key={id}
                  type="monotone"
                  dataKey={id}
                  stackId="portfolio"
                  stroke={ASSETS[id].color}
                  fill={ASSETS[id].color}
                  fillOpacity={0.35}
                  isAnimationActive={false}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
