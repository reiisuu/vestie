import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Landmark, PiggyBank, TrendingUp, Wallet, type LucideIcon } from "lucide-react";
import { formatPeso, formatSignedPct, formatSignedPeso } from "../lib/format.ts";
import { holdings, invested, savingsDelta, type SimState } from "../lib/simulate.ts";
import { WALLET_META, type WalletTone } from "../lib/wallets.ts";

interface Props {
  state: SimState;
  onPayday: () => void;
}

function WalletCard({
  tone,
  icon: Icon,
  value,
  meta,
  action,
}: {
  tone: WalletTone;
  icon: LucideIcon;
  value: string;
  meta: ReactNode;
  action?: ReactNode;
}) {
  const colors = WALLET_META[tone];
  return (
    <div
      className="card relative overflow-hidden p-4"
      style={{ backgroundColor: colors.soft, boxShadow: `inset 3px 0 0 ${colors.accent}` }}
    >
      <dt className="flex items-center justify-between gap-2 text-xs font-semibold" style={{ color: colors.ink }}>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: colors.accent }} aria-hidden="true" />
          <Icon className="size-3.5" aria-hidden="true" />
          {colors.label}
        </span>
        {action}
      </dt>
      <dd className="mt-2 text-xl font-bold tabular-nums sm:text-2xl">{value}</dd>
      <dd className="mt-1 text-xs">{meta}</dd>
    </div>
  );
}

export default function SummaryCards({ state, onPayday }: Props) {
  const value = invested(state);
  const cost = holdings(state).reduce((total, row) => total + row.cost, 0);
  const gain = value - cost;
  const gainPct = cost === 0 ? 0 : (gain / cost) * 100;
  const delta = savingsDelta(state);

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <WalletCard
        tone="invested"
        icon={TrendingUp}
        value={formatPeso(value)}
        meta={
          <span className={`font-semibold tabular-nums ${gain >= 0 ? "text-positive" : "text-negative"}`}>
            {formatSignedPeso(gain)} · {formatSignedPct(gainPct)}
          </span>
        }
      />
      <WalletCard
        tone="brokerage"
        icon={Wallet}
        value={formatPeso(state.investingCash)}
        meta={<span className="text-ink-muted">Buying Power</span>}
        action={
          <Link to="/market" className="font-semibold hover:underline" style={{ color: WALLET_META.brokerage.ink }}>
            Trade
          </Link>
        }
      />
      <WalletCard
        tone="savings"
        icon={PiggyBank}
        value={formatPeso(state.savingsBalance)}
        meta={
          <span
            className="inline-flex min-h-5 items-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
            style={{ backgroundColor: WALLET_META.savings.soft, color: WALLET_META.savings.ink }}
          >
            {formatSignedPeso(delta)} vs. Bank
          </span>
        }
      />
      <WalletCard
        tone="bank"
        icon={Landmark}
        value={formatPeso(state.bankBalance)}
        meta={<span className="text-ink-muted">Payroll wallet</span>}
        action={
          <button type="button" onClick={onPayday} className="font-semibold hover:underline" style={{ color: WALLET_META.bank.ink }}>
            + Payday
          </button>
        }
      />
    </dl>
  );
}
