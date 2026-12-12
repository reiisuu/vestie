import { useMemo } from "react";
import { Newspaper } from "lucide-react";
import { EVENTS } from "../../data/events.ts";
import { formatLongDate } from "../../lib/calendar.ts";
import { formatPeso, formatSignedPct } from "../../lib/format.ts";
import { buildRecap, buy, initState, quickPayday, transfer, valueSeries, type SimState } from "../../lib/simulate.ts";
import Sparkline from "../Sparkline.tsx";

const DEMO_MONTHS = 12;

/** A fixed one-year demo run, the same for every visitor. */
function demoRun(): SimState {
  let state = initState("diversified", 300_000, "quick");
  for (let month = 1; month <= DEMO_MONTHS; month++) {
    state = quickPayday(state);
    const toSavings = Math.floor(state.paydayAmount * 0.2);
    const toInvest = state.paydayAmount - toSavings;
    state = transfer(state, "bank", "savings", toSavings);
    state = transfer(state, "bank", "investing", toInvest);
    if (month === 4) state = buy(state, "KAPE", 20);
  }
  return state;
}

const HEADLINES = EVENTS.filter((event) => event.date >= "2027-01-01").slice(0, 10);

export default function ProductPreview() {
  const { state, recap, series } = useMemo(() => {
    const run = demoRun();
    return { state: run, recap: buildRecap(run), series: valueSeries(run).map((point) => point.total) };
  }, []);

  const rows = [
    { label: "Deposited", value: formatPeso(recap.deposited) },
    { label: "Net Worth", value: formatPeso(recap.netWorth) },
    { label: "Gain", value: formatSignedPct(recap.gainPct) },
    { label: "Best Performer", value: recap.best?.name ?? "None" },
  ];

  return (
    <figure className="card overflow-hidden text-left shadow-2xl shadow-brand-900/10">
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

      <div className="grid gap-4 p-5 md:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-4 md:col-span-2">
          <p className="text-xs font-medium text-ink-muted">Net Worth</p>
          <p className="text-3xl font-bold tabular-nums">{formatPeso(recap.netWorth)}</p>
          <p className="text-xs text-ink-muted">One simulated year ending {formatLongDate(recap.date)}</p>
          <Sparkline
            values={series}
            area
            width={600}
            height={160}
            className="mt-4 h-40 w-full"
            label={`Demo net worth growing over ${DEMO_MONTHS} paydays`}
          />
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm font-semibold">Enbi Recap</p>
          <dl className="mt-2 divide-y divide-line text-sm">
            {rows.map((row) => (
              <div key={row.label} className="flex justify-between gap-3 py-2">
                <dt className="text-ink-muted">{row.label}</dt>
                <dd className="font-semibold tabular-nums">{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-ink-muted">
            {DEMO_MONTHS} paydays of {formatPeso(state.paydayAmount)} in Quick mode, 20% to a HYSA, plus 20 shares of KAPE.
          </p>
        </div>
      </div>
      <figcaption className="sr-only">A preview of the Enbi Sandbox with a demo run.</figcaption>
    </figure>
  );
}
