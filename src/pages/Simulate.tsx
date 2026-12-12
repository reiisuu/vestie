import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import ActivityLog from "../components/ActivityLog.tsx";
import AllocationPanel from "../components/AllocationPanel.tsx";
import BankPanel from "../components/BankPanel.tsx";
import Holdings from "../components/Holdings.tsx";
import NewsStrip from "../components/NewsStrip.tsx";
import PaydayControls from "../components/PaydayControls.tsx";
import PortfolioChart from "../components/PortfolioChart.tsx";
import ProjectionsPanel from "../components/ProjectionsPanel.tsx";
import RecapCard from "../components/RecapCard.tsx";
import SummaryCards from "../components/SummaryCards.tsx";
import { isPresetId, PRESETS } from "../data/funds.ts";
import { useSimulation } from "../hooks/useSimulation.ts";
import { buildRecap, presetForAllocation } from "../lib/simulate.ts";

type Tab = "sandbox" | "projections";

export default function Simulate() {
  const sim = useSimulation();
  const { state, applyPreset } = sim;
  const [searchParams, setSearchParams] = useSearchParams();
  const presetParam = searchParams.get("preset");
  const requested = isPresetId(presetParam) ? presetParam : null;
  const isFresh = state.ledger.length === 0 && state.day === 0;
  const pendingPreset = requested && !isFresh ? requested : null;
  const tabParam = searchParams.get("tab");
  const [tab, setTab] = useState<Tab>(tabParam === "projections" ? "projections" : "sandbox");

  useEffect(() => {
    if (presetParam === null) return;
    if (requested && isFresh) applyPreset(requested);
    if (!requested || isFresh) {
      setSearchParams(
        (params) => {
          params.delete("preset");
          return params;
        },
        { replace: true },
      );
    }
  }, [presetParam, requested, isFresh, applyPreset, setSearchParams]);

  function clearPreset() {
    setSearchParams(
      (params) => {
        params.delete("preset");
        return params;
      },
      { replace: true },
    );
  }

  function selectTab(next: Tab) {
    setTab(next);
    setSearchParams(
      (params) => {
        if (next === "projections") params.set("tab", "projections");
        else params.delete("tab");
        return params;
      },
      { replace: true },
    );
  }

  function handleReset() {
    if (isFresh || window.confirm("Start over? This clears your simulated days, wallets, and trades on this device.")) {
      sim.reset(presetForAllocation(state.allocation, state.investingCash) ?? undefined);
    }
  }

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-10">
      <div className="glow -left-40 -top-20 size-96" aria-hidden="true" />
      <header className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-pill">Payday Sandbox</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Grow Every Payday</h1>
          <p className="mt-2 max-w-2xl text-ink-muted">
            Paydays land in your Bank Account. Move money into Savings or Brokerage Buying Power, then invest in the
            Market. Use Projections for what-if forecasts — they never change your live wallets.
          </p>
        </div>
        <button type="button" onClick={handleReset} className="btn-secondary self-start text-sm sm:self-auto">
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset
        </button>
      </header>

      <div
        role="tablist"
        aria-label="Sandbox Views"
        className="sticky top-16 z-10 mt-6 -mx-4 flex gap-1 border-b border-line bg-canvas/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-2"
      >
        {(
          [
            { id: "sandbox" as const, label: "Live Sandbox" },
            { id: "projections" as const, label: "Projections" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            onClick={() => selectTab(item.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              tab === item.id ? "bg-brand-soft text-brand-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {pendingPreset && tab === "sandbox" && (
        <div
          role="alert"
          className="relative mt-6 flex flex-col gap-3 rounded-2xl border border-accent-500 bg-accent-soft p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm">
            You have a run in progress. Do you want to start a new run with the{" "}
            <strong>{PRESETS[pendingPreset].label}</strong> preset?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                sim.reset(pendingPreset);
                clearPreset();
              }}
              className="btn-primary py-1.5 text-sm"
            >
              Start New Run
            </button>
            <button type="button" onClick={clearPreset} className="btn-secondary py-1.5 text-sm">
              Keep My Run
            </button>
          </div>
        </div>
      )}

      {tab === "sandbox" ? (
        <div id="panel-sandbox" role="tabpanel" aria-labelledby="tab-sandbox" className="relative mt-6 space-y-6">
          <section aria-label="Wallets and Bank Allocation" className="space-y-4">
            <SummaryCards state={state} />
            <BankPanel state={state} onTransfer={sim.transfer} onTier={sim.setSavingsTier} />
          </section>

          <section aria-label="Payday and Broker Auto-Invest" className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <PaydayControls
                state={state}
                onNextDay={sim.nextDay}
                onSkip={sim.skipToPayday}
                onCollect={sim.collectPayday}
                onQuick={sim.quickPayday}
                onMode={sim.setMode}
                onPayday={sim.setPaydayAmount}
              />
            </div>
            <div className="lg:col-span-6">
              <AllocationPanel
                allocation={state.allocation}
                budget={state.investingCash}
                enabled={state.autoInvest}
                onChange={sim.setFundAmount}
                onPreset={sim.applyPreset}
                onAutoInvest={sim.setAutoInvest}
              />
            </div>
          </section>

          <Holdings state={state} />

          <section aria-label="Performance" className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 space-y-6 lg:col-span-8">
              <PortfolioChart state={state} />
              <NewsStrip day={state.day} />
              <ActivityLog state={state} />
            </div>
            <div className="lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
              <RecapCard recap={buildRecap(state)} />
            </div>
          </section>
        </div>
      ) : (
        <div id="panel-projections" role="tabpanel" aria-labelledby="tab-projections" className="relative mt-6">
          <ProjectionsPanel />
        </div>
      )}
    </div>
  );
}
