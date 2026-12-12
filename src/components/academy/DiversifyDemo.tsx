import { useId, useState } from "react";
import { formatPeso } from "../../lib/format.ts";

const PORTFOLIO = 10_000;

export default function DiversifyDemo() {
  const id = useId();
  const [holdings, setHoldings] = useState(1);
  const [drop, setDrop] = useState(40);

  const lossPct = drop / holdings;
  const loss = Math.round((PORTFOLIO * lossPct) / 100);

  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-5 sm:p-6">
      <h3 className="text-lg font-semibold tracking-tight">Try It: One Bad Headline</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
        You invest {formatPeso(PORTFOLIO * 100)}, split evenly. Then one company you own has a terrible day.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-holdings`} className="text-xs font-medium text-ink-muted">
            Number of Holdings: {holdings}
          </label>
          <input
            id={`${id}-holdings`}
            type="range"
            min={1}
            max={30}
            value={holdings}
            onChange={(event) => setHoldings(Number(event.target.value))}
            className="mt-2 w-full accent-brand-600"
          />
        </div>
        <div>
          <label htmlFor={`${id}-drop`} className="text-xs font-medium text-ink-muted">
            How Far That One Company Falls: {drop}%
          </label>
          <input
            id={`${id}-drop`}
            type="range"
            min={10}
            max={90}
            step={5}
            value={drop}
            onChange={(event) => setDrop(Number(event.target.value))}
            className="mt-2 w-full accent-brand-600"
          />
        </div>
      </div>
      <div className="mt-5 rounded-2xl border border-line bg-surface p-4" aria-live="polite">
        <p className="text-xs text-ink-muted">Your Portfolio Loses</p>
        <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums text-negative">
          {formatPeso(loss * 100)} ({lossPct.toFixed(1)}%)
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div className="h-full rounded-full bg-negative transition-all" style={{ width: `${Math.min(100, lossPct)}%` }} />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-muted sm:text-sm">
          {holdings === 1
            ? "With one holding, the whole portfolio takes the full hit."
            : `Spread across ${holdings} holdings, the same headline costs you ${lossPct.toFixed(1)}% instead of ${drop}%.`}
        </p>
      </div>
    </div>
  );
}
