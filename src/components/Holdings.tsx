import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { instrumentPath } from "../lib/instruments.ts";
import { formatCount, formatPeso, formatSignedPeso, formatUnits } from "../lib/format.ts";
import { holdings, MICRO, type Holding, type HoldingKind, type SimState } from "../lib/simulate.ts";

const BADGES: Record<HoldingKind, string | null> = { fund: "Fund", reit: "REIT", stock: null };

function avgCost(row: Holding): number {
  if (row.quantity <= 0) return 0;
  if (row.kind === "fund") {
    return Number((BigInt(row.cost) * BigInt(MICRO) + BigInt(row.quantity) / 2n) / BigInt(row.quantity));
  }
  return Math.round(row.cost / row.quantity);
}

export default function Holdings({ state }: { state: SimState }) {
  const rows = holdings(state);

  return (
    <section
      aria-labelledby="holdings-heading"
      className="card p-5"
      style={{ boxShadow: "inset 3px 0 0 var(--wallet-invested)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="holdings-heading" className="flex items-center gap-2 text-lg font-semibold" style={{ color: "var(--wallet-invested-ink)" }}>
          <span className="size-2.5 rounded-full bg-[var(--wallet-invested)]" aria-hidden="true" />
          <Briefcase className="size-5" aria-hidden="true" />
          Portfolio
        </h2>
        {rows.length > 0 && (
          <Link to="/market" className="btn-ghost text-sm">
            Browse Market
          </Link>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="mt-4 flex flex-col items-start gap-3 rounded-2xl bg-surface-2 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted">No positions yet.</p>
          <Link to="/market" className="btn-primary py-2 text-sm">
            Browse Market
          </Link>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="text-xs text-ink-muted">
              <tr>
                <th scope="col" className="py-2.5 font-medium">Ticker</th>
                <th scope="col" className="py-2.5 text-right font-medium">Qty</th>
                <th scope="col" className="py-2.5 text-right font-medium">Avg Cost</th>
                <th scope="col" className="py-2.5 text-right font-medium">Value</th>
                <th scope="col" className="py-2.5 text-right font-medium">P&amp;L</th>
                <th scope="col" className="py-2.5 text-right font-medium">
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
                    <th scope="row" className="py-3 font-medium">
                      <Link to={path} className="inline-flex flex-wrap items-center gap-x-2 hover:text-brand-ink">
                        <span className="font-semibold">{row.kind === "fund" ? row.name : row.id}</span>
                        {row.kind !== "fund" && <span className="text-xs font-normal text-ink-muted">{row.name}</span>}
                        {badge && (
                          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-ink-muted">{badge}</span>
                        )}
                      </Link>
                    </th>
                    <td className="py-3 text-right tabular-nums">
                      {row.kind === "fund" ? formatUnits(row.quantity) : formatCount(row.quantity)}
                    </td>
                    <td className="py-3 text-right tabular-nums">{formatPeso(avgCost(row))}</td>
                    <td className="py-3 text-right tabular-nums">{formatPeso(row.value)}</td>
                    <td className={`py-3 text-right tabular-nums ${row.gain >= 0 ? "text-positive" : "text-negative"}`}>
                      {formatSignedPeso(row.gain)}
                    </td>
                    <td className="py-3 text-right">
                      <span className="inline-flex gap-1">
                        <Link to={`${path}?side=buy`} className="btn-ghost px-2 py-1 text-xs">
                          Buy
                        </Link>
                        <Link to={`${path}?side=sell`} className="btn-ghost px-2 py-1 text-xs">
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
