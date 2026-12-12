import { describe, expect, it } from "vitest";
import { FUND_IDS } from "../data/funds.ts";
import { TICKERS } from "../data/stocks.ts";
import { instrumentPath, resolveInstrument } from "./instruments.ts";

describe("resolveInstrument", () => {
  it("resolves funds only by their exact lowercase id", () => {
    expect(resolveInstrument("growth-index")).toEqual({ kind: "fund", id: "growth-index", path: "/market/growth-index" });
    expect(resolveInstrument("GROWTH-INDEX")).toBeNull();
  });

  it("resolves stocks and REITs in any case", () => {
    expect(resolveInstrument("ANIT")).toEqual({ kind: "stock", ticker: "ANIT", path: "/market/ANIT" });
    expect(resolveInstrument("anit")).toEqual({ kind: "stock", ticker: "ANIT", path: "/market/ANIT" });
  });

  it("returns null for anything unknown", () => {
    for (const param of ["", "BDO", "bitcoin", "safe saver", "/market/KAPE"]) expect(resolveInstrument(param)).toBeNull();
  });
});

describe("instrumentPath", () => {
  it("round-trips every fund and ticker through the route parameter", () => {
    for (const id of FUND_IDS) {
      const path = instrumentPath(id);
      expect(resolveInstrument(path.replace("/market/", ""))).toEqual({ kind: "fund", id, path });
    }
    for (const ticker of TICKERS) {
      const path = instrumentPath(ticker);
      expect(resolveInstrument(path.replace("/market/", ""))).toEqual({ kind: "stock", ticker, path });
    }
  });
});
