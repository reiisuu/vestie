import { useMemo, useState } from "react";
import { Newspaper, Zap } from "lucide-react";
import { EVENTS } from "../../data/events.ts";
import { SAMPLE_PAYDAY } from "../../data/landing.ts";
import { formatLongDate } from "../../lib/calendar.ts";
import { formatPeso } from "../../lib/format.ts";
import type { SavingsTier } from "../../data/savings.ts";
import {
  buy,
  currentDate,
  initState,
  invested,
  netWorth,
  quickPayday,
  transfer,
  valueSeries,
  type SimState,
} from "../../lib/simulate.ts";
import { WALLET_META } from "../../lib/wallets.ts";
import Sparkline from "../Sparkline.tsx";

const SEED_PAYDAYS = 4;
const HEADLINES = EVENTS.filter((event) => event.date >= "2027-01-01").slice(0, 10);

function buildPreview(paydays: number, tier: SavingsTier): SimState {
  let state = initState("diversified", SAMPLE_PAYDAY, "quick", tier);
  for (let month = 1; month <= paydays; month++) {
    state = quickPayday(state);
    const toSavings = Math.floor(state.paydayAmount * 0.2);
    const toInvest = state.paydayAmount - toSavings;
    state = transfer(state, "bank", "savings", toSavings);
    state = transfer(state, "bank", "investing", toInvest);
    if (month === 3) state = buy(state, "KAPE", 10);
  }
  return state;
}

export default function ProductPreview() {
  const [paydays, setPaydays] = useState(SEED_PAYDAYS);
  const [tier, setTier] = useState<SavingsTier>("hysa");
  const state = useMemo(() => buildPreview(paydays, tier), [paydays, tier]);
  const series = useMemo(() => valueSeries(state).map((point) => point.total), [state]);
  const total = netWorth(state);
  const investedValue = invested(state);

  const wallets = [
    { tone: "invested" as const, value: investedValue },
    { tone: "brokerage" as const, value: state.investingCash },
    { tone: "savings" as const, value: state.savingsBalance, label: tier === "hysa" ? "HYSA" : "Traditional" },
    { tone: "bank" as const, value: state.bankBalance },
  ];

  return (
    <figure className="preview-shimmer text-left shadow-2xl shadow-brand-900/10">
      <div className="preview-shimmer-inner">
        <div className="flex items-center gap-2 border-b border-line bg-surface-2 px-4 py-3" aria-hidden="true">
          <span className="size-3 rounded-full bg-rose-400" />
          <span className="size-3 rounded-full bg-amber-400" />
          <span className="size-3 rounded-full bg-emerald-400" />
          <span className="ml-3 rounded-full bg-surface px-3 py-0.5 text-xs text-ink-muted">enbi / sandbox</span>
        </div>

        <div className="overflow-hidden border-b border-line bg-surface py-2" aria-hidden="true">
          <div className="animate-ticker flex w-max gap-8 whitespace-nowrap text-xs text-ink-muted">
            {[...HEADLINES, ...HEADLINES].map((event, index) => (
              <span key={`${event.id}-${index}`} className="inline-flex items-center gap-2">
                <Newspaper className="size-3.5 text-brand-ink" />
                {event.headline}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-surface-2/60 px-4 py-3">
          <button type="button" className="btn-primary px-4 py-2 text-sm" onClick={() => setPaydays((n) => n + 1)}>
            <Zap className="size-4" aria-hidden="true" />
            Trigger Sample Payday ({formatPeso(SAMPLE_PAYDAY)})
          </button>
          <div className="inline-flex rounded-full border border-line bg-surface p-1 text-xs font-semibold" role="group" aria-label="Savings rate">
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 transition-colors ${tier === "hysa" ? "bg-[var(--wallet-savings-soft)] text-[var(--wallet-savings-ink)]" : "text-ink-muted hover:text-ink"}`}
              aria-pressed={tier === "hysa"}
              onClick={() => setTier("hysa")}
            >
              HYSA 4.0%
            </button>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 transition-colors ${tier === "traditional" ? "bg-surface-2 text-ink" : "text-ink-muted hover:text-ink"}`}
              aria-pressed={tier === "traditional"}
              onClick={() => setTier("traditional")}
            >
              Traditional 0.25%
            </button>
          </div>
          <p className="text-xs text-ink-muted">{paydays} paydays · ends {formatLongDate(currentDate(state))}</p>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-3">
          <div className="rounded-2xl border border-line bg-surface p-4 md:col-span-2">
            <p className="text-xs font-medium text-ink-muted">Net Worth</p>
            <p key={total} className="wallet-balance text-3xl font-bold tabular-nums">
              {formatPeso(total)}
            </p>
            <Sparkline
              key={`${paydays}-${tier}-${series.at(-1) ?? 0}`}
              values={series}
              area
              animate
              width={600}
              height={160}
              className="mt-4 h-40 w-full"
              label={`Demo net worth after ${paydays} sample paydays`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
            {wallets.map((wallet) => {
              const meta = WALLET_META[wallet.tone];
              return (
                <div
                  key={wallet.tone}
                  className="rounded-2xl border border-line p-3"
                  style={{ background: meta.soft, boxShadow: `inset 3px 0 0 ${meta.accent}` }}
                >
                  <p className="text-xs font-medium" style={{ color: meta.ink }}>
                    {"label" in wallet && wallet.label ? wallet.label : meta.short}
                  </p>
                  <p key={wallet.value} className="wallet-balance mt-1 text-lg font-bold tabular-nums" style={{ color: meta.ink }}>
                    {formatPeso(wallet.value)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        <figcaption className="sr-only">
          Interactive Enbi Sandbox preview. Trigger sample paydays and compare HYSA versus traditional bank savings.
        </figcaption>
      </div>
    </figure>
  );
}
