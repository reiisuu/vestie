import { useSyncExternalStore } from "react";
import type { FundId, PresetId } from "../data/funds.ts";
import * as sim from "../lib/simulate.ts";
import { loadSim, saveRecap, saveSim } from "../lib/storage.ts";

type Listener = () => void;

let current: sim.SimState | null = null;
const listeners = new Set<Listener>();

function getState(): sim.SimState {
  current ??= loadSim(sim.initState());
  return current;
}

function update(change: (state: sim.SimState) => sim.SimState) {
  const before = getState();
  const next = change(before);
  if (next === before) return;
  current = next;
  saveSim(next);
  saveRecap(sim.buildRecap(next));
  for (const listener of listeners) listener();
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const actions = {
  nextDay: () => update(sim.nextDay),
  skipToPayday: () => update(sim.skipToPayday),
  collectPayday: () => update(sim.collectPayday),
  quickPayday: () => update(sim.quickPayday),
  setMode: (mode: sim.Mode) => update((state) => sim.setMode(state, mode)),
  setPaydayAmount: (amount: number) => update((state) => sim.setPaydayAmount(state, amount)),
  setFundAmount: (id: FundId, amount: number) => update((state) => sim.setAllocation(state, id, amount)),
  applyPreset: (preset: PresetId) => update((state) => sim.applyPreset(state, preset)),
  buy: (ticker: string, shares: number) => update((state) => sim.buy(state, ticker, shares)),
  sell: (ticker: string, shares: number) => update((state) => sim.sell(state, ticker, shares)),
  reset: (preset?: PresetId) => update((state) => sim.initState(preset, state.paydayAmount, state.mode)),
};

/** One simulation shared by the Sandbox and the Market, saved on this device. */
export function useSimulation() {
  const state = useSyncExternalStore(subscribe, getState, getState);
  return { state, ...actions };
}
