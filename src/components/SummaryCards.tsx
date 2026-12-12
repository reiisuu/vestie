import { Link } from "react-router-dom";
import { Landmark, PiggyBank, TrendingUp, Wallet } from "lucide-react";
import { formatPeso, formatSignedPct, formatSignedPeso } from "../lib/format.ts";
import { holdings, invested, savingsDelta, type SimState } from "../lib/simulate.ts";

interface Props {
  state: SimState;
  onPayday: () => void;
}

export default function SummaryCards({ state, onPayday }: Props) {
  const value = invested(state);
  const cost = holdings(state).reduce((total, row) => total + row.cost, 0);
  const gain = value - cost;
  const gainPct = cost === 0 ? 0 : (gain / cost) * 100;
  const delta = savingsDelta(state);

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="card border-brand-500/40 bg-brand-soft/40 p-4 ring-1 ring-brand-500/20">
        <dt className="flex items-center gap-1.5 text-xs font-semibold text-brand-ink">
          <TrendingUp className="size-3.5" aria-hidden="true" />
          Invested Portfolio
        </dt>
        <dd className="mt-2 text-xl font-bold tabular-nums sm:text-2xl">{formatPeso(value)}</dd>
        <dd className={`mt-1 text-xs font-semibold tabular-nums ${gain >= 0 ? "text-positive" : "text-negative"}`}>
          {formatSignedPeso(gain)} · {formatSignedPct(gainPct)}
        </dd>
      </div>

      <div className="card p-4">
        <dt className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="size-3.5" aria-hidden="true" />
            Brokerage Cash
          </span>
          <Link to="/market" className="font-semibold text-brand-ink hover:underline">
            Trade
          </Link>
        </dt>
        <dd className="mt-2 text-xl font-bold tabular-nums sm:text-2xl">{formatPeso(state.investingCash)}</dd>
        <dd className="mt-1 text-xs text-ink-muted">Buying Power</dd>
      </div>

      <div className="card p-4">
        <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
          <PiggyBank className="size-3.5" aria-hidden="true" />
          HYSA Savings
        </dt>
        <dd className="mt-2 text-xl font-bold tabular-nums sm:text-2xl">{formatPeso(state.savingsBalance)}</dd>
        <dd className="mt-1">
          <span className="inline-flex min-h-5 items-center rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-brand-ink">
            {formatSignedPeso(delta)} vs. Bank
          </span>
        </dd>
      </div>

      <div className="card p-4">
        <dt className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Landmark className="size-3.5" aria-hidden="true" />
            Bank Account
          </span>
          <button type="button" onClick={onPayday} className="font-semibold text-brand-ink hover:underline">
            + Payday
          </button>
        </dt>
        <dd className="mt-2 text-xl font-bold tabular-nums sm:text-2xl">{formatPeso(state.bankBalance)}</dd>
        <dd className="mt-1 text-xs text-ink-muted">Payroll wallet</dd>
      </div>
    </dl>
  );
}
