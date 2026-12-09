import { describe, expect, it } from "vitest";
import { FUND_IDS, FUNDS } from "../data/funds.ts";
import { STOCKS, TICKERS } from "../data/stocks.ts";
import { dailyChange, dayStats, HISTORY_DAYS, lastTradingDay, priceOn, priceRange } from "./prices.ts";
import { hashSeed, mulberry32, normal } from "./random.ts";

const IDS = [...FUND_IDS, ...TICKERS];

describe("random", () => {
  it("repeats the same sequence for the same seed", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 20; i++) expect(a()).toBe(b());
  });

  it("produces normal samples centered near zero", () => {
    const rand = mulberry32(hashSeed("normal"));
    let total = 0;
    for (let i = 0; i < 5000; i++) total += normal(rand);
    expect(Math.abs(total / 5000)).toBeLessThan(0.05);
  });
});

describe("prices", () => {
  it("starts every instrument at its base price on day 0", () => {
    for (const id of FUND_IDS) expect(priceOn(id, 0)).toBe(FUNDS[id].basePrice);
    for (const ticker of TICKERS) expect(priceOn(ticker, 0)).toBe(STOCKS[ticker].basePrice);
  });

  it("returns positive whole centavos for history and the future", () => {
    for (const id of IDS) {
      for (const day of [-HISTORY_DAYS, -100, 1, 365, 2000]) {
        const price = priceOn(id, day);
        expect(Number.isSafeInteger(price)).toBe(true);
        expect(price).toBeGreaterThan(0);
      }
    }
  });

  it("is deterministic regardless of the order prices are requested", () => {
    const late = priceOn("KAPE", 900);
    const early = priceOn("KAPE", 10);
    expect(priceOn("KAPE", 900)).toBe(late);
    expect(priceOn("KAPE", 10)).toBe(early);
    expect(priceRange("ARAW", 0, 30)).toEqual(priceRange("ARAW", 0, 30));
  });

  it("does not move on weekends without news", () => {
    expect(priceOn("BAYN", 1)).toBe(priceOn("BAYN", 0));
    expect(priceOn("BAYN", 2)).toBe(priceOn("BAYN", 0));
    expect(lastTradingDay(2)).toBe(0);
  });

  it("derives consistent daily stats", () => {
    const stats = dayStats("MINA", 3);
    expect(stats.high).toBeGreaterThanOrEqual(Math.max(stats.open, stats.close));
    expect(stats.low).toBeLessThanOrEqual(Math.min(stats.open, stats.close));
    expect(stats.volume).toBeGreaterThan(0);
    expect(dayStats("MINA", 3)).toEqual(stats);
    expect(Number.isFinite(dailyChange("MINA", 3).pct)).toBe(true);
  });
});
