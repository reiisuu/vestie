import { Wallet } from "lucide-react";
import { FUND_IDS, FUNDS, PRESET_IDS, PRESETS, type FundId, type PresetId } from "../data/funds.ts";
import { formatPeso } from "../lib/format.ts";
import { fundCap, presetForAllocation, sum, type FundAmounts } from "../lib/simulate.ts";
import PesoInput from "./PesoInput.tsx";

interface Props {
  allocation: FundAmounts;
  /** Current Buying Power, in centavos. */
  budget: number;
  enabled: boolean;
  onChange: (id: FundId, centavos: number) => void;
  onPreset: (preset: PresetId) => void;
  onAutoInvest: (on: boolean) => void;
}

function RiskDots({ risk }: { risk: 1 | 2 | 3 }) {
  return (
    <span className="text-xs text-ink-muted">
      Risk{" "}
      <span aria-hidden="true">
        {"●".repeat(risk)}
        {"○".repeat(3 - risk)}
      </span>
      <span className="sr-only">{risk} of 3</span>
    </span>
  );
}

export default function AllocationPanel({ allocation, budget, enabled, onChange, onPreset, onAutoInvest }: Props) {
  const activePreset = presetForAllocation(allocation, budget);
  const unassigned = budget - sum(allocation);

  return (
    <section id="allocation" aria-labelledby="allocation-heading" className="card scroll-mt-24 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="allocation-heading" className="text-lg font-semibold">
            Broker Auto-Invest
          </h2>
          <p className="mt-1 min-h-10 text-sm text-ink-muted">
            {enabled
              ? "On each payday, buy these funds using your existing Buying Power (never from the Bank Account deposit)."
              : "Auto-invest is off. Your portfolio only changes when you place orders in the Market."}
          </p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm font-semibold">
          <input
            type="checkbox"
            role="switch"
            checked={enabled}
            onChange={(event) => onAutoInvest(event.target.checked)}
            className="size-4 accent-brand-600"
          />
          Auto-invest
        </label>
      </div>

      <fieldset disabled={!enabled} className={`min-h-[22rem] transition-opacity ${enabled ? "" : "opacity-50"}`}>
        <legend className="sr-only">Fund Split of Buying Power</legend>
        <p className="mt-4 text-sm font-medium">
          Of <span className="tabular-nums">{formatPeso(budget)}</span> Buying Power
        </p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Presets">
          {PRESET_IDS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onPreset(preset)}
              aria-pressed={activePreset === preset}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors disabled:cursor-not-allowed ${
                activePreset === preset
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line text-ink-muted hover:border-brand-500 hover:text-ink"
              }`}
            >
              {PRESETS[preset].label}
            </button>
          ))}
        </div>

        <ul className="mt-5 space-y-5">
          {FUND_IDS.map((id) => {
            const fund = FUNDS[id];
            const cap = fundCap(allocation, id, budget);
            const sliderId = `alloc-${id}`;
            const pct = budget === 0 ? 0 : (allocation[id] / budget) * 100;
            return (
              <li key={id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label htmlFor={sliderId} className="flex flex-wrap items-center gap-x-2 font-medium">
                    <span className="size-3 rounded-full" style={{ backgroundColor: `var(--chart-${id})` }} aria-hidden="true" />
                    {fund.name}
                    <span className="text-xs font-normal text-ink-muted">{fund.analogy}</span>
                  </label>
                  <PesoInput
                    id={`${sliderId}-amount`}
                    label={`${fund.name} Amount`}
                    value={allocation[id]}
                    onCommit={(centavos) => onChange(id, centavos)}
                    className="w-36"
                  />
                </div>
                <input
                  id={sliderId}
                  type="range"
                  min={0}
                  max={Math.max(budget, 1)}
                  step={100}
                  value={Math.min(allocation[id], budget)}
                  aria-valuetext={`${formatPeso(allocation[id])}, ${pct.toFixed(0)}% of Buying Power`}
                  onChange={(event) => onChange(id, Number(event.target.value))}
                  className="mt-2 w-full accent-brand-600"
                />
                <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-ink-muted">
                  <span>
                    {pct.toFixed(1)}% of Buying Power. Room left: {formatPeso(Math.max(0, cap - allocation[id]))}.
                  </span>
                  <RiskDots risk={fund.risk} />
                </div>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <Wallet className="size-4 text-brand-ink" aria-hidden="true" />
          Stays as Buying Power
        </span>
        <span className="tabular-nums" aria-live="polite">
          {formatPeso(enabled ? Math.max(0, unassigned) : budget)}
        </span>
      </div>
    </section>
  );
}
