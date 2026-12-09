import { describe, expect, it } from "vitest";
import { FUND_IDS, PRESET_IDS, PRESETS } from "../data/funds.ts";
import { daysBetween, START_DATE } from "./calendar.ts";
import { priceOn } from "./prices.ts";
import {
  buildRecap,
  buy,
  canAdvance,
  collectPayday,
  currentDate,
  DEFAULT_PAYDAY,
  deposited,
  fundCap,
  initState,
  isSimState,
  MAX_PAYDAY,
  MICRO,
  MIN_PAYDAY,
  netWorth,
  nextDay,
  quickPayday,
  rescaleAllocation,
  sell,
  setFundAmount,
  setMode,
  setPaydayAmount,
  skipToPayday,
  splitDeposit,
  sum,
  tradeError,
  unitsFor,
  unitValue,
  valueSeries,
  type SimState,
} from "./simulate.ts";

function quick(paydays: number, state: SimState = initState("ev-basics", DEFAULT_PAYDAY, "quick")): SimState {
  let next = state;
  for (let i = 0; i < paydays; i++) next = quickPayday(next);
  return next;
}

/** A quick-mode run with cash left over, so trades can be tested. */
function withCash(paydays = 3): SimState {
  const state = initState("ev-basics", DEFAULT_PAYDAY, "quick");
  return quick(paydays, { ...state, allocation: { "safe-saver": 0, "dividend-builder": 0, "growth-index": 0 } });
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
      expect(sum(splitDeposit(DEFAULT_PAYDAY, PRESETS[preset].percentages))).toBe(DEFAULT_PAYDAY);
    }
  });
});

describe("fixed-point fund units", () => {
  it("values ₱333.33 bought at ₱97.13 within one centavo", () => {
    const units = unitsFor(33333, 9713);
    expect(Number.isSafeInteger(units)).toBe(true);
    expect(Math.abs(unitValue(units, 9713) - 33333)).toBeLessThanOrEqual(1);
  });

  it("rounds units down so a purchase never creates money", () => {
    for (const [amount, price] of [
      [1, 3],
      [100, 7],
      [33333, 9713],
      [20_000_000, 101],
    ] as const) {
      expect(unitValue(unitsFor(amount, price), price)).toBeLessThanOrEqual(amount);
    }
  });

  it("keeps every value a safe integer after 1,000 paydays of the maximum amount", () => {
    let state = initState("ev-basics", MAX_PAYDAY, "quick");
    state = quick(1000, state);
    for (const id of FUND_IDS) expect(Number.isSafeInteger(state.fundUnits[id])).toBe(true);
    expect(Number.isSafeInteger(state.cash)).toBe(true);
    expect(Number.isSafeInteger(netWorth(state))).toBe(true);
    expect(deposited(state)).toBe(1000 * MAX_PAYDAY);
    expect(isSimState(state)).toBe(true);
  });

  it("uses BigInt so products beyond MAX_SAFE_INTEGER stay exact", () => {
    const microUnits = 9_000_000_000_000;
    const price = 987_654;
    expect(microUnits * price).toBeGreaterThan(Number.MAX_SAFE_INTEGER);
    const expected = Number((BigInt(microUnits) * BigInt(price) + BigInt(MICRO / 2)) / BigInt(MICRO));
    expect(unitValue(microUnits, price)).toBe(expected);
    expect(unitsFor(Number.MAX_SAFE_INTEGER, 1)).toBe(Number.MAX_SAFE_INTEGER * MICRO);
  });
});

describe("allocation", () => {
  const payday = 100_000;
  const allocation = { "safe-saver": 30_000, "dividend-builder": 20_000, "growth-index": 10_000 };

  it("changes one fund without touching the others", () => {
    const next = setFundAmount(allocation, "growth-index", 25_000, payday);
    expect(next).toEqual({ "safe-saver": 30_000, "dividend-builder": 20_000, "growth-index": 25_000 });
  });

  it("clamps to what is left of the payday", () => {
    expect(fundCap(allocation, "growth-index", payday)).toBe(50_000);
    expect(setFundAmount(allocation, "growth-index", 90_000, payday)["growth-index"]).toBe(50_000);
    expect(setFundAmount(allocation, "growth-index", -5, payday)["growth-index"]).toBe(0);
    expect(setFundAmount(allocation, "growth-index", Number.NaN, payday)["growth-index"]).toBe(0);
    const full = setFundAmount(allocation, "safe-saver", 999_999, payday);
    expect(sum(full)).toBe(payday);
  });

  it("rescales proportionally when the payday drops below the split", () => {
    const rescaled = rescaleAllocation({ "safe-saver": 33_333, "dividend-builder": 33_333, "growth-index": 33_334 }, 50_000);
    expect(sum(rescaled)).toBe(50_000);
    expect(rescaled["safe-saver"]).toBe(16_666);
    expect(rescaled["dividend-builder"]).toBe(16_666);
    expect(rescaled["growth-index"]).toBe(16_668);
  });

  it("keeps the split when it still fits", () => {
    expect(rescaleAllocation(allocation, 70_000)).toBe(allocation);
  });

  it("clamps the payday amount between ₱500 and ₱200,000", () => {
    const state = initState();
    expect(setPaydayAmount(state, 1).paydayAmount).toBe(MIN_PAYDAY);
    expect(setPaydayAmount(state, 10 ** 12).paydayAmount).toBe(MAX_PAYDAY);
    const lowered = setPaydayAmount(state, MIN_PAYDAY);
    expect(sum(lowered.allocation)).toBe(MIN_PAYDAY);
  });
});

describe("realistic mode", () => {
  it("starts on the fixed start date with no money", () => {
    const state = initState();
    expect(currentDate(state)).toBe(START_DATE);
    expect(netWorth(state)).toBe(0);
    expect(collectPayday(state)).toBe(state);
  });

  it("only allows collecting on a payday, and only once", () => {
    let state = skipToPayday(initState());
    expect(currentDate(state)).toBe("2027-01-15");
    expect(canAdvance(state)).toBe(false);
    expect(nextDay(state)).toBe(state);

    state = collectPayday(state);
    expect(deposited(state)).toBe(DEFAULT_PAYDAY);
    expect(collectPayday(state)).toBe(state);
    expect(canAdvance(state)).toBe(true);

    state = collectPayday(skipToPayday(state));
    expect(currentDate(state)).toBe("2027-01-30");
    expect(deposited(state)).toBe(2 * DEFAULT_PAYDAY);
  });

  it("moves one day at a time", () => {
    const state = nextDay(nextDay(initState()));
    expect(currentDate(state)).toBe("2027-01-03");
  });

  it("keeps unassigned money as cash", () => {
    let state = initState();
    state = { ...state, allocation: { "safe-saver": 40_000, "dividend-builder": 0, "growth-index": 0 } };
    state = collectPayday(skipToPayday(state));
    expect(state.cash).toBe(60_000);
    expect(state.fundUnits["safe-saver"]).toBeGreaterThan(0);
  });

  it("refuses quick paydays", () => {
    const state = initState();
    expect(quickPayday(state)).toBe(state);
  });
});

describe("quick mode", () => {
  it("moves one month and deposits one payday per click", () => {
    const state = quick(3);
    expect(currentDate(state)).toBe("2027-04-01");
    expect(deposited(state)).toBe(3 * DEFAULT_PAYDAY);
    expect(state.cash).toBe(0);
  });

  it("can switch modes without losing money", () => {
    const state = setMode(quick(2), "realistic");
    expect(deposited(state)).toBe(2 * DEFAULT_PAYDAY);
    expect(currentDate(skipToPayday(state))).toBe("2027-03-15");
  });

  it("gives the same output for the same input", () => {
    expect(quick(12)).toEqual(quick(12));
  });
});

describe("trades", () => {
  it("refuses share counts that are not whole numbers of at least 1", () => {
    const state = withCash();
    for (const shares of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(tradeError(state, "KAPE", shares, "buy")).not.toBeNull();
      expect(buy(state, "KAPE", shares)).toBe(state);
    }
  });

  it("refuses unknown tickers and orders larger than cash", () => {
    const state = withCash(1);
    expect(tradeError(state, "BDO", 1, "buy")).not.toBeNull();
    expect(tradeError(state, "KAPE", 10_000, "buy")).toBe("Not enough cash for this order.");
  });

  it("buys and sells a single share", () => {
    const start = withCash();
    const price = priceOn("KAPE", start.day);
    const bought = buy(start, "KAPE", 1);
    expect(bought.stockShares.KAPE).toBe(1);
    expect(bought.cash).toBe(start.cash - price);
    expect(netWorth(bought)).toBe(netWorth(start));

    expect(tradeError(bought, "KAPE", 2, "sell")).toBe("You do not own that many shares.");
    const sold = sell(bought, "KAPE", 1);
    expect(sold.stockShares.KAPE).toBe(0);
    expect(sold.cash).toBe(start.cash);
  });

  it("reports the best performer and replays the ledger", () => {
    const state = quick(6, buy(withCash(), "MINA", 10));
    const recap = buildRecap(state);
    expect(recap.paydays).toBe(9);
    expect(recap.best).not.toBeNull();
    const series = valueSeries(state);
    expect(series).toHaveLength(state.day + 1);
    expect(series.at(-1)?.total).toBe(netWorth(state));
    expect(daysBetween(START_DATE, currentDate(state))).toBe(state.day);
  });
});

describe("isSimState", () => {
  it("accepts a real run", () => {
    expect(isSimState(quick(3))).toBe(true);
  });

  it("rejects unsafe or negative units and bad shapes", () => {
    const state = quick(2);
    expect(isSimState({ ...state, fundUnits: { ...state.fundUnits, "safe-saver": -1 } })).toBe(false);
    expect(isSimState({ ...state, fundUnits: { ...state.fundUnits, "safe-saver": 2 ** 60 } })).toBe(false);
    expect(isSimState({ ...state, stockShares: { ...state.stockShares, KAPE: 1.5 } })).toBe(false);
    expect(isSimState({ ...state, stockShares: { ...state.stockShares, BDO: 1 } })).toBe(false);
    expect(isSimState({ ...state, allocation: { ...state.allocation, "safe-saver": state.paydayAmount } })).toBe(false);
    expect(isSimState({ ...state, version: 1 })).toBe(false);
    expect(isSimState({ ...state, startDate: "2027-02-30" })).toBe(false);
    expect(isSimState({ ...state, ledger: [{ kind: "buy", day: 0, ticker: "KAPE", shares: 0, price: 100 }] })).toBe(false);
  });
});
