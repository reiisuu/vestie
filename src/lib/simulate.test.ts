import { describe, expect, it } from "vitest";
import { DEPOSIT, PRESET_IDS, PRESETS } from "../data/assets.ts";
import {
  advanceMonth,
  buildRecap,
  growBalances,
  initState,
  isSimState,
  monthlyRate,
  setAllocation,
  splitDeposit,
  sum,
  type SimState,
} from "./simulate.ts";
import { loadSim, saveSim, SIM_KEY, type KeyValueStore } from "./storage.ts";

function memoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

function run(months: number, state: SimState = initState()): SimState {
  let next = state;
  for (let i = 0; i < months; i++) next = advanceMonth(next);
  return next;
}

describe("splitDeposit", () => {
  it("splits 33/33/34 of ₱1,000.00 exactly", () => {
    const split = splitDeposit(100000, { "safe-saver": 33, "dividend-builder": 33, "growth-index": 34 });
    expect(split).toEqual({ "safe-saver": 33000, "dividend-builder": 33000, "growth-index": 34000 });
    expect(sum(split)).toBe(100000);
  });

  it("puts the leftover centavo in growth-index when the split is uneven", () => {
    const split = splitDeposit(100001, { "safe-saver": 33, "dividend-builder": 33, "growth-index": 34 });
    expect(split).toEqual({ "safe-saver": 33000, "dividend-builder": 33000, "growth-index": 34001 });
    expect(sum(split)).toBe(100001);
  });

  it("always sums to the deposit for every preset", () => {
    for (const preset of PRESET_IDS) {
      expect(sum(splitDeposit(DEPOSIT, PRESETS[preset].allocation))).toBe(DEPOSIT);
    }
  });
});

describe("advanceMonth", () => {
  it("adds exactly ₱1,000.00 deposited per payday", () => {
    const one = advanceMonth(initState());
    expect(one.month).toBe(1);
    expect(sum(one.depositedByAsset)).toBe(DEPOSIT);

    const five = run(5);
    expect(five.month).toBe(5);
    expect(sum(five.depositedByAsset)).toBe(5 * DEPOSIT);
    expect(five.history).toHaveLength(5);
    expect(five.history.at(-1)?.deposited).toBe(5 * DEPOSIT);
  });

  it("keeps every amount a whole number of centavos", () => {
    const state = run(24, initState("diversified"));
    for (const point of state.history) {
      for (const value of Object.values(point.balances)) expect(Number.isSafeInteger(value)).toBe(true);
    }
  });

  it("gives the same output for the same input", () => {
    expect(run(12, initState("diversified"))).toEqual(run(12, initState("diversified")));
  });
});

describe("growBalances", () => {
  it("changes only the assets an event targets", () => {
    const balances = { "safe-saver": 500000, "dividend-builder": 500000, "growth-index": 500000 };
    const base = growBalances(balances);
    const shocked = growBalances(balances, { "growth-index": -0.06 });

    expect(shocked["safe-saver"]).toBe(base["safe-saver"]);
    expect(shocked["dividend-builder"]).toBe(base["dividend-builder"]);
    expect(shocked["growth-index"]).toBe(
      Math.round(500000 * (1 + monthlyRate(0.09) - 0.06)),
    );
  });
});

describe("setAllocation", () => {
  it("keeps the total at 100", () => {
    const next = setAllocation(PRESETS.diversified.allocation, "growth-index", 55);
    expect(next["growth-index"]).toBe(55);
    expect(next["safe-saver"] + next["dividend-builder"] + next["growth-index"]).toBe(100);
  });

  it("splits the rest evenly when the other two are zero", () => {
    const next = setAllocation(PRESETS["safe-saver"].allocation, "safe-saver", 41);
    expect(next).toEqual({ "safe-saver": 41, "dividend-builder": 29, "growth-index": 30 });
  });
});

describe("buildRecap", () => {
  it("reports deposits, value, and gain", () => {
    const recap = buildRecap(run(5));
    expect(recap.months).toBe(5);
    expect(recap.deposited).toBe(5 * DEPOSIT);
    expect(recap.gain).toBe(recap.value - recap.deposited);
    expect(recap.bestAsset).not.toBeNull();
  });

  it("has no best asset before the first payday", () => {
    expect(buildRecap(initState()).bestAsset).toBeNull();
  });
});

describe("storage", () => {
  it("round-trips a saved state", () => {
    const store = memoryStore();
    const state = run(3);
    expect(saveSim(state, store)).toBe(true);
    expect(loadSim(initState(), store)).toEqual(state);
  });

  it("falls back to the initial state on corrupt JSON", () => {
    const fallback = initState();
    expect(loadSim(fallback, memoryStore({ [SIM_KEY]: "{not json" }))).toBe(fallback);
  });

  it("falls back when the saved shape is wrong", () => {
    const fallback = initState();
    const bad = JSON.stringify({ ...run(2), allocation: { "safe-saver": 90 } });
    expect(loadSim(fallback, memoryStore({ [SIM_KEY]: bad }))).toBe(fallback);
    expect(isSimState(JSON.parse(bad))).toBe(false);
  });

  it("falls back when no storage is available", () => {
    const fallback = initState();
    expect(loadSim(fallback, null)).toBe(fallback);
  });

  it("reports a failed write instead of throwing", () => {
    const full: KeyValueStore = {
      ...memoryStore(),
      setItem: () => {
        throw new DOMException("full", "QuotaExceededError");
      },
    };
    expect(saveSim(initState(), full)).toBe(false);
  });
});
