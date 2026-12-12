import { useId, useState } from "react";
import { formatPeso } from "../../lib/format.ts";

export default function EmergencyFundCalculator() {
  const id = useId();
  const [expenses, setExpenses] = useState(15_000);
  const [months, setMonths] = useState(3);
  const [perPayday, setPerPayday] = useState(1_000);

  const target = expenses * months;
  const paydays = perPayday > 0 ? Math.ceil(target / perPayday) : null;
  const time = paydays === null ? null : paydays / 2;

  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-5 sm:p-6">
      <h3 className="text-lg font-semibold tracking-tight">Try It: Emergency Fund Planner</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">Set a cushion target and see how many paydays it takes.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-expenses`} className="text-xs font-medium text-ink-muted">
            Monthly Essential Expenses (₱)
          </label>
          <input
            id={`${id}-expenses`}
            type="number"
            min={0}
            step={500}
            inputMode="numeric"
            value={expenses}
            onChange={(event) => setExpenses(Math.max(0, Math.round(Number(event.target.value) || 0)))}
            className="field mt-1"
          />
        </div>
        <div>
          <label htmlFor={`${id}-months`} className="text-xs font-medium text-ink-muted">
            Months of Cushion: {months}
          </label>
          <input
            id={`${id}-months`}
            type="range"
            min={1}
            max={6}
            value={months}
            onChange={(event) => setMonths(Number(event.target.value))}
            className="mt-2 w-full accent-brand-600"
          />
        </div>
        <div>
          <label htmlFor={`${id}-save`} className="text-xs font-medium text-ink-muted">
            Saved per Payday (₱)
          </label>
          <input
            id={`${id}-save`}
            type="number"
            min={0}
            step={100}
            inputMode="numeric"
            value={perPayday}
            onChange={(event) => setPerPayday(Math.max(0, Math.round(Number(event.target.value) || 0)))}
            className="field mt-1"
          />
        </div>
      </div>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2" aria-live="polite">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <dt className="text-xs text-ink-muted">Your Target</dt>
          <dd className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{formatPeso(target * 100)}</dd>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <dt className="text-xs text-ink-muted">Time to Reach It (Two Paydays a Month)</dt>
          <dd className="mt-1 text-lg font-bold tracking-tight tabular-nums sm:text-xl">
            {time === null ? "Add a savings amount" : `${paydays} paydays, about ${time.toFixed(1)} months`}
          </dd>
        </div>
      </dl>
    </div>
  );
}
