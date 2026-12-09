import { Wallet } from "lucide-react";
import { FUND_IDS, FUNDS, PRESET_IDS, PRESETS, type FundId, type PresetId } from "../data/funds.ts";
import { formatPeso } from "../lib/format.ts";
import { fundCap, presetForAllocation, sum, type FundAmounts } from "../lib/simulate.ts";
import PesoInput from "./PesoInput.tsx";

interface Props {
  allocation: FundAmounts;
  paydayAmount: number;
  onChange: (id: FundId, centavos: number) => void;
  onPreset: (preset: PresetId) => void;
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

export default function AllocationPanel({ allocation, paydayAmount, onChange, onPreset }: Props) {
  const activePreset = presetForAllocation(allocation, paydayAmount);
  const unassigned = paydayAmount - sum(allocation);

  return (
    <section id="allocation" aria-labelledby="allocation-heading" className="card scroll-mt-24 p-5">
      <h2 id="allocation-heading" className="text-lg font-semibold">
        Split Each {formatPeso(paydayAmount)} Payday
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Each fund moves on its own and can never take more than what is left of your payday. Changes apply to your
        next paydays.
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Presets">
        {PRESET_IDS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onPreset(preset)}
            aria-pressed={activePreset === preset}
            className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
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
          const cap = fundCap(allocation, id, paydayAmount);
          const sliderId = `alloc-${id}`;
          const pct = paydayAmount === 0 ? 0 : (allocation[id] / paydayAmount) * 100;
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
                max={paydayAmount}
                step={100}
                value={allocation[id]}
                aria-valuetext={`${formatPeso(allocation[id])}, ${pct.toFixed(0)}% of payday`}
                onChange={(event) => onChange(id, Number(event.target.value))}
                className="mt-2 w-full accent-brand-600"
              />
              <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-ink-muted">
                <span>
                  {pct.toFixed(1)}% of payday. Room left: {formatPeso(cap - allocation[id])}.
                </span>
                <RiskDots risk={fund.risk} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <Wallet className="size-4 text-brand-ink" aria-hidden="true" />
          Unassigned
        </span>
        <span className="tabular-nums" aria-live="polite">
          {formatPeso(unassigned)} goes to Cash
        </span>
      </div>
    </section>
  );
}
