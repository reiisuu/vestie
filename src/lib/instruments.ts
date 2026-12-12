import type { InstrumentId } from "../data/events.ts";
import { isFundId, type FundId } from "../data/funds.ts";
import { isTicker, type Ticker } from "../data/stocks.ts";

export type ResolvedInstrument = { kind: "fund"; id: FundId; path: string } | { kind: "stock"; ticker: Ticker; path: string };

/** Funds live at their lowercase id, stocks and REITs at their uppercase ticker. */
export function instrumentPath(id: InstrumentId): string {
  return `/market/${id}`;
}

/**
 * Resolves a `/market/:ticker` parameter. Fund ids are checked first and only in their exact lowercase form,
 * so a fund never goes through the uppercase ticker lookup.
 */
export function resolveInstrument(param: string): ResolvedInstrument | null {
  if (isFundId(param)) return { kind: "fund", id: param, path: instrumentPath(param) };
  const ticker = param.toUpperCase();
  if (isTicker(ticker)) return { kind: "stock", ticker, path: instrumentPath(ticker) };
  return null;
}
