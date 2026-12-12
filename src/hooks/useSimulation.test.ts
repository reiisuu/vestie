import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { priceOn } from "../lib/prices.ts";
import { holdings, invested, netWorth } from "../lib/simulate.ts";
import { SIM_KEY } from "../lib/storage.ts";
import { getSimulationState, reloadSimulation, simulationActions as actions } from "./useSimulation.ts";

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  };
}

describe("shared simulation store", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", memoryStorage());
    reloadSimulation();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    reloadSimulation();
  });

  it("spends payday investing cash on Market trades and keeps savings separate", () => {
    actions.setMode("quick");
    actions.setSavingsPct(30);
    actions.setAutoInvest(false);
    actions.quickPayday();
    actions.quickPayday();

    const funded = getSimulationState();
    expect(funded.investingCash).toBe(2 * 70_000);
    const savings = funded.savingsBalance;

    actions.buy("ANIT", 10);
    actions.buyFund("growth-index", 20_000);
    const bought = getSimulationState();
    expect(bought.investingCash).toBe(funded.investingCash - 10 * priceOn("ANIT", bought.day) - 20_000);
    expect(bought.savingsBalance).toBe(savings);
    expect(holdings(bought).map((row) => row.id)).toEqual(["growth-index", "ANIT"]);
    expect(netWorth(bought)).toBe(bought.savingsBalance + bought.investingCash + invested(bought));

    actions.sell("ANIT", 4);
    actions.sellFund("growth-index", "all");
    const sold = getSimulationState();
    expect(sold.stockShares.ANIT).toBe(6);
    expect(sold.fundUnits["growth-index"]).toBe(0);
    expect(sold.investingCash).toBeGreaterThan(bought.investingCash);
  });

  it("saves every change so a reload sees the same state", () => {
    actions.setMode("quick");
    actions.quickPayday();
    actions.transfer("investing", 5_000);
    actions.buy("TALA", 1);
    const before = getSimulationState();

    expect(localStorage.getItem(SIM_KEY)).not.toBeNull();
    reloadSimulation();
    expect(getSimulationState()).toEqual(before);
  });

  it("ignores trades it cannot afford", () => {
    const before = getSimulationState();
    actions.buy("KAPE", 1);
    actions.buyFund("safe-saver", 10_000);
    actions.transfer("investing", 1);
    expect(getSimulationState()).toBe(before);
  });
});
