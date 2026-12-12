import { useId, useState } from "react";
import { formatPeso, formatSignedPeso } from "../../lib/format.ts";

export default function EvCalculator() {
  const id = useId();
  const [winPct, setWinPct] = useState(47);
  const [stake, setStake] = useState(100);
  const [bets, setBets] = useState(100);

  const evPerBet = Math.round(((winPct / 100) * stake - (1 - winPct / 100) * stake) * 100);
  const evTotal = evPerBet * bets;

  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-5 sm:p-6">
      <h3 className="text-lg font-semibold tracking-tight">Try It: Expected Value Calculator</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">This is an even-money bet: you win your stake or lose it.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-win`} className="text-xs font-medium text-ink-muted">
            Chance of Winning: {winPct}%
          </label>
          <input
            id={`${id}-win`}
            type="range"
            min={30}
            max={60}
            value={winPct}
            onChange={(event) => setWinPct(Number(event.target.value))}
            className="mt-2 w-full accent-brand-600"
          />
        </div>
        <div>
          <label htmlFor={`${id}-stake`} className="text-xs font-medium text-ink-muted">
            Bet Size (₱)
          </label>
          <input
            id={`${id}-stake`}
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            value={stake}
            onChange={(event) => setStake(Math.max(0, Math.round(Number(event.target.value) || 0)))}
            className="field mt-1"
          />
        </div>
        <div>
          <label htmlFor={`${id}-bets`} className="text-xs font-medium text-ink-muted">
            Number of Bets: {bets}
          </label>
          <input
            id={`${id}-bets`}
            type="range"
            min={1}
            max={500}
            value={bets}
            onChange={(event) => setBets(Number(event.target.value))}
            className="mt-2 w-full accent-brand-600"
          />
        </div>
      </div>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2" aria-live="polite">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <dt className="text-xs text-ink-muted">Expected Value per Bet</dt>
          <dd className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${evPerBet >= 0 ? "text-positive" : "text-negative"}`}>
            {formatSignedPeso(evPerBet)}
          </dd>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <dt className="text-xs text-ink-muted">Expected Result After {bets} Bets</dt>
          <dd className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${evTotal >= 0 ? "text-positive" : "text-negative"}`}>
            {formatSignedPeso(evTotal)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-ink-muted sm:text-sm">
        You would risk {formatPeso(stake * bets * 100)} in total. Real betting apps set the odds below 50%, so the
        expected value is always negative for players.
      </p>
    </div>
  );
}
