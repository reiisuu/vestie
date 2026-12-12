import { describe, expect, it } from "vitest";
import { FUND_IDS, PRESET_IDS, PRESETS } from "../data/funds.ts";
import { daysBetween, START_DATE } from "./calendar.ts";
import { priceOn } from "./prices.ts";
import {
  buildRecap,
  buy,
  buyFund,
  canAdvance,
  collectPayday,
  costBasis,
  currentDate,
  DEFAULT_PAYDAY,
  deposited,
  fundCap,
  fundTradeError,
  holdings,
  initState,
  interestEarned,
  invested,
  investingShare,
  isSimState,
  MAX_PAYDAY,
  MICRO,
  MIN_PAYDAY,
  monthlyInterest,
  monthStartsBetween,
  netWorth,
  nextDay,
  quickPayday,
  rescaleAllocation,
  savingsDelta,
  savingsUnder,
  sell,
  sellFund,
  setAutoInvest,
  setFundAmount,
  setMode,
  setPaydayAmount,
  setSavingsPct,
  setSavingsTier,
  skipToPayday,
  splitDeposit,
  splitPayday,
  sum,
  tradeError,
  transfer,
  transferError,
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
    expect(Number.isSafeInteger(state.investingCash)).toBe(true);
    expect(Number.isSafeInteger(state.savingsBalance)).toBe(true);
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
    expect(sum(lowered.allocation)).toBe(investingShare(lowered));
    expect(investingShare(lowered)).toBe(40_000);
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

  it("keeps unassigned investing money as investing cash", () => {
    let state = initState();
    state = { ...state, allocation: { "safe-saver": 40_000, "dividend-builder": 0, "growth-index": 0 } };
    state = collectPayday(skipToPayday(state));
    expect(state.savingsBalance).toBe(20_000);
    expect(state.investingCash).toBe(40_000);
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
    expect(state.investingCash).toBe(0);
    expect(state.savingsBalance).toBeGreaterThanOrEqual(3 * 20_000);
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
    expect(tradeError(state, "KAPE", 10_000, "buy")).toBe("Not enough investing cash for this order.");
  });

  it("buys and sells a single share", () => {
    const start = withCash();
    const price = priceOn("KAPE", start.day);
    const bought = buy(start, "KAPE", 1);
    expect(bought.stockShares.KAPE).toBe(1);
    expect(bought.investingCash).toBe(start.investingCash - price);
    expect(netWorth(bought)).toBe(netWorth(start));

    expect(tradeError(bought, "KAPE", 2, "sell")).toBe("You do not own that many shares.");
    const sold = sell(bought, "KAPE", 1);
    expect(sold.stockShares.KAPE).toBe(0);
    expect(sold.investingCash).toBe(start.investingCash);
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

  it("rejects v2 data and malformed v3 fields", () => {
    const state = quick(2);
    const { investingCash, ...rest } = state;
    expect(isSimState({ ...rest, version: 2, cash: investingCash })).toBe(false);
    expect(isSimState({ ...state, savingsPct: 101 })).toBe(false);
    expect(isSimState({ ...state, savingsPct: 12.5 })).toBe(false);
    expect(isSimState({ ...state, savingsTier: "crypto" })).toBe(false);
    expect(isSimState({ ...state, autoInvest: "yes" })).toBe(false);
    expect(isSimState({ ...state, savingsBalance: -1 })).toBe(false);
    expect(isSimState({ ...state, ledger: [{ kind: "payday", day: 0, amount: 100, savings: 30, investing: 60 }] })).toBe(false);
    expect(isSimState({ ...state, ledger: [{ kind: "transfer", day: 0, to: "savings", amount: 0 }] })).toBe(false);
    expect(isSimState({ ...state, ledger: [{ kind: "transfer", day: 0, to: "checking", amount: 5 }] })).toBe(false);
    expect(isSimState({ ...state, ledger: [{ kind: "fund-sell", day: 0, id: "bitcoin", amount: 5, units: 5 }] })).toBe(false);
  });
});

describe("payday split", () => {
  it("routes 0%, 100%, and an uneven 30% split, with investing taking the remainder", () => {
    expect(splitPayday(100_001, 0)).toEqual({ savings: 0, investing: 100_001 });
    expect(splitPayday(100_001, 100)).toEqual({ savings: 100_001, investing: 0 });
    expect(splitPayday(100_001, 30)).toEqual({ savings: 30_000, investing: 70_001 });
  });

  it("puts the savings share in savings and the rest in investing cash when auto-invest is off", () => {
    const state = quickPayday(setAutoInvest(initState("ev-basics", 100_001, "quick", 30), false));
    expect(state.savingsBalance).toBe(30_000);
    expect(state.investingCash).toBe(70_001);
    expect(sum(state.fundUnits)).toBe(0);
    expect(state.ledger[0]).toEqual({ kind: "payday", day: state.day, amount: 100_001, savings: 30_000, investing: 70_001 });
  });

  it("auto-invests the fund split out of the investing share only", () => {
    const start = initState("ev-basics", 100_001, "quick", 30);
    expect(sum(start.allocation)).toBe(70_001);
    const state = quickPayday(start);
    expect(state.savingsBalance).toBe(30_000);
    expect(state.investingCash).toBe(0);
    for (const id of FUND_IDS) expect(state.fundUnits[id]).toBeGreaterThan(0);
  });

  it("sends everything to savings at 100% and shrinks the fund split to fit", () => {
    const state = setSavingsPct(initState("ev-basics", DEFAULT_PAYDAY, "quick"), 100);
    expect(investingShare(state)).toBe(0);
    expect(sum(state.allocation)).toBe(0);
    const paid = quickPayday(state);
    expect(paid.savingsBalance).toBe(DEFAULT_PAYDAY);
    expect(paid.investingCash).toBe(0);
    expect(invested(paid)).toBe(0);
  });

  it("clamps the split to whole percents from 0 to 100", () => {
    const state = initState();
    expect(setSavingsPct(state, -5).savingsPct).toBe(0);
    expect(setSavingsPct(state, 250).savingsPct).toBe(100);
    expect(setSavingsPct(state, 33.6).savingsPct).toBe(34);
  });

  it("scales the savings and investing split for custom payday amounts", () => {
    for (const amount of [50_000, 250_000, 1_000_000] as const) {
      const off = quickPayday(setAutoInvest(setSavingsPct(setPaydayAmount(initState("ev-basics", DEFAULT_PAYDAY, "quick"), amount), 30), false));
      const { savings, investing } = splitPayday(amount, 30);
      expect(off.savingsBalance).toBe(savings);
      expect(off.investingCash).toBe(investing);
      expect(sum(off.fundUnits)).toBe(0);

      const on = setAutoInvest(setSavingsPct(setPaydayAmount(initState("ev-basics", DEFAULT_PAYDAY, "quick"), amount), 30), true);
      expect(sum(on.allocation)).toBeLessThanOrEqual(investingShare(on));
      const paid = quickPayday(on);
      expect(paid.savingsBalance).toBe(savings);
      expect(Math.abs(paid.investingCash + invested(paid) - investing)).toBeLessThanOrEqual(FUND_IDS.length);
      expect(sum(paid.allocation)).toBeLessThanOrEqual(investing);
    }
  });
});

describe("savings interest", () => {
  it("credits one month of interest after the 20% final tax", () => {
    expect(monthlyInterest(1_000_000, "hysa")).toBe(2_666);
    expect(monthlyInterest(1_000_000, "traditional")).toBe(166);
    expect(monthlyInterest(0, "hysa")).toBe(0);
  });

  it("finds every first-of-month passed in a jump", () => {
    expect(monthStartsBetween(0, 90)).toEqual([31, 59, 90]);
    expect(monthStartsBetween(31, 58)).toEqual([]);
  });

  it("credits interest when the calendar crosses the 1st of a month", () => {
    let state = initState();
    state = collectPayday(skipToPayday(state));
    state = collectPayday(skipToPayday(state));
    const before = state.savingsBalance;
    expect(before).toBe(40_000);
    state = skipToPayday(state);
    expect(currentDate(state)).toBe("2027-02-15");
    const credited = state.ledger.filter((entry) => entry.kind === "interest");
    expect(credited).toEqual([{ kind: "interest", day: 31, amount: monthlyInterest(before, "hysa") }]);
    expect(state.savingsBalance).toBe(before + monthlyInterest(before, "hysa"));
  });

  it("credits every month in a long quick-mode run and keeps the replay in sync", () => {
    const state = quick(12);
    const interestDays = state.ledger.filter((entry) => entry.kind === "interest").map((entry) => entry.day);
    expect(interestDays).toEqual(monthStartsBetween(31, state.day));
    expect(interestEarned(state)).toBeGreaterThan(0);
    expect(savingsUnder(state, "hysa")).toBe(state.savingsBalance);
  });

  it("compares a HYSA with a traditional bank on the same savings", () => {
    expect(savingsDelta(initState())).toBe(0);
    const hysa = quick(12);
    const bank = quick(12, setSavingsTier(initState("ev-basics", DEFAULT_PAYDAY, "quick"), "traditional"));
    expect(savingsUnder(bank, "traditional")).toBe(bank.savingsBalance);
    expect(hysa.savingsBalance).toBeGreaterThan(bank.savingsBalance);
    expect(savingsDelta(hysa)).toBe(hysa.savingsBalance - bank.savingsBalance);
    expect(savingsDelta(bank)).toBe(savingsDelta(hysa));
    expect(buildRecap(hysa).savingsDelta).toBe(savingsDelta(hysa));
  });
});

describe("transfers", () => {
  it("moves money both ways without changing net worth", () => {
    const start = withCash();
    const out = transfer(start, "investing", 10_000);
    expect(out.savingsBalance).toBe(start.savingsBalance - 10_000);
    expect(out.investingCash).toBe(start.investingCash + 10_000);
    expect(netWorth(out)).toBe(netWorth(start));
    const back = transfer(out, "savings", 10_000);
    expect(back.savingsBalance).toBe(start.savingsBalance);
    expect(back.investingCash).toBe(start.investingCash);
  });

  it("refuses bad amounts and overdrafts", () => {
    const state = withCash(1);
    for (const amount of [0, -1, 1.5, Number.NaN]) {
      expect(transferError(state, "investing", amount)).not.toBeNull();
      expect(transfer(state, "investing", amount)).toBe(state);
    }
    expect(transferError(state, "investing", state.savingsBalance + 1)).toBe("Not enough in savings.");
    expect(transferError(state, "savings", state.investingCash + 1)).toBe("Not enough investing cash.");
  });

  it("keeps the HYSA replay in sync after transfers", () => {
    let state = quick(3);
    state = transfer(state, "investing", 5_000);
    state = quick(3, state);
    state = transfer(state, "savings", 1_000);
    state = quick(2, state);
    expect(savingsUnder(state, "hysa")).toBe(state.savingsBalance);
  });
});

describe("fund trading", () => {
  it("buys and sells a fund by peso amount from investing cash", () => {
    const start = withCash();
    const price = priceOn("growth-index", start.day);
    const bought = buyFund(start, "growth-index", 10_000);
    expect(bought.investingCash).toBe(start.investingCash - 10_000);
    expect(bought.fundUnits["growth-index"]).toBe(unitsFor(10_000, price));
    expect(netWorth(start) - netWorth(bought)).toBeLessThanOrEqual(1);

    const sold = sellFund(bought, "growth-index", "all");
    expect(sold.fundUnits["growth-index"]).toBe(0);
    expect(sold.investingCash).toBe(bought.investingCash + unitValue(bought.fundUnits["growth-index"], price));
    expect(holdings(sold)).toEqual([]);
  });

  it("sells part of a position and lowers the cost basis in proportion", () => {
    const bought = buyFund(withCash(), "dividend-builder", 20_000);
    const half = sellFund(bought, "dividend-builder", 10_000);
    expect(half.fundUnits["dividend-builder"]).toBeGreaterThan(0);
    expect(half.fundUnits["dividend-builder"]).toBeLessThan(bought.fundUnits["dividend-builder"]);
    const cost = costBasis(half.ledger)["dividend-builder"];
    expect(Math.abs(cost - 10_000)).toBeLessThanOrEqual(1);
  });

  it("refuses unknown funds, tiny orders, overdrafts, and oversells", () => {
    const state = withCash(1);
    expect(fundTradeError(state, "bitcoin", 10_000, "buy")).toBe("Unknown fund.");
    expect(fundTradeError(state, "safe-saver", 50, "buy")).not.toBeNull();
    expect(fundTradeError(state, "safe-saver", state.investingCash + 100, "buy")).toBe("Not enough investing cash for this order.");
    expect(fundTradeError(state, "safe-saver", 10_000, "sell")).toBe("You do not hold that much of this fund.");
    expect(fundTradeError(state, "safe-saver", "all", "sell")).toBe("You do not hold this fund.");
    expect(buyFund(state, "safe-saver", 50)).toBe(state);
    expect(sellFund(state, "safe-saver", "all")).toBe(state);
  });
});

describe("REIT trading", () => {
  it("trades REITs with investing cash and reports them as REIT holdings", () => {
    const start = withCash();
    const bought = buy(start, "ANIT", 5);
    expect(bought.investingCash).toBe(start.investingCash - 5 * priceOn("ANIT", start.day));
    expect(holdings(bought).find((row) => row.id === "ANIT")?.kind).toBe("reit");
    expect(sell(bought, "ANIT", 5).investingCash).toBe(start.investingCash);
  });
});

describe("net worth", () => {
  it("adds savings, investing cash, and holdings, and the replay matches every wallet", () => {
    let state = quick(4);
    state = transfer(state, "investing", 3_000);
    state = buyFund(buy(state, "TALA", 1), "safe-saver", 1_000);
    state = quick(2, state);
    expect(netWorth(state)).toBe(state.savingsBalance + state.investingCash + invested(state));
    const last = valueSeries(state).at(-1);
    expect(last?.savings).toBe(state.savingsBalance);
    expect(last?.investingCash).toBe(state.investingCash);
    expect(last?.invested).toBe(invested(state));
    expect(last?.total).toBe(netWorth(state));
    expect(isSimState(state)).toBe(true);
  });
});
