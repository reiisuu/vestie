import { daysBetween, START_DATE } from "../lib/calendar.ts";
import { FUNDS, isFundId, type FundId } from "./funds.ts";
import { isTicker, STOCKS, type Sector, type Ticker } from "./stocks.ts";

export type InstrumentId = FundId | Ticker;

export interface MarketEvent {
  id: string;
  /** UTC "YYYY-MM-DD". Events before the start date shape the price history; later ones repeat every cycle. */
  date: string;
  headline: string;
  body: string;
  /** One-day price shock per instrument as a decimal (-0.05 = -5%). */
  effects: Partial<Record<InstrumentId, number>>;
}

/** Simulated headlines for learning. They are scenarios, not real news. */
export const EVENTS: readonly MarketEvent[] = [
  {
    id: "2026-bsp-cut",
    date: "2026-02-19",
    headline: "BSP Trims Its Policy Rate",
    body: "The central bank lowers rates by a quarter point. Property stocks and REITs rise as home loans get cheaper.",
    effects: { BHAY: 0.04, "dividend-builder": 0.02, BAYN: -0.01, ANIT: 0.03, TALA: 0.025 },
  },
  {
    id: "2026-gold-rally",
    date: "2026-04-08",
    headline: "Gold Hits a Record High",
    body: "World gold prices jump on global uncertainty. Mining shares lead the local market.",
    effects: { MINA: 0.09 },
  },
  {
    id: "2026-typhoon",
    date: "2026-07-23",
    headline: "Typhoon Damages Farms in Northern Luzon",
    body: "Crop losses and closed roads hurt farm and logistics companies. Analysts expect a recovery within months.",
    effects: { BUKD: -0.07, LUZR: -0.04, "growth-index": -0.01 },
  },
  {
    id: "2026-telco-5g",
    date: "2026-09-14",
    headline: "Islas Digital Expands Its 5G Network",
    body: "The telco switches on 2,000 new cell sites. Investors expect more data subscribers next year.",
    effects: { ISLA: 0.05 },
  },
  {
    id: "2026-holiday-sales",
    date: "2026-12-10",
    headline: "Holiday Sales Beat Expectations",
    body: "Remittances and bonuses fill provincial stores. Retailers and coffee sellers report strong December sales.",
    effects: { SAYA: 0.05, KAPE: 0.03, "growth-index": 0.01 },
  },
  {
    id: "bsp-hold",
    date: "2027-01-07",
    headline: "BSP Keeps Interest Rates Steady",
    body: "The central bank holds its policy rate. Markets barely move, and steady savers keep earning as planned.",
    effects: {},
  },
  {
    id: "kape-export",
    date: "2027-01-21",
    headline: "Kape Republic Signs an Export Deal",
    body: "A Japanese chain agrees to sell Kape Republic's canned coffee. The deal could double its overseas sales.",
    effects: { KAPE: 0.08 },
  },
  {
    id: "gdp-beat",
    date: "2027-02-11",
    headline: "PSEi Rallies on a Strong GDP Report",
    body: "The economy grew faster than expected. Investors buy the largest listed companies and banks.",
    effects: { "growth-index": 0.03, BAYN: 0.04, DAGT: 0.03, "dividend-builder": 0.01 },
  },
  {
    id: "solar-auction",
    date: "2027-03-04",
    headline: "Araw Solar Wins a Government Power Auction",
    body: "The company secures a 20-year contract for a new solar farm in Iloilo. Its shares jump on the news.",
    effects: { ARAW: 0.12 },
  },
  {
    id: "bsp-hike",
    date: "2027-04-15",
    headline: "BSP Raises Its Policy Rate by 0.25 Points",
    body: "Higher rates make borrowing more expensive. Property stocks and REITs fall, while banks earn more on loans.",
    effects: { "growth-index": -0.02, "dividend-builder": -0.03, BHAY: -0.05, BAYN: 0.02, ANIT: -0.04, TALA: -0.03 },
  },
  {
    id: "reit-dividends",
    date: "2027-05-13",
    headline: "REITs Announce Higher Dividends",
    body: "Office and mall occupancy improved, so property trusts pay more cash to their unitholders.",
    effects: { "dividend-builder": 0.02, BHAY: 0.02, ANIT: 0.04, TALA: 0.03 },
  },
  {
    id: "global-selloff",
    date: "2027-06-17",
    headline: "Global Selloff Hits Asian Markets",
    body: "A scare abroad drags markets down everywhere. Diversified and safe holdings soften the fall.",
    effects: { "growth-index": -0.05, "dividend-builder": -0.02, BAYN: -0.06, ISLA: -0.04, DAGT: -0.05, MINA: 0.03 },
  },
  {
    id: "fuel-spike",
    date: "2027-07-08",
    headline: "Fuel Prices Climb for a Fifth Week",
    body: "Higher diesel costs squeeze transport and logistics companies. Commuters and shippers feel the pinch.",
    effects: { LUZR: -0.06, DAGT: -0.02 },
  },
  {
    id: "inflation-cools",
    date: "2027-08-05",
    headline: "Inflation Cools Back Into the Target Range",
    body: "Prices rise more slowly. Investors expect rate cuts, which lifts stocks and REITs.",
    effects: { "growth-index": 0.02, "dividend-builder": 0.015, BHAY: 0.03, SAYA: 0.02, ANIT: 0.02, TALA: 0.02 },
  },
  {
    id: "typhoon",
    date: "2027-09-16",
    headline: "Typhoon Disrupts Supply Chains",
    body: "Damage to roads and ports hurts company earnings for a while. Markets dip, then recover over time.",
    effects: { "growth-index": -0.02, BUKD: -0.08, LUZR: -0.05, SAYA: -0.02 },
  },
  {
    id: "mp2-dividend",
    date: "2027-10-07",
    headline: "Pag-IBIG Declares Its Yearly MP2 Dividend",
    body: "MP2-style savers receive their steady, pre-declared return. There is no drama, only compounding.",
    effects: { "safe-saver": 0.002 },
  },
  {
    id: "foreign-inflows",
    date: "2027-11-04",
    headline: "Foreign Funds Return to the PSE",
    body: "Overseas investors buy Philippine stocks again, pushing the index and large holding firms higher.",
    effects: { "growth-index": 0.03, DAGT: 0.04, BAYN: 0.03 },
  },
  {
    id: "holiday-spending",
    date: "2027-12-09",
    headline: "Holiday Spending Lifts Retail Earnings",
    body: "Busy stores and strong remittances boost company profits at year end.",
    effects: { "growth-index": 0.015, SAYA: 0.06, KAPE: 0.03 },
  },
  {
    id: "gold-slump",
    date: "2028-01-20",
    headline: "Gold Prices Slide as the Dollar Strengthens",
    body: "Mining shares fall sharply. A single-stock bet can lose a lot in one day.",
    effects: { MINA: -0.11 },
  },
  {
    id: "telco-outage",
    date: "2028-03-09",
    headline: "Islas Digital Fixes a Nationwide Outage",
    body: "A six-hour network outage angers subscribers. The regulator asks the telco for a full report.",
    effects: { ISLA: -0.06 },
  },
  {
    id: "harvest",
    date: "2028-04-20",
    headline: "Record Rice Harvest in Mindanao",
    body: "Good weather lifts farm output. Bukid Agri raises its earnings forecast.",
    effects: { BUKD: 0.09 },
  },
  {
    id: "rail-expansion",
    date: "2028-06-15",
    headline: "LuzRail Opens a New Freight Line",
    body: "The new line links Subic port to Clark. LuzRail expects faster deliveries and lower fuel costs.",
    effects: { LUZR: 0.08, "growth-index": 0.005 },
  },
  {
    id: "bank-fraud",
    date: "2028-08-10",
    headline: "Bayanihan Bank Reports an Online Fraud Loss",
    body: "Scammers stole funds from some customer accounts. The bank promises refunds and tighter security.",
    effects: { BAYN: -0.07 },
  },
  {
    id: "home-loans",
    date: "2028-10-12",
    headline: "Pag-IBIG Housing Loans Hit a Record",
    body: "More families take out home loans. Affordable housing developers lead the property sector.",
    effects: { BHAY: 0.06, "dividend-builder": 0.01 },
  },
  {
    id: "solar-delay",
    date: "2028-11-16",
    headline: "Araw Solar Delays a Project by Six Months",
    body: "Permit problems push back a new solar farm. Growth stocks can drop quickly when plans slip.",
    effects: { ARAW: -0.1 },
  },
];

/** Events repeat on this cycle after the first two simulated years. */
export const EVENT_CYCLE_DAYS = 730;

interface ScheduledEvent {
  event: MarketEvent;
  dayIndex: number;
}

const SCHEDULE: readonly ScheduledEvent[] = EVENTS.map((event) => ({
  event,
  dayIndex: daysBetween(START_DATE, event.date),
}));

const BY_DAY = new Map<number, MarketEvent[]>();
for (const { event, dayIndex } of SCHEDULE) {
  BY_DAY.set(dayIndex, [...(BY_DAY.get(dayIndex) ?? []), event]);
}

/** Events that happen on a simulated day. Day 0 is the start date; negative days are price history. */
export function eventsOnDay(dayIndex: number): readonly MarketEvent[] {
  const key = dayIndex < EVENT_CYCLE_DAYS ? dayIndex : dayIndex % EVENT_CYCLE_DAYS;
  return BY_DAY.get(key) ?? [];
}

export interface EventOccurrence {
  event: MarketEvent;
  dayIndex: number;
}

/** Every event from `fromDay` to `toDay` inclusive, newest first. */
export function eventsBetween(fromDay: number, toDay: number): EventOccurrence[] {
  const found: EventOccurrence[] = [];
  for (let day = toDay; day >= fromDay; day--) {
    for (const event of eventsOnDay(day)) found.push({ event, dayIndex: day });
  }
  return found;
}

export function eventById(id: string): MarketEvent | null {
  return EVENTS.find((event) => event.id === id) ?? null;
}

export interface EventTags {
  tickers: Ticker[];
  funds: FundId[];
  sectors: Sector[];
}

export function eventTags(event: MarketEvent): EventTags {
  const ids = Object.keys(event.effects);
  const tickers = ids.filter(isTicker);
  const funds = ids.filter(isFundId);
  const sectors = [...new Set(tickers.map((ticker) => STOCKS[ticker].sector))];
  return { tickers, funds, sectors };
}

export function instrumentName(id: InstrumentId): string {
  return isFundId(id) ? FUNDS[id].name : STOCKS[id].name;
}
