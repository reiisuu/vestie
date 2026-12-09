import { RotateCcw } from "lucide-react";
import AllocationPanel from "../components/AllocationPanel.tsx";
import NewsEventCard from "../components/NewsEventCard.tsx";
import NextPaydayButton from "../components/NextPaydayButton.tsx";
import PortfolioChart from "../components/PortfolioChart.tsx";
import RecapCard from "../components/RecapCard.tsx";
import { PRESETS } from "../data/assets.ts";
import { eventById } from "../data/events.ts";
import { useSimulation } from "../hooks/useSimulation.ts";
import { formatPeso, formatSignedPeso } from "../lib/format.ts";
import { buildRecap, presetForAllocation } from "../lib/simulate.ts";

const NEWS_FEED_SIZE = 4;

export default function Simulate() {
  const sim = useSimulation();
  const { state } = sim;
  const recap = buildRecap(state);
  const activePreset = presetForAllocation(state.allocation);

  const news = state.history
    .flatMap((point) => {
      const event = eventById(point.eventId);
      return event ? [{ event, month: point.month }] : [];
    })
    .slice(-NEWS_FEED_SIZE)
    .reverse();

  function handleReset() {
    if (state.month === 0 || window.confirm("Start over? This clears your simulated months on this device.")) {
      sim.reset(activePreset ?? undefined);
    }
  }

  const summary = [
    { label: "Month", value: String(state.month) },
    { label: "Deposited", value: formatPeso(recap.deposited) },
    { label: "Value", value: formatPeso(recap.value) },
    { label: "Gain", value: formatSignedPeso(recap.gain) },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-700">Payday Sandbox</p>
          <h1 className="mt-1 text-3xl font-bold">Grow a virtual ₱1,000 every payday</h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            Pick a split, press Next Payday, and watch a month pass. Returns are illustrative, not historical, and
            headlines are simulated.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 self-start rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:self-auto"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset
        </button>
      </header>

      {sim.pendingPreset && (
        <div
          role="alert"
          className="mt-6 flex flex-col gap-3 rounded-2xl border border-accent-300 bg-accent-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-slate-800">
            You have a run in progress. Start a new run with the{" "}
            <strong>{PRESETS[sim.pendingPreset].label}</strong> preset?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={sim.acceptPendingPreset}
              className="rounded-full bg-accent-500 px-4 py-1.5 text-sm font-semibold text-slate-900 hover:bg-accent-400"
            >
              Start new run
            </button>
            <button
              type="button"
              onClick={sim.dismissPendingPreset}
              className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-white"
            >
              Keep my run
            </button>
          </div>
        </div>
      )}

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {summary.map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{item.label}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        <NextPaydayButton month={state.month} onClick={sim.advance} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <PortfolioChart history={state.history} />
          <AllocationPanel
            allocation={state.allocation}
            activePreset={activePreset}
            onChange={sim.changeAllocation}
            onPreset={sim.applyPreset}
          />
        </div>
        <div className="space-y-6">
          <RecapCard recap={recap} />
          <section aria-labelledby="news-heading" className="space-y-3">
            <h2 id="news-heading" className="text-lg font-semibold">
              Market news
            </h2>
            {state.month > 0 && news[0]?.month !== state.month && (
              <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                Month {state.month} was a quiet month with no big headlines. Your money kept growing anyway.
              </p>
            )}
            {news.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                Headlines show up here as months pass.
              </p>
            ) : (
              news.map(({ event, month }, index) => (
                <NewsEventCard key={month} event={event} month={month} latest={index === 0 && month === state.month} />
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
