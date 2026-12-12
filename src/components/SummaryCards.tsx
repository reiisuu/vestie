import { Building2, Landmark, PiggyBank, Wallet } from "lucide-react";
import { SAVINGS_TIERS } from "../data/savings.ts";
import { formatPeso, formatSignedPct, formatSignedPeso } from "../lib/format.ts";
import { deposited, invested, netWorth, savingsDelta, type SimState } from "../lib/simulate.ts";

export default function SummaryCards({ state }: { state: SimState }) {
  const worth = netWorth(state);
  const paid = deposited(state);
  const gain = worth - paid;
  const gainPct = paid === 0 ? 0 : (gain / paid) * 100;
  const delta = savingsDelta(state);
  const tier = SAVINGS_TIERS[state.savingsTier];

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      <div className="card col-span-2 p-4 sm:col-span-1">
        <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <Landmark className="size-3.5" aria-hidden="true" />
          Bank Account
        </dt>
        <dd className="mt-1 text-lg font-bold tabular-nums sm:text-xl">{formatPeso(state.bankBalance)}</dd>
        <dd className="mt-0.5 text-xs text-ink-muted">Where paydays land</dd>
      </div>
      <div className="card col-span-2 p-4 sm:col-span-1">
        <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <PiggyBank className="size-3.5" aria-hidden="true" />
          Savings
          <span className="min-w-10 rounded-full bg-brand-soft px-2 py-0.5 text-center text-[0.65rem] font-semibold text-brand-ink">
            {tier.shortLabel}
          </span>
        </dt>
        <dd className="mt-1 text-lg font-bold tabular-nums sm:text-xl">{formatPeso(state.savingsBalance)}</dd>
        <dd className="mt-0.5 text-xs text-ink-muted">
          HYSA vs. bank: <span className="font-semibold text-positive tabular-nums">{formatSignedPeso(delta)}</span>
        </dd>
      </div>
      <div className="card p-4">
        <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <Wallet className="size-3.5" aria-hidden="true" />
          Buying Power
        </dt>
        <dd className="mt-1 text-lg font-bold tabular-nums sm:text-xl">{formatPeso(state.investingCash)}</dd>
        <dd className="mt-0.5 text-xs text-ink-muted">Brokerage cash</dd>
      </div>
      <div className="card p-4">
        <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <Building2 className="size-3.5" aria-hidden="true" />
          Invested Portfolio
        </dt>
        <dd className="mt-1 text-lg font-bold tabular-nums sm:text-xl">{formatPeso(invested(state))}</dd>
        <dd className="mt-0.5 text-xs text-ink-muted">Funds, stocks, REITs</dd>
      </div>
      <div className="card col-span-2 p-4 lg:col-span-1">
        <dt className="text-xs font-medium text-ink-muted">Total Net Worth</dt>
        <dd className="mt-1 text-lg font-bold tabular-nums sm:text-xl">{formatPeso(worth)}</dd>
        <dd className={`mt-0.5 text-xs font-semibold tabular-nums ${gain >= 0 ? "text-positive" : "text-negative"}`}>
          Deposited {formatPeso(paid)} · Gain {formatSignedPeso(gain)} ({formatSignedPct(gainPct)})
        </dd>
      </div>
    </dl>
  );
}
