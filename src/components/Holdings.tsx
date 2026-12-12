import { Link } from "react-router-dom";
import { ArrowRight, Briefcase } from "lucide-react";
import { instrumentPath } from "../lib/instruments.ts";
import { formatCount, formatPeso, formatSignedPeso, formatUnits } from "../lib/format.ts";
import { holdings, type HoldingKind, type SimState } from "../lib/simulate.ts";

const BADGES: Record<HoldingKind, string | null> = { fund: "Fund", reit: "REIT", stock: null };

export default function Holdings({ state }: { state: SimState }) {
  const rows = holdings(state);

  return (
    <section aria-labelledby="holdings-heading" className="card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="holdings-heading" className="flex items-center gap-2 text-lg font-semibold">
          <Briefcase className="size-5 text-brand-ink" aria-hidden="true" />
          Holdings
        </h2>
        <Link to="/market" className="btn-primary self-start py-2 text-sm sm:self-auto">
          Trade in the Market
          <span className="min-w-20 rounded-full bg-on-primary/15 px-2 py-0.5 text-center text-xs tabular-nums">
            {formatPeso(state.investingCash)}
          </span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-surface-2 p-4 text-sm text-ink-muted">
          You have no holdings yet. Collect a payday with auto-invest on, or{" "}
          <Link to="/market" className="font-medium text-brand-ink underline underline-offset-2">
            spend your investing cash in the Market
          </Link>{" "}
          on stocks, REITs, or funds.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="text-xs text-ink-muted">
              <tr>
                <th scope="col" className="py-2 font-medium">Holding</th>
                <th scope="col" className="py-2 text-right font-medium">Quantity</th>
                <th scope="col" className="py-2 text-right font-medium">Value</th>
                <th scope="col" className="py-2 text-right font-medium">Gain</th>
                <th scope="col" className="py-2 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => {
                const path = instrumentPath(row.id);
                const badge = BADGES[row.kind];
                return (
                  <tr key={row.id}>
                    <th scope="row" className="py-2.5 font-medium">
                      <Link to={path} className="inline-flex flex-wrap items-center gap-x-2 hover:text-brand-ink">
                        <span className="font-semibold">{row.kind === "fund" ? row.name : row.id}</span>
                        {row.kind !== "fund" && <span className="text-xs font-normal text-ink-muted">{row.name}</span>}
                        {badge && (
                          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[0.65rem] font-semibold text-ink-muted">{badge}</span>
                        )}
                      </Link>
                    </th>
                    <td className="py-2.5 text-right tabular-nums">
                      {row.kind === "fund" ? `${formatUnits(row.quantity)} units` : `${formatCount(row.quantity)} sh`}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">{formatPeso(row.value)}</td>
                    <td className={`py-2.5 text-right tabular-nums ${row.gain >= 0 ? "text-positive" : "text-negative"}`}>
                      {formatSignedPeso(row.gain)}
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="inline-flex gap-1">
                        <Link to={`${path}?side=buy`} className="btn-ghost px-2 py-0.5 text-xs">
                          Buy
                        </Link>
                        <Link to={`${path}?side=sell`} className="btn-ghost px-2 py-0.5 text-xs">
                          Sell
                        </Link>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
