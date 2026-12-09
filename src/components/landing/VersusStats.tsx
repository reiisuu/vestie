import { Dices, ExternalLink, GraduationCap, PiggyBank } from "lucide-react";
import { formatStat, STATS, type Stat } from "../../data/stats.ts";
import { useCountUp } from "../../hooks/useCountUp.ts";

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
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="card p-6 sm:p-8 lg:col-span-3">
        <h3 className="text-lg font-semibold">Accounts, Drawn to Scale</h3>
        <p className="mt-1 text-sm text-ink-muted">
          For every retail stock account, there are about {Math.round(ratio)} registered e-gaming accounts.
        </p>
        <div className="mt-6 space-y-5">
          {[betting, investing].map((stat) => {
            const isBetting = stat.side === "betting";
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
                  <p className="text-2xl font-extrabold tabular-nums sm:text-3xl">{formatStat(stat)}</p>
                </div>
                <div className="mt-2 h-6 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(stat.amount / betting.amount) * 100}%`,
                      backgroundColor: isBetting ? "var(--chart-betting)" : "var(--chart-investing)",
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
      </div>

      <div className="card p-6">
        <Dices className="size-5 text-negative" aria-hidden="true" />
        <CountUp stat={STATS.egamingRevenue} className="mt-3 text-4xl font-extrabold tabular-nums sm:text-5xl" />
        <p className="mt-2 text-sm text-ink-muted">{STATS.egamingRevenue.label}</p>
        <p className="text-xs text-ink-muted">{STATS.egamingRevenue.note}</p>
        <Source stat={STATS.egamingRevenue} />
      </div>
      <div className="card p-6">
        <PiggyBank className="size-5 text-positive" aria-hidden="true" />
        <CountUp stat={STATS.activeRetailAccounts} className="mt-3 text-4xl font-extrabold tabular-nums sm:text-5xl" />
        <p className="mt-2 text-sm text-ink-muted">{STATS.activeRetailAccounts.label}</p>
        <p className="text-xs text-ink-muted">Most accounts that were opened are not being used to invest.</p>
        <Source stat={STATS.activeRetailAccounts} />
      </div>
      <div className="card relative overflow-hidden border-accent-500/40 p-6">
        <div className="glow-accent -right-16 -top-16 size-48" aria-hidden="true" />
        <GraduationCap className="relative size-5 text-accent-ink" aria-hidden="true" />
        <p className="relative mt-3 text-4xl font-extrabold tabular-nums sm:text-5xl">{formatStat(STATS.financialLiteracy)}</p>
        <p className="relative mt-2 text-sm text-ink-muted">{STATS.financialLiteracy.label}</p>
        <p className="relative text-xs text-ink-muted">
          {STATS.financialLiteracy.note} That is the gap the Vestie Academy is built to close.
        </p>
        <Source stat={STATS.financialLiteracy} />
      </div>
    </div>
  );
}
