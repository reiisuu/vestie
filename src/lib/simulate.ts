import { FUND_IDS, FUNDS, DEFAULT_PRESET, PRESET_IDS, PRESETS, isFundId, type FundId, type FundPercentages, type PresetId } from "../data/funds.ts";
import { isTicker, STOCKS, TICKERS, type Ticker } from "../data/stocks.ts";
import { dateForDay, daysBetween, firstOfNextMonth, isPayday, nextPaydayAfter, START_DATE } from "./calendar.ts";
import { priceOn } from "./prices.ts";

/** Fund holdings are stored in micro-units: 1 unit = 1,000,000 micro-units. */
export const MICRO = 1_000_000;
const MICRO_BIG = BigInt(MICRO);

export const MIN_PAYDAY = 50_000;
export const MAX_PAYDAY = 20_000_000;
export const DEFAULT_PAYDAY = 100_000;

export type Mode = "realistic" | "quick";
/** Centavos per fund. */
export type FundAmounts = Record<FundId, number>;
export type ShareCounts = Record<Ticker, number>;

export type LedgerEntry =
  | { kind: "payday"; day: number; amount: number }
  | { kind: "fund"; day: number; id: FundId; amount: number; units: number }
  | { kind: "buy" | "sell"; day: number; ticker: Ticker; shares: number; price: number };

export interface Snapshot {
  day: number;
  netWorth: number;
  deposited: number;
}

export interface SimState {
  version: 2;
  mode: Mode;
  day: number;
  startDate: string;
  paydayAmount: number;
  /** How much of each payday moves into each fund, in centavos. The rest stays as cash. */
  allocation: FundAmounts;
  cash: number;
  /** Micro-units held per fund. */
  fundUnits: FundAmounts;
  stockShares: ShareCounts;
  /** Day index of the last collected payday, so a payday can only be collected once. */
  lastPaydayDay: number | null;
  ledger: LedgerEntry[];
  history: Snapshot[];
}

function emptyFunds(): FundAmounts {
  return { "safe-saver": 0, "dividend-builder": 0, "growth-index": 0 };
}

function emptyShares(): ShareCounts {
  return Object.fromEntries(TICKERS.map((ticker) => [ticker, 0])) as ShareCounts;
}

export function sum(amounts: Record<string, number>): number {
  return Object.values(amounts).reduce((total, value) => total + value, 0);
}

// ---------- Fixed-point fund units ----------

/** Micro-units bought with `centavos` at `unitPrice` centavos per unit, rounded down. */
export function unitsFor(centavos: number, unitPrice: number): number {
  return Number((BigInt(centavos) * MICRO_BIG) / BigInt(unitPrice));
}

/** Value in centavos of `microUnits` at `unitPrice`, rounded to the nearest centavo. */
export function unitValue(microUnits: number, unitPrice: number): number {
  const product = BigInt(microUnits) * BigInt(unitPrice);
  return Number((product + MICRO_BIG / 2n) / MICRO_BIG);
}

// ---------- Allocation ----------

/** Splits a centavo amount by percentages. The last fund takes the rounding remainder, so the parts add up to `deposit`. */
export function splitDeposit(deposit: number, percentages: FundPercentages): FundAmounts {
  const safe = Math.floor((deposit * percentages["safe-saver"]) / 100);
  const dividend = Math.floor((deposit * percentages["dividend-builder"]) / 100);
  return { "safe-saver": safe, "dividend-builder": dividend, "growth-index": deposit - safe - dividend };
}

export function presetAllocation(preset: PresetId, paydayAmount: number): FundAmounts {
  return splitDeposit(paydayAmount, PRESETS[preset].percentages);
}

export function presetForAllocation(allocation: FundAmounts, paydayAmount: number): PresetId | null {
  return (
    PRESET_IDS.find((preset) => {
      const target = presetAllocation(preset, paydayAmount);
      return FUND_IDS.every((id) => target[id] === allocation[id]);
    }) ?? null
  );
}

/** The most `id` can take without the split going over the payday. */
export function fundCap(allocation: FundAmounts, id: FundId, paydayAmount: number): number {
  const others = FUND_IDS.reduce((total, other) => (other === id ? total : total + allocation[other]), 0);
  return Math.max(0, paydayAmount - others);
}

/** Sets one fund's amount without touching the others, clamped to 0 through the remaining payday. */
export function setFundAmount(allocation: FundAmounts, id: FundId, amount: number, paydayAmount: number): FundAmounts {
  const wanted = Number.isFinite(amount) ? Math.round(amount) : 0;
  const clamped = Math.min(fundCap(allocation, id, paydayAmount), Math.max(0, wanted));
  return { ...allocation, [id]: clamped };
}

/** Shrinks the split proportionally when it no longer fits in the payday. The last funded bucket takes the remainder. */
export function rescaleAllocation(allocation: FundAmounts, paydayAmount: number): FundAmounts {
  const total = sum(allocation);
  if (total <= paydayAmount) return allocation;
  const funded = FUND_IDS.filter((id) => allocation[id] > 0);
  const next = emptyFunds();
  let used = 0;
  funded.forEach((id, index) => {
    if (index === funded.length - 1) {
      next[id] = paydayAmount - used;
    } else {
      next[id] = Math.floor((allocation[id] * paydayAmount) / total);
      used += next[id];
    }
  });
  return next;
}

export function clampPayday(amount: number): number {
  if (!Number.isFinite(amount)) return DEFAULT_PAYDAY;
  return Math.min(MAX_PAYDAY, Math.max(MIN_PAYDAY, Math.round(amount)));
}

// ---------- State ----------

function snapshot(state: SimState): SimState {
  const point: Snapshot = { day: state.day, netWorth: netWorth(state), deposited: deposited(state) };
  const last = state.history.at(-1);
  const history = last?.day === state.day ? [...state.history.slice(0, -1), point] : [...state.history, point];
  return { ...state, history };
}

export function initState(
  preset: PresetId = DEFAULT_PRESET,
  paydayAmount: number = DEFAULT_PAYDAY,
  mode: Mode = "realistic",
): SimState {
  const payday = clampPayday(paydayAmount);
  return snapshot({
    version: 2,
    mode,
    day: 0,
    startDate: START_DATE,
    paydayAmount: payday,
    allocation: presetAllocation(preset, payday),
    cash: 0,
    fundUnits: emptyFunds(),
    stockShares: emptyShares(),
    lastPaydayDay: null,
    ledger: [],
    history: [],
  });
}

export function currentDate(state: SimState): string {
  return dateForDay(state.day, state.startDate);
}

export function setMode(state: SimState, mode: Mode): SimState {
  return { ...state, mode };
}

export function setPaydayAmount(state: SimState, amount: number): SimState {
  const paydayAmount = clampPayday(amount);
  return { ...state, paydayAmount, allocation: rescaleAllocation(state.allocation, paydayAmount) };
}

export function setAllocation(state: SimState, id: FundId, amount: number): SimState {
  return { ...state, allocation: setFundAmount(state.allocation, id, amount, state.paydayAmount) };
}

export function applyPreset(state: SimState, preset: PresetId): SimState {
  return { ...state, allocation: presetAllocation(preset, state.paydayAmount) };
}

/** Adds the payday to cash, then moves each fund's share of it into that fund at today's price. */
function deposit(state: SimState): SimState {
  const day = state.day;
  const ledger: LedgerEntry[] = [...state.ledger, { kind: "payday", day, amount: state.paydayAmount }];
  let cash = state.cash + state.paydayAmount;
  const fundUnits = { ...state.fundUnits };

  for (const id of FUND_IDS) {
    const amount = state.allocation[id];
    if (amount <= 0) continue;
    const units = unitsFor(amount, priceOn(id, day));
    fundUnits[id] += units;
    cash -= amount;
    ledger.push({ kind: "fund", day, id, amount, units });
  }

  return snapshot({ ...state, cash, fundUnits, ledger, lastPaydayDay: day });
}

export function hasUncollectedPayday(state: SimState): boolean {
  return state.mode === "realistic" && isPayday(currentDate(state)) && state.lastPaydayDay !== state.day;
}

export function canCollectPayday(state: SimState): boolean {
  return hasUncollectedPayday(state);
}

export function collectPayday(state: SimState): SimState {
  return canCollectPayday(state) ? deposit(state) : state;
}

/** Moving on is blocked until today's payday is collected, so a payday is never skipped by accident. */
export function canAdvance(state: SimState): boolean {
  return state.mode === "realistic" && !hasUncollectedPayday(state);
}

export function nextDay(state: SimState): SimState {
  return canAdvance(state) ? snapshot({ ...state, day: state.day + 1 }) : state;
}

export function nextPaydayDate(state: SimState): string {
  return nextPaydayAfter(currentDate(state));
}

export function skipToPayday(state: SimState): SimState {
  if (!canAdvance(state)) return state;
  return snapshot({ ...state, day: daysBetween(state.startDate, nextPaydayDate(state)) });
}

/** Quick mode: jump to the first of next month and deposit one payday. */
export function quickPayday(state: SimState): SimState {
  if (state.mode !== "quick") return state;
  const day = daysBetween(state.startDate, firstOfNextMonth(currentDate(state)));
  return deposit({ ...state, day });
}

// ---------- Trading ----------

export type TradeSide = "buy" | "sell";

export function isValidShareCount(shares: number): boolean {
  return Number.isSafeInteger(shares) && shares >= 1;
}

/** Why a trade is not allowed, or `null` when it is. */
export function tradeError(state: SimState, ticker: string, shares: number, side: TradeSide): string | null {
  if (!isTicker(ticker)) return "Unknown stock.";
  if (!isValidShareCount(shares)) return "Enter a whole number of shares, starting at 1.";
  const total = shares * priceOn(ticker, state.day);
  if (!Number.isSafeInteger(total)) return "That order is too large.";
  if (side === "buy" && total > state.cash) return "Not enough cash for this order.";
  if (side === "sell" && shares > state.stockShares[ticker]) return "You do not own that many shares.";
  return null;
}

function trade(state: SimState, ticker: string, shares: number, side: TradeSide): SimState {
  if (tradeError(state, ticker, shares, side) !== null || !isTicker(ticker)) return state;
  const price = priceOn(ticker, state.day);
  const total = shares * price;
  const sign = side === "buy" ? 1 : -1;
  return snapshot({
    ...state,
    cash: state.cash - sign * total,
    stockShares: { ...state.stockShares, [ticker]: state.stockShares[ticker] + sign * shares },
    ledger: [...state.ledger, { kind: side, day: state.day, ticker, shares, price }],
  });
}

export function buy(state: SimState, ticker: string, shares: number): SimState {
  return trade(state, ticker, shares, "buy");
}

export function sell(state: SimState, ticker: string, shares: number): SimState {
  return trade(state, ticker, shares, "sell");
}

// ---------- Values ----------

export function fundValue(state: SimState, id: FundId, day: number = state.day): number {
  return unitValue(state.fundUnits[id], priceOn(id, day));
}

export function stockValue(state: SimState, ticker: Ticker, day: number = state.day): number {
  return state.stockShares[ticker] * priceOn(ticker, day);
}

export function fundsTotal(state: SimState): number {
  return FUND_IDS.reduce((total, id) => total + fundValue(state, id), 0);
}

export function stocksTotal(state: SimState): number {
  return TICKERS.reduce((total, ticker) => total + stockValue(state, ticker), 0);
}

export function invested(state: SimState): number {
  return fundsTotal(state) + stocksTotal(state);
}

export function netWorth(state: SimState): number {
  return state.cash + invested(state);
}

export function deposited(state: SimState): number {
  return state.ledger.reduce((total, entry) => (entry.kind === "payday" ? total + entry.amount : total), 0);
}

export function paydaysCollected(state: SimState): number {
  return state.ledger.filter((entry) => entry.kind === "payday").length;
}

export interface Holding {
  id: FundId | Ticker;
  kind: "fund" | "stock";
  name: string;
  /** Micro-units for funds, shares for stocks. */
  quantity: number;
  value: number;
  cost: number;
  gain: number;
}

/** Cost basis per holding. Stock sales reduce the cost at the average price paid. */
export function costBasis(ledger: readonly LedgerEntry[]): Record<FundId | Ticker, number> {
  const cost = { ...emptyFunds(), ...emptyShares() } as Record<FundId | Ticker, number>;
  const shares = emptyShares();
  for (const entry of ledger) {
    if (entry.kind === "fund") cost[entry.id] += entry.amount;
    if (entry.kind === "buy") {
      cost[entry.ticker] += entry.shares * entry.price;
      shares[entry.ticker] += entry.shares;
    }
    if (entry.kind === "sell") {
      const held = shares[entry.ticker];
      const removed = held === 0 ? 0 : Math.round((cost[entry.ticker] * entry.shares) / held);
      cost[entry.ticker] -= removed;
      shares[entry.ticker] = held - entry.shares;
    }
  }
  return cost;
}

export function holdings(state: SimState): Holding[] {
  const cost = costBasis(state.ledger);
  const funds: Holding[] = FUND_IDS.filter((id) => state.fundUnits[id] > 0).map((id) => {
    const value = fundValue(state, id);
    return { id, kind: "fund", name: FUNDS[id].name, quantity: state.fundUnits[id], value, cost: cost[id], gain: value - cost[id] };
  });
  const stocks: Holding[] = TICKERS.filter((ticker) => state.stockShares[ticker] > 0).map((ticker) => {
    const value = stockValue(state, ticker);
    return {
      id: ticker,
      kind: "stock",
      name: STOCKS[ticker].name,
      quantity: state.stockShares[ticker],
      value,
      cost: cost[ticker],
      gain: value - cost[ticker],
    };
  });
  return [...funds, ...stocks];
}

export interface Recap {
  days: number;
  date: string;
  paydays: number;
  deposited: number;
  netWorth: number;
  gain: number;
  gainPct: number;
  best: { id: FundId | Ticker; name: string; gainPct: number } | null;
}

export function buildRecap(state: SimState): Recap {
  const total = deposited(state);
  const worth = netWorth(state);
  const gain = worth - total;
  let best: Recap["best"] = null;
  for (const holding of holdings(state)) {
    if (holding.cost <= 0) continue;
    const pct = (holding.gain / holding.cost) * 100;
    if (best === null || pct > best.gainPct) best = { id: holding.id, name: holding.name, gainPct: pct };
  }
  return {
    days: state.day,
    date: currentDate(state),
    paydays: paydaysCollected(state),
    deposited: total,
    netWorth: worth,
    gain,
    gainPct: total === 0 ? 0 : (gain / total) * 100,
    best,
  };
}

export interface ValuePoint {
  day: number;
  cash: number;
  deposited: number;
  stocks: number;
  total: number;
  "safe-saver": number;
  "dividend-builder": number;
  "growth-index": number;
}

/** Rebuilds daily values by replaying the ledger, so daily history never has to be stored. */
export function valueSeries(state: SimState, fromDay = 0, toDay = state.day): ValuePoint[] {
  const points: ValuePoint[] = [];
  const units = emptyFunds();
  const shares = emptyShares();
  let cash = 0;
  let paid = 0;
  let cursor = 0;
  const ledger = state.ledger;

  for (let day = 0; day <= toDay; day++) {
    while (cursor < ledger.length && (ledger[cursor] as LedgerEntry).day === day) {
      const entry = ledger[cursor] as LedgerEntry;
      if (entry.kind === "payday") {
        cash += entry.amount;
        paid += entry.amount;
      } else if (entry.kind === "fund") {
        cash -= entry.amount;
        units[entry.id] += entry.units;
      } else {
        const sign = entry.kind === "buy" ? 1 : -1;
        cash -= sign * entry.shares * entry.price;
        shares[entry.ticker] += sign * entry.shares;
      }
      cursor++;
    }
    if (day < fromDay) continue;

    const safe = unitValue(units["safe-saver"], priceOn("safe-saver", day));
    const dividend = unitValue(units["dividend-builder"], priceOn("dividend-builder", day));
    const growth = unitValue(units["growth-index"], priceOn("growth-index", day));
    let stocks = 0;
    for (const ticker of TICKERS) if (shares[ticker] > 0) stocks += shares[ticker] * priceOn(ticker, day);
    points.push({
      day,
      cash,
      deposited: paid,
      stocks,
      "safe-saver": safe,
      "dividend-builder": dividend,
      "growth-index": growth,
      total: cash + safe + dividend + growth + stocks,
    });
  }
  return points;
}

// ---------- Validation ----------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isFundAmounts(value: unknown): value is FundAmounts {
  return isRecord(value) && FUND_IDS.every((id) => isCount(value[id]));
}

function isShareCounts(value: unknown): value is ShareCounts {
  return (
    isRecord(value) &&
    Object.keys(value).every(isTicker) &&
    TICKERS.every((ticker) => isCount(value[ticker]))
  );
}

function isLedgerEntry(value: unknown): value is LedgerEntry {
  if (!isRecord(value) || !isCount(value.day)) return false;
  switch (value.kind) {
    case "payday":
      return isCount(value.amount);
    case "fund":
      return isFundId(value.id) && isCount(value.amount) && isCount(value.units);
    case "buy":
    case "sell":
      return isTicker(value.ticker) && isValidShareCount(value.shares as number) && isCount(value.price);
    default:
      return false;
  }
}

function isSnapshot(value: unknown): value is Snapshot {
  return isRecord(value) && isCount(value.day) && Number.isSafeInteger(value.netWorth) && isCount(value.deposited);
}

export function isSimState(value: unknown): value is SimState {
  if (!isRecord(value)) return false;
  return (
    value.version === 2 &&
    (value.mode === "realistic" || value.mode === "quick") &&
    isCount(value.day) &&
    value.startDate === START_DATE &&
    isCount(value.paydayAmount) &&
    (value.paydayAmount as number) >= MIN_PAYDAY &&
    (value.paydayAmount as number) <= MAX_PAYDAY &&
    isFundAmounts(value.allocation) &&
    sum(value.allocation) <= (value.paydayAmount as number) &&
    isCount(value.cash) &&
    isFundAmounts(value.fundUnits) &&
    isShareCounts(value.stockShares) &&
    (value.lastPaydayDay === null || (isCount(value.lastPaydayDay) && value.lastPaydayDay <= (value.day as number))) &&
    Array.isArray(value.ledger) &&
    value.ledger.every(isLedgerEntry) &&
    Array.isArray(value.history) &&
    value.history.every(isSnapshot)
  );
}
