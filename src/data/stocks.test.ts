import { describe, expect, it } from "vitest";
import { EVENTS, eventsOnDay, eventTags, EVENT_CYCLE_DAYS } from "./events.ts";
import { PSE_SYMBOLS } from "./pse-symbols.ts";
import { SECTORS, STOCKS, TICKERS } from "./stocks.ts";
import { daysBetween, parseIso, START_DATE } from "../lib/calendar.ts";

describe("fictional stocks", () => {
  it("marks every company as fictional", () => {
    for (const ticker of TICKERS) expect(STOCKS[ticker].isFictional).toBe(true);
  });

  it("never reuses a real PSE ticker", () => {
    const real = new Set(PSE_SYMBOLS);
    expect(real.size).toBeGreaterThan(250);
    const collisions = TICKERS.filter((ticker) => real.has(ticker));
    expect(collisions).toEqual([]);
  });

  it("adds the ANIT and TALA REITs without reusing a real PSE symbol", () => {
    const real = new Set<string>(PSE_SYMBOLS);
    for (const ticker of ["ANIT", "TALA"] as const) {
      expect(TICKERS).toContain(ticker);
      expect(STOCKS[ticker].sector).toBe("REIT");
      expect(real.has(ticker)).toBe(false);
    }
    expect(TICKERS.filter((ticker) => STOCKS[ticker].sector === "REIT")).toEqual(["ANIT", "TALA"]);
  });

  it("has unique tickers that match their keys", () => {
    expect(new Set(TICKERS).size).toBe(TICKERS.length);
    expect(TICKERS).toHaveLength(12);
    for (const ticker of TICKERS) expect(STOCKS[ticker].ticker).toBe(ticker);
  });

  it("uses PSE sectors and sensible numbers", () => {
    for (const ticker of TICKERS) {
      const stock = STOCKS[ticker];
      expect(SECTORS).toContain(stock.sector);
      expect(Number.isSafeInteger(stock.basePrice) && stock.basePrice > 0).toBe(true);
      expect(stock.eps).toBeGreaterThan(0);
      expect(Number.isSafeInteger(stock.basePrice * stock.sharesOutstanding)).toBe(true);
    }
  });

  it("has no board lot field", () => {
    for (const ticker of TICKERS) expect(Object.keys(STOCKS[ticker])).not.toContain("boardLot");
  });
});

describe("events", () => {
  it("has valid unique dates and ids", () => {
    expect(new Set(EVENTS.map((event) => event.id)).size).toBe(EVENTS.length);
    for (const event of EVENTS) expect(parseIso(event.date), event.id).not.toBeNull();
  });

  it("tags events with their tickers and sectors", () => {
    const event = EVENTS.find((item) => item.id === "kape-export");
    expect(event).toBeDefined();
    if (!event) return;
    expect(eventTags(event)).toEqual({ tickers: ["KAPE"], funds: [], sectors: ["Industrial"] });
  });

  it("repeats on a cycle after the first two years", () => {
    const day = daysBetween(START_DATE, "2027-01-21");
    expect(eventsOnDay(day).map((event) => event.id)).toEqual(["kape-export"]);
    expect(eventsOnDay(day + EVENT_CYCLE_DAYS)).toEqual(eventsOnDay(day));
  });
});
