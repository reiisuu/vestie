import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowDownUp, BadgePercent, HandCoins, History, ShoppingCart, TrendingDown, type LucideIcon } from "lucide-react";
import { FUNDS } from "../data/funds.ts";
import { dateForDay, formatShortDate } from "../lib/calendar.ts";
import { formatCount, formatPeso } from "../lib/format.ts";
import { instrumentPath } from "../lib/instruments.ts";
import type { LedgerEntry, SimState, Wallet } from "../lib/simulate.ts";

const LIMIT = 10;

const WALLET_LABEL: Record<Wallet, string> = {
  bank: "Bank",
  savings: "Savings",
  investing: "Brokerage",
};

function describe(entry: LedgerEntry): { icon: LucideIcon; text: ReactNode; amount: string; tone: string } {
  switch (entry.kind) {
    case "payday":
      return {
        icon: HandCoins,
        text: "Payday deposited to Bank Account",
        amount: `+${formatPeso(entry.amount)}`,
        tone: "text-positive",
      };
    case "interest":
      return { icon: BadgePercent, text: "Savings interest, after tax", amount: `+${formatPeso(entry.amount)}`, tone: "text-positive" };
    case "transfer":
      return {
        icon: ArrowDownUp,
        text: `Moved ${WALLET_LABEL[entry.from]} → ${WALLET_LABEL[entry.to]}`,
        amount: formatPeso(entry.amount),
        tone: "",
      };
    case "fund":
      return {
        icon: ShoppingCart,
        text: (
          <>
            Bought <Link to={instrumentPath(entry.id)} className="font-medium hover:text-brand-ink">{FUNDS[entry.id].name}</Link>
          </>
        ),
        amount: `−${formatPeso(entry.amount)}`,
        tone: "",
      };
    case "fund-sell":
      return {
        icon: TrendingDown,
        text: (
          <>
            Sold <Link to={instrumentPath(entry.id)} className="font-medium hover:text-brand-ink">{FUNDS[entry.id].name}</Link>
          </>
        ),
        amount: `+${formatPeso(entry.amount)}`,
        tone: "",
      };
    default:
      return {
        icon: entry.kind === "buy" ? ShoppingCart : TrendingDown,
        text: (
          <>
            {entry.kind === "buy" ? "Bought" : "Sold"} {formatCount(entry.shares)} {entry.shares === 1 ? "share" : "shares"} of{" "}
            <Link to={instrumentPath(entry.ticker)} className="font-semibold hover:text-brand-ink">
              {entry.ticker}
            </Link>
          </>
        ),
        amount: `${entry.kind === "buy" ? "−" : "+"}${formatPeso(entry.shares * entry.price)}`,
        tone: "",
      };
  }
}

export default function ActivityLog({ state }: { state: SimState }) {
  const recent = state.ledger.slice(-LIMIT).reverse();

  return (
    <section aria-labelledby="activity-heading" className="card p-5">
      <h2 id="activity-heading" className="flex items-center gap-2 text-lg font-semibold">
        <History className="size-5 text-brand-ink" aria-hidden="true" />
        Recent Activity
      </h2>
      {recent.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">Paydays, transfers, interest, and trades will show up here.</p>
      ) : (
        <ol className="mt-3 divide-y divide-line text-sm">
          {recent.map((entry, index) => {
            const { icon: Icon, text, amount, tone } = describe(entry);
            return (
              <li key={`${entry.day}-${state.ledger.length - index}`} className="flex items-center gap-3 py-2">
                <Icon className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block">{text}</span>
                  <span className="block text-xs text-ink-muted">{formatShortDate(dateForDay(entry.day, state.startDate))}</span>
                </span>
                <span className={`shrink-0 font-semibold tabular-nums ${tone}`}>{amount}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
