import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { formatCount, formatPeso, formatSignedPeso, formatUnits } from "../lib/format.ts";
import { holdings, type SimState } from "../lib/simulate.ts";

export default function Holdings({ state }: { state: SimState }) {
  const rows = holdings(state);

  return (
    <section aria-labelledby="holdings-heading" className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="holdings-heading" className="flex items-center gap-2 text-lg font-semibold">
          <Briefcase className="size-5 text-brand-ink" aria-hidden="true" />
          Holdings
        </h2>
        <Link to="/market" className="btn-ghost text-brand-ink">
          Open Market
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-surface-2 p-4 text-sm text-ink-muted">
          You have no holdings yet. Collect a payday to fill your funds, or buy a stock with your cash.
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
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row" className="py-2.5 font-medium">
                    {row.kind === "stock" ? (
                      <Link to={`/market/${row.id}`} className="hover:text-brand-ink">
                        <span className="font-semibold">{row.id}</span>{" "}
                        <span className="text-xs font-normal text-ink-muted">{row.name}</span>
                      </Link>
                    ) : (
                      row.name
                    )}
                  </th>
                  <td className="py-2.5 text-right tabular-nums">
                    {row.kind === "stock" ? `${formatCount(row.quantity)} sh` : `${formatUnits(row.quantity)} units`}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">{formatPeso(row.value)}</td>
                  <td className={`py-2.5 text-right tabular-nums ${row.gain >= 0 ? "text-positive" : "text-negative"}`}>
                    {formatSignedPeso(row.gain)}
                  </td>
                  <td className="py-2.5 text-right">
                    {row.kind === "stock" ? (
                      <span className="inline-flex gap-1">
                        <Link to={`/market/${row.id}?side=buy`} className="btn-ghost px-2 py-0.5 text-xs">
                          Buy
                        </Link>
                        <Link to={`/market/${row.id}?side=sell`} className="btn-ghost px-2 py-0.5 text-xs">
                          Sell
                        </Link>
                      </span>
                    ) : (
                      <span className="text-xs text-ink-muted">Long Term</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
