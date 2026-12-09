import type { AssetId } from "./assets.ts";

export interface NewsEvent {
  id: string;
  headline: string;
  body: string;
  /** Extra one-month return per asset as a decimal (-0.05 = -5%). */
  effects: Partial<Record<AssetId, number>>;
}

/** Simulated headlines for learning. They are scenarios, not real news. */
export const EVENTS: readonly NewsEvent[] = [
  {
    id: "bsp-hold",
    headline: "BSP keeps interest rates steady",
    body: "The central bank holds its policy rate. Markets shrug, and steady savers keep earning as planned.",
    effects: {},
  },
  {
    id: "gdp-beat",
    headline: "PSEi rallies on a strong GDP report",
    body: "The economy grew faster than expected. Investors bid up the biggest listed companies.",
    effects: { "growth-index": 0.04, "dividend-builder": 0.01 },
  },
  {
    id: "bsp-hike",
    headline: "BSP raises its policy rate by 0.25 points",
    body: "Higher rates make borrowing pricier. Stocks and REITs dip as investors rethink what future profits are worth.",
    effects: { "growth-index": -0.03, "dividend-builder": -0.02 },
  },
  {
    id: "reit-dividends",
    headline: "REITs announce higher dividends",
    body: "Office and mall occupancy improved, so property trusts pay out more cash to unitholders.",
    effects: { "dividend-builder": 0.02 },
  },
  {
    id: "global-selloff",
    headline: "Global selloff hits Asian markets",
    body: "A scare abroad drags markets down everywhere. Diversified and safe holdings cushion the fall.",
    effects: { "growth-index": -0.06, "dividend-builder": -0.02 },
  },
  {
    id: "inflation-cools",
    headline: "Inflation cools back into the target range",
    body: "Prices rise more slowly. Investors expect rate cuts, which lifts stocks and REITs.",
    effects: { "growth-index": 0.02, "dividend-builder": 0.015 },
  },
  {
    id: "typhoon",
    headline: "Typhoon disrupts supply chains",
    body: "Damage to roads and ports hurts company earnings for a while. Markets dip, then recover over time.",
    effects: { "growth-index": -0.02, "dividend-builder": -0.01 },
  },
  {
    id: "mp2-dividend",
    headline: "Pag-IBIG declares its yearly MP2 dividend",
    body: "MP2-style savers get their steady, pre-declared return. No drama, just compounding.",
    effects: {},
  },
  {
    id: "foreign-inflows",
    headline: "Foreign funds return to the PSE",
    body: "Overseas investors buy Philippine stocks again, pushing the index up.",
    effects: { "growth-index": 0.03 },
  },
  {
    id: "holiday-spending",
    headline: "Holiday spending lifts retail earnings",
    body: "Busy malls and strong remittances boost company profits at year end.",
    effects: { "growth-index": 0.015, "dividend-builder": 0.01 },
  },
];

/** Event id for each month of the year (index 0 is month 1). `null` is a quiet month. */
const SCHEDULE: readonly (string | null)[] = [
  "bsp-hold",
  "gdp-beat",
  null,
  "bsp-hike",
  "reit-dividends",
  "global-selloff",
  null,
  "inflation-cools",
  "typhoon",
  "mp2-dividend",
  "foreign-inflows",
  "holiday-spending",
];

export function eventForMonth(month: number): NewsEvent | null {
  if (month < 1) return null;
  const id = SCHEDULE[(month - 1) % SCHEDULE.length];
  return EVENTS.find((event) => event.id === id) ?? null;
}

export function eventById(id: string | null): NewsEvent | null {
  if (id === null) return null;
  return EVENTS.find((event) => event.id === id) ?? null;
}
