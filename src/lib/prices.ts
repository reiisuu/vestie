import { eventsOnDay, type InstrumentId } from "../data/events.ts";
import { FUNDS, isFundId } from "../data/funds.ts";
import { STOCKS } from "../data/stocks.ts";
import { START_DATE, weekday } from "./calendar.ts";
import { hashSeed, mulberry32, normal } from "./random.ts";

/** Days of price history before the simulation starts. */
export const HISTORY_DAYS = 365;
const TRADING_DAYS_PER_YEAR = 252;
const START_WEEKDAY = weekday(START_DATE);

interface Params {
  basePrice: number;
  drift: number;
  volatility: number;
}

function params(id: InstrumentId): Params {
  return isFundId(id) ? FUNDS[id] : STOCKS[id];
}

interface Series {
  /** Cumulative log-return, index 0 is day `-HISTORY_DAYS`. */
  logs: number[];
  rand: () => number;
}

const cache = new Map<InstrumentId, Series>();

function isTradingDay(dayIndex: number): boolean {
  const day = (((START_WEEKDAY + dayIndex) % 7) + 7) % 7;
  return day >= 1 && day <= 5;
}

function series(id: InstrumentId, upToDay: number): number[] {
  let entry = cache.get(id);
  if (!entry) {
    entry = { logs: [0], rand: mulberry32(hashSeed(id)) };
    cache.set(id, entry);
  }
  const { drift, volatility } = params(id);
  const mu = drift / TRADING_DAYS_PER_YEAR;
  const sigma = volatility / Math.sqrt(TRADING_DAYS_PER_YEAR);
  const target = Math.max(upToDay, 0) + HISTORY_DAYS;

  while (entry.logs.length <= target) {
    const dayIndex = entry.logs.length - HISTORY_DAYS;
    let step = 0;
    if (isTradingDay(dayIndex)) step = mu - (sigma * sigma) / 2 + sigma * normal(entry.rand);
    for (const event of eventsOnDay(dayIndex)) {
      const shock = event.effects[id];
      if (shock !== undefined) step += Math.log1p(shock);
    }
    entry.logs.push((entry.logs.at(-1) ?? 0) + step);
  }
  return entry.logs;
}

/** Closing price in whole centavos on a simulated day. Day 0 equals the instrument's base price. */
export function priceOn(id: InstrumentId, dayIndex: number): number {
  const day = Math.max(Math.trunc(dayIndex), -HISTORY_DAYS);
  const logs = series(id, day);
  const level = logs[day + HISTORY_DAYS] ?? 0;
  const origin = logs[HISTORY_DAYS] ?? 0;
  return Math.max(1, Math.round(params(id).basePrice * Math.exp(level - origin)));
}

export interface DayStats {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/** Open, high, low, close, and volume for a day. Derived from the closes, so it is deterministic too. */
export function dayStats(id: InstrumentId, dayIndex: number): DayStats {
  const close = priceOn(id, dayIndex);
  const open = priceOn(id, dayIndex - 1);
  const rand = mulberry32(hashSeed(`${id}:${dayIndex}`));
  const spread = params(id).volatility / 40;
  const high = Math.round(Math.max(open, close) * (1 + rand() * spread));
  const low = Math.max(1, Math.round(Math.min(open, close) * (1 - rand() * spread)));
  const traded = isTradingDay(dayIndex);
  const volume = traded ? Math.round(200_000 + rand() * 4_800_000) : 0;
  return { open, high: traded ? high : close, low: traded ? low : close, close, volume };
}

export interface PricePoint {
  day: number;
  price: number;
}

export function priceRange(id: InstrumentId, fromDay: number, toDay: number): PricePoint[] {
  const points: PricePoint[] = [];
  for (let day = Math.max(fromDay, -HISTORY_DAYS); day <= toDay; day++) points.push({ day, price: priceOn(id, day) });
  return points;
}

/** The latest weekday on or before `dayIndex`. Prices only move on weekdays. */
export function lastTradingDay(dayIndex: number): number {
  let day = dayIndex;
  while (!isTradingDay(day)) day--;
  return day;
}

/** Change of the latest close against the close before it, in centavos and percent. */
export function dailyChange(id: InstrumentId, dayIndex: number): { amount: number; pct: number } {
  const today = lastTradingDay(dayIndex);
  const before = priceOn(id, lastTradingDay(today - 1));
  const amount = priceOn(id, today) - before;
  return { amount, pct: (amount / before) * 100 };
}

/** Change from `fromDay` to `toDay` as a percentage. */
export function changePct(id: InstrumentId, fromDay: number, toDay: number): number {
  const from = priceOn(id, fromDay);
  return ((priceOn(id, toDay) - from) / from) * 100;
}
