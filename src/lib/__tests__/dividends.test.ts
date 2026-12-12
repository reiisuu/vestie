import { describe, expect, it } from "vitest";
import { DIVIDEND_TAX_BPS, dividendGross, dividendPolicy, withholdDividendTax } from "../../data/dividends.ts";
import {
  buildRecap,
  buy,
  buyFund,
  canCollectPayday,
  collectPayday,
  dividendsEarned,
  initState,
  isSimState,
  MICRO,
  nextDay,
  quantityBeforeDay,
  setMode,
  transfer,
  type SimState,
} from "../simulate.ts";

function jumpTo(state: SimState, day: number): SimState {
  let next = state.mode === "realistic" ? state : setMode(state, "realistic");
  let guard = 0;
  while (next.day < day) {
    if (canCollectPayday(next)) next = collectPayday(next);
    const advanced = nextDay(next);
    if (advanced.day === next.day) throw new Error(`cannot advance from day ${next.day}`);
    next = advanced;
    if (++guard > 10_000) throw new Error(`jumpTo stalled at day ${next.day}`);
  }
  return next;
}

function fundedBrokerage(): SimState {
  const state = initState("ev-basics", 500_000, "realistic");
  return {
    ...state,
    autoInvest: false,
    allocation: { "safe-saver": 0, "dividend-builder": 0, "growth-index": 0 },
    bankBalance: 0,
    investingCash: 1_000_000,
    lastPaydayDay: state.day,
    history: [{ day: state.day, netWorth: 1_000_000, deposited: 0 }],
  };
}

describe("Philippine cash dividends", () => {
  it("uses 10% final withholding tax (1000 bps) with integer centavo math", () => {
    expect(DIVIDEND_TAX_BPS).toBe(1_000);
    const gross = dividendGross("ANIT", 50, 120);
    expect(gross).toBe(6_000);
    const { tax, net } = withholdDividendTax(gross);
    expect(tax).toBe(600);
    expect(net).toBe(5_400);
  });

  it("pays holders who bought before the Ex-Dividend Date into Brokerage Buying Power", () => {
    const policy = dividendPolicy("ANIT")!;
    let state = fundedBrokerage();
    state = buy(state, "ANIT", 50);
    expect(state.day).toBeLessThan(policy.firstExDay);
    const cashBefore = state.investingCash;
    state = jumpTo(state, policy.firstExDay + policy.payoutLagDays);
    expect(state.ledger.find((row) => row.kind === "dividend" && row.id === "ANIT")).toEqual({
      kind: "dividend",
      day: policy.firstExDay + policy.payoutLagDays,
      id: "ANIT",
      quantity: 50,
      gross: 6_000,
      tax: 600,
      net: 5_400,
    });
    expect(state.investingCash).toBe(cashBefore + 5_400);
    expect(dividendsEarned(state)).toBe(5_400);
    expect(buildRecap(state).dividendsEarned).toBe(5_400);
    expect(isSimState(state)).toBe(true);
  });

  it("does not pay buyers who purchase on or after the Ex-Dividend Date", () => {
    const policy = dividendPolicy("ANIT")!;
    let state = fundedBrokerage();
    state = jumpTo(state, policy.firstExDay);
    state = buy(state, "ANIT", 50);
    expect(quantityBeforeDay(state.ledger, "ANIT", policy.firstExDay)).toBe(0);
    const cashBefore = state.investingCash;
    state = jumpTo(state, policy.firstExDay + policy.payoutLagDays);
    expect(state.ledger.some((row) => row.kind === "dividend" && row.id === "ANIT")).toBe(false);
    expect(state.investingCash).toBe(cashBefore);
    expect(dividendsEarned(state)).toBe(0);
    expect(buildRecap(state).dividendsEarned).toBe(0);
  });

  it("credits fund dividends using micro-unit integer math and ledger totals", () => {
    const policy = dividendPolicy("dividend-builder")!;
    let state = fundedBrokerage();
    state = buyFund(state, "dividend-builder", 100_000);
    const units = state.fundUnits["dividend-builder"];
    const gross = dividendGross("dividend-builder", units, policy.dividendPerShareCentavos);
    expect(gross).toBe(Number((BigInt(units) * BigInt(policy.dividendPerShareCentavos)) / BigInt(MICRO)));
    const { tax, net } = withholdDividendTax(gross);
    const cashAfterBuy = state.investingCash;
    state = jumpTo(state, policy.firstExDay + policy.payoutLagDays);
    expect(state.ledger.find((row) => row.kind === "dividend" && row.id === "dividend-builder")).toMatchObject({
      kind: "dividend",
      id: "dividend-builder",
      quantity: units,
      gross,
      tax,
      net,
    });
    expect(state.investingCash).toBe(cashAfterBuy + net);
    expect(dividendsEarned(state)).toBe(net);
  });

  it("credits net dividend after bank→investing funding", () => {
    let state = fundedBrokerage();
    state = { ...state, bankBalance: 500_000, investingCash: 0 };
    state = transfer(state, "bank", "investing", 500_000);
    state = buy(state, "BAYN", 10);
    const policy = dividendPolicy("BAYN")!;
    state = jumpTo(state, policy.firstExDay + policy.payoutLagDays);
    const entry = state.ledger.find((row) => row.kind === "dividend" && row.id === "BAYN");
    expect(entry?.kind).toBe("dividend");
    if (entry?.kind === "dividend") {
      expect(entry.net).toBe(entry.gross - entry.tax);
      expect(entry.tax).toBe(Math.floor((entry.gross * DIVIDEND_TAX_BPS) / 10_000));
    }
  });
});
