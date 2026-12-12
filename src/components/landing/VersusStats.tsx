import { Dices, ExternalLink, GraduationCap, PiggyBank } from "lucide-react";
import { formatStat, STATS, type Stat } from "../../data/stats.ts";
import { useCountUp } from "../../hooks/useCountUp.ts";
import { useReveal } from "../../hooks/useReveal.ts";
import SpotlightCard from "./SpotlightCard.tsx";

function Source({ stat }: { stat: Stat }) {
  return (
    <a
      href={stat.sourceUrl}
      target="_blank"
      rel="noreferrer"
      className="mt-2 inline-flex items-center gap-1 text-xs text-ink-muted underline decoration-line underline-offset-2 hover:text-brand-ink"
    >
      Source: {stat.source}, {stat.sourceTitle} ({stat.asOf})
      <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function CountUp({ stat, className }: { stat: Stat; className: string }) {
  const { ref, value } = useCountUp<HTMLParagraphElement>(stat.amount);
  return (
    <p ref={ref} className={className}>
      <span aria-hidden="true">{formatStat(stat, value)}</span>
      <span className="sr-only">{formatStat(stat)}</span>
    </p>
  );
}

const betting = STATS.egamingAccounts;
const investing = STATS.retailStockAccounts;
const ratio = betting.amount / investing.amount;

export default function VersusStats() {
  const { ref, revealed } = useReveal<HTMLDivElement>();

  return (
    <div ref={ref} data-revealed={revealed} className="scroll-reveal grid gap-5 lg:grid-cols-3">
      <SpotlightCard className="card card-shimmer stagger-child stagger-1 p-6 sm:p-8 lg:col-span-3">
        <h3 className="text-lg font-semibold">Accounts, Drawn to Scale</h3>
        <p className="mt-1 text-sm text-ink-muted">
          For every retail stock account, there are about {Math.round(ratio)} registered e-gaming accounts.
        </p>
        <div className="mt-6 space-y-5">
          {[betting, investing].map((stat) => {
            const isBetting = stat.side === "betting";
            const widthPct = (stat.amount / betting.amount) * 100;
            return (
              <div key={stat.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    {isBetting ? (
                      <Dices className="size-4 text-negative" aria-hidden="true" />
                    ) : (
                      <PiggyBank className="size-4 text-positive" aria-hidden="true" />
                    )}
                    {isBetting ? "E-Gaming Accounts" : "Retail Stock Accounts"}
                  </p>
                  <CountUp stat={stat} className="text-2xl font-extrabold tabular-nums sm:text-3xl" />
                </div>
                <div className="mt-2 h-6 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <div
                    className="stat-bar h-full rounded-full"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: isBetting ? "var(--chart-betting)" : "var(--chart-investing)",
                      transform: revealed ? "scaleX(1)" : "scaleX(0)",
                    }}
                  />
                </div>
                <p className="mt-1 text-xs text-ink-muted">{stat.label}</p>
                {"note" in stat && <p className="text-xs text-ink-muted">{stat.note}</p>}
                <Source stat={stat} />
              </div>
            );
          })}
        </div>
      </SpotlightCard>

      <SpotlightCard className="card card-shimmer stagger-child stagger-2 p-6">
        <Dices className="size-5 text-negative" aria-hidden="true" />
        <CountUp stat={STATS.egamingRevenue} className="mt-3 text-4xl font-extrabold tabular-nums sm:text-5xl" />
        <p className="mt-2 text-sm text-ink-muted">{STATS.egamingRevenue.label}</p>
        <p className="text-xs text-ink-muted">{STATS.egamingRevenue.note}</p>
        <Source stat={STATS.egamingRevenue} />
      </SpotlightCard>

      <SpotlightCard className="card card-shimmer stagger-child stagger-3 p-6">
        <PiggyBank className="size-5 text-positive" aria-hidden="true" />
        <CountUp stat={STATS.activeRetailAccounts} className="mt-3 text-4xl font-extrabold tabular-nums sm:text-5xl" />
        <p className="mt-2 text-sm text-ink-muted">{STATS.activeRetailAccounts.label}</p>
        <p className="text-xs text-ink-muted">Most accounts that were opened are not being used to invest.</p>
        <Source stat={STATS.activeRetailAccounts} />
      </SpotlightCard>

      <SpotlightCard className="card card-shimmer relative stagger-child stagger-4 overflow-hidden border-accent-500/40 p-6">
        <div className="glow-accent -right-16 -top-16 size-48" aria-hidden="true" />
        <GraduationCap className="relative size-5 text-accent-ink" aria-hidden="true" />
        <CountUp stat={STATS.financialLiteracy} className="relative mt-3 text-4xl font-extrabold tabular-nums sm:text-5xl" />
        <p className="relative mt-2 text-sm text-ink-muted">{STATS.financialLiteracy.label}</p>
        <p className="relative text-xs text-ink-muted">
          {STATS.financialLiteracy.note} That is the gap the Enbi Academy is built to close.
        </p>
        <Source stat={STATS.financialLiteracy} />
      </SpotlightCard>
    </div>
  );
}
