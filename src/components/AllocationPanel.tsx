import {
  ASSET_IDS,
  ASSETS,
  DEPOSIT,
  PRESET_IDS,
  PRESETS,
  type Allocation,
  type AssetId,
  type PresetId,
} from "../data/assets.ts";
import { formatPeso } from "../lib/format.ts";
import { splitDeposit } from "../lib/simulate.ts";

interface Props {
  allocation: Allocation;
  activePreset: PresetId | null;
  onChange: (id: AssetId, value: number) => void;
  onPreset: (preset: PresetId) => void;
}

export default function AllocationPanel({ allocation, activePreset, onChange, onPreset }: Props) {
  const split = splitDeposit(DEPOSIT, allocation);

  return (
    <section aria-labelledby="allocation-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 id="allocation-heading" className="text-lg font-semibold">
        Split your {formatPeso(DEPOSIT)} payday
      </h2>
      <p className="mt-1 text-sm text-slate-600">Changes apply to your next paydays. Past deposits stay where they are.</p>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Presets">
        {PRESET_IDS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onPreset(preset)}
            aria-pressed={activePreset === preset}
            className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
              activePreset === preset
                ? "border-brand-700 bg-brand-700 text-white"
                : "border-slate-300 text-slate-700 hover:border-brand-400 hover:text-brand-700"
            }`}
          >
            {PRESETS[preset].label}
          </button>
        ))}
      </div>

      <ul className="mt-5 space-y-5">
        {ASSET_IDS.map((id) => {
          const asset = ASSETS[id];
          const inputId = `alloc-${id}`;
          return (
            <li key={id}>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={inputId} className="flex items-center gap-2 font-medium">
                  <span className="size-3 rounded-full" style={{ backgroundColor: asset.color }} aria-hidden="true" />
                  {asset.name}
                  <span className="text-xs font-normal text-slate-500">{asset.analogy}</span>
                </label>
                <span className="text-sm tabular-nums text-slate-700">
                  {allocation[id]}% · {formatPeso(split[id])}
                </span>
              </div>
              <input
                id={inputId}
                type="range"
                min={0}
                max={100}
                step={1}
                value={allocation[id]}
                onChange={(event) => onChange(id, Number(event.target.value))}
                className="mt-2 w-full accent-brand-600"
              />
              <p className="mt-1 text-xs text-slate-500">
                Illustrative: about {(asset.annualReturn * 100).toFixed(0)}% a year, typical monthly swing ±
                {(asset.monthlyVolatility * 100).toFixed(1)}%. Risk{" "}
                <span aria-hidden="true">
                  {"●".repeat(asset.risk)}
                  {"○".repeat(3 - asset.risk)}
                </span>
                <span className="sr-only">{asset.risk} of 3</span>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
