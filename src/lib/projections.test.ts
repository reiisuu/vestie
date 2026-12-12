import { describe, expect, it } from "vitest";
import { FINAL_TAX_BPS, SAVINGS_TIERS } from "../data/savings.ts";
import { DEFAULT_PROJECTION_INPUTS, netYearlyMultiplier, projectCashflows } from "./projections.ts";

describe("netYearlyMultiplier", () => {
  it("applies the 20% final tax to the gross rate", () => {
    const hysa = SAVINGS_TIERS.hysa.rateBps / 10_000;
    expect(netYearlyMultiplier(SAVINGS_TIERS.hysa.rateBps)).toBeCloseTo(1 + hysa * (1 - FINAL_TAX_BPS / 10_000), 10);
  });
});

describe("projectCashflows", () => {
  it("matches a fixed 5-year scenario with known yearly steps", () => {
    const series = projectCashflows({
      starting: 0,
      yearlyContribution: 1_200_000, // ₱12,000 / year
      savingsPct: 25,
      portfolioReturnPct: 10,
      years: 5,
      hysaRateBps: 400,
      traditionalRateBps: 25,
    });

    expect(series.years).toHaveLength(6);
    expect(series.years[0]).toEqual({ year: 0, portfolio: 0, hysa: 0, traditional: 0, deposited: 0 });

    // Year 1: +₱9,000 invest → 10%, +₱3,000 savings → HYSA/bank net rates
    const y1Invest = Math.round(900_000 * 1.1);
    const y1Hysa = Math.round(300_000 * netYearlyMultiplier(400));
    const y1Bank = Math.round(300_000 * netYearlyMultiplier(25));
    expect(series.years[1]).toEqual({
      year: 1,
      portfolio: y1Invest,
      hysa: y1Hysa,
      traditional: y1Bank,
      deposited: 1_200_000,
    });

    expect(series.final.year).toBe(5);
    expect(series.final.deposited).toBe(5 * 1_200_000);
    expect(series.final.portfolio).toBeGreaterThan(series.final.hysa);
    expect(series.final.hysa).toBeGreaterThan(series.final.traditional);
  });

  it("splits the starting amount and never mutates defaults when called with empties", () => {
    const series = projectCashflows({
      starting: 100_000,
      yearlyContribution: 0,
      savingsPct: 40,
      portfolioReturnPct: 0,
      years: 1,
    });
    expect(series.years[0]?.portfolio).toBe(60_000);
    expect(series.years[0]?.hysa).toBe(40_000);
    expect(series.final.portfolio).toBe(60_000);
    expect(DEFAULT_PROJECTION_INPUTS.years).toBe(5);
  });
});
