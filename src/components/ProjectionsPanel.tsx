import { useState } from "react";
import { Calculator } from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatRate, SAVINGS_TIERS } from "../data/savings.ts";
import { SERIES_COLORS, tooltipStyle } from "../lib/chart.ts";
import { formatCompactPeso, formatPeso } from "../lib/format.ts";
import {
  DEFAULT_PROJECTION_INPUTS,
  projectCashflows,
  type ProjectionInputs,
} from "../lib/projections.ts";
import PesoInput from "./PesoInput.tsx";

function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="field"
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-ink-muted">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ProjectionsPanel() {
  const [inputs, setInputs] = useState<ProjectionInputs>(DEFAULT_PROJECTION_INPUTS);
  const series = projectCashflows(inputs);
  const chartData = series.years.map((row) => ({
    year: row.year === 0 ? "Start" : `Y${row.year}`,
    portfolio: row.portfolio,
    hysa: row.hysa,
    traditional: row.traditional,
  }));

  function patch(partial: Partial<ProjectionInputs>) {
    setInputs((current) => ({ ...current, ...partial }));
  }

  return (
    <section aria-labelledby="projections-heading" className="space-y-6">
      <div className="card p-5">
        <h2 id="projections-heading" className="flex items-center gap-2 text-lg font-semibold">
          <Calculator className="size-5 text-brand-ink" aria-hidden="true" />
          What-If Projections
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Forecast yearly growth for a portfolio versus HYSA and a traditional bank. These sliders stay on this tab —
          they never move money in your Live Sandbox.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-sm font-medium">Starting Amount</p>
            <div className="mt-1">
              <PesoInput
                id="proj-starting"
                label="Starting Amount"
                value={inputs.starting}
                onCommit={(centavos) => patch({ starting: centavos })}
              />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium">Yearly Payday Contributions</p>
            <div className="mt-1">
              <PesoInput
                id="proj-yearly"
                label="Yearly Payday Contributions"
                value={inputs.yearlyContribution}
                onCommit={(centavos) => patch({ yearlyContribution: centavos })}
              />
            </div>
          </div>
          <NumberField
            id="proj-split"
            label="Savings Share of Each Contribution"
            value={inputs.savingsPct}
            onChange={(savingsPct) => patch({ savingsPct })}
            min={0}
            max={100}
            suffix="%"
          />
          <NumberField
            id="proj-return"
            label="Expected Portfolio Return"
            value={inputs.portfolioReturnPct}
            onChange={(portfolioReturnPct) => patch({ portfolioReturnPct })}
            min={0}
            max={30}
            step={0.5}
            suffix="% / yr"
          />
          <NumberField
            id="proj-years"
            label="Horizon"
            value={inputs.years}
            onChange={(years) => patch({ years })}
            min={1}
            max={40}
            suffix="years"
          />
          <div className="rounded-2xl bg-surface-2 p-3 text-xs text-ink-muted sm:col-span-2 lg:col-span-1">
            Savings rates default to {formatRate(SAVINGS_TIERS.hysa.rateBps)} HYSA and{" "}
            {formatRate(SAVINGS_TIERS.traditional.rateBps)} traditional, both after the 20% final tax.
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="card p-5 lg:col-span-8">
          <h3 className="text-base font-semibold">Projected Balances</h3>
          <div className="mt-4 h-72" role="img" aria-label={`Projection chart over ${inputs.years} years`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: "var(--chart-axis)" }} stroke="var(--chart-grid)" />
                <YAxis
                  width={64}
                  tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
                  stroke="var(--chart-grid)"
                  tickFormatter={(value: number) => formatCompactPeso(value)}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => formatPeso(Number(value))}
                />
                <Legend />
                <Line type="monotone" dataKey="portfolio" name="Portfolio" stroke={SERIES_COLORS.invested} strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="hysa" name="HYSA" stroke={SERIES_COLORS.savings} strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="traditional" name="Traditional Bank" stroke={SERIES_COLORS.bank} strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <dl className="card grid gap-3 p-5 lg:col-span-4">
          <div>
            <dt className="text-xs text-ink-muted">After {inputs.years} Years — Portfolio</dt>
            <dd className="text-xl font-bold tabular-nums">{formatPeso(series.final.portfolio)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">HYSA (after tax)</dt>
            <dd className="text-lg font-semibold tabular-nums">{formatPeso(series.final.hysa)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Traditional Bank (after tax)</dt>
            <dd className="text-lg font-semibold tabular-nums">{formatPeso(series.final.traditional)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Total Contributed</dt>
            <dd className="font-semibold tabular-nums">{formatPeso(series.final.deposited)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">HYSA Advantage vs. Traditional</dt>
            <dd className="font-semibold tabular-nums text-positive">
              {formatPeso(series.final.hysa - series.final.traditional)}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
