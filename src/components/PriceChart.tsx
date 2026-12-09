import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { InstrumentId } from "../data/events.ts";
import { dateForDay, formatLongDate, formatShortDate } from "../lib/calendar.ts";
import { thin, tooltipStyle } from "../lib/chart.ts";
import { formatPeso } from "../lib/format.ts";
import { HISTORY_DAYS, priceRange } from "../lib/prices.ts";
import RangeTabs, { type Range } from "./RangeTabs.tsx";

const RANGES: readonly Range[] = [
  { label: "1W", days: 7 },
  { label: "1M", days: 30 },
  { label: "6M", days: 182 },
  { label: "1Y", days: 365 },
  { label: "All", days: null },
];

interface Props {
  id: InstrumentId;
  day: number;
  label: string;
}

export default function PriceChart({ id, day, label }: Props) {
  const [range, setRange] = useState<Range>(RANGES[1] as Range);
  const from = range.days === null ? -HISTORY_DAYS : day - range.days;
  const data = thin(priceRange(id, from, day));
  const up = (data.at(-1)?.price ?? 0) >= (data[0]?.price ?? 0);
  const color = up ? "var(--positive)" : "var(--negative)";

  return (
    <section aria-labelledby="price-chart-heading" className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="price-chart-heading" className="text-lg font-semibold">
          Price History
        </h2>
        <RangeTabs ranges={RANGES} value={range} onChange={setRange} label="Price Chart Range" />
      </div>
      <div
        className="mt-4 h-72"
        role="img"
        aria-label={`${label} price from ${formatLongDate(dateForDay(from))} to ${formatLongDate(dateForDay(day))}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
              stroke="var(--chart-grid)"
              tickFormatter={(value: number) => formatShortDate(dateForDay(value))}
              minTickGap={28}
            />
            <YAxis
              width={72}
              domain={["auto", "auto"]}
              tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
              stroke="var(--chart-grid)"
              tickFormatter={(value: number) => formatPeso(value)}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(value) => formatLongDate(dateForDay(Number(value)))}
              formatter={(value) => [formatPeso(Number(value)), "Close"]}
            />
            <Area type="monotone" dataKey="price" stroke={color} fill={color} fillOpacity={0.14} strokeWidth={2} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
