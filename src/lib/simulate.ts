import { FUND_IDS, FUNDS, DEFAULT_PRESET, PRESET_IDS, PRESETS, isFundId, type FundId, type FundPercentages, type PresetId } from "../data/funds.ts";
import { DEFAULT_SAVINGS_TIER, FINAL_TAX_BPS, isSavingsTier, SAVINGS_TIERS, type SavingsTier } from "../data/savings.ts";
import { isTicker, STOCKS, TICKERS, type Ticker } from "../data/stocks.ts";
import { dateForDay, daysBetween, firstOfNextMonth, isPayday, nextPaydayAfter, START_DATE } from "./calendar.ts";
import { priceOn } from "./prices.ts";

/** Fund holdings are stored in micro-units: 1 unit = 1,000,000 micro-units. */
export const MICRO = 1_000_000;
const MICRO_BIG = BigInt(MICRO);

export const MIN_PAYDAY = 50_000;
export const MAX_PAYDAY = 20_000_000;
export const DEFAULT_PAYDAY = 100_000;
export const DEFAULT_SAVINGS_PCT = 20;
/** Smallest fund order, in centavos (₱1). */
export const MIN_FUND_ORDER = 100;

export type Mode = "realistic" | "quick";
export type Wallet = "savings" | "investing";
/** Centavos per fund. */
export type FundAmounts = Record<FundId, number>;
export type ShareCounts = Record<Ticker, number>;

export type LedgerEntry =
  | { kind: "payday"; day: number; amount: number; savings: number; investing: number }
  | { kind: "interest"; day: number; amount: number }
  | { kind: "transfer"; day: number; to: Wallet; amount: number }
  | { kind: "fund"; day: number; id: FundId; amount: number; units: number }
  | { kind: "fund-sell"; day: number; id: FundId; amount: number; units: number }
  | { kind: "buy" | "sell"; day: number; ticker: Ticker; shares: number; price: number };

export interface Snapshot {
  day: number;
  netWorth: number;
  deposited: number;
}

export interface SimState {
  version: 3;
  mode: Mode;
  day: number;
  startDate: string;
  paydayAmount: number;
  /** Whole percent of each payday that goes to savings. The rest goes to investing cash. */
  savingsPct: number;
  savingsTier: SavingsTier;
  /** When on, `allocation` moves part of each investing share straight into funds. */
  autoInvest: boolean;
  /** How much of each payday's investing share moves into each fund, in centavos. */
  allocation: FundAmounts;
  savingsBalance: number;
  /** Buying power shared by the Sandbox and the Market. */
  investingCash: number;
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

// ---------- Payday split ----------

export function clampSavingsPct(pct: number): number {
  if (!Number.isFinite(pct)) return DEFAULT_SAVINGS_PCT;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

/** Splits a payday into its savings and investing parts. Investing takes the rounding remainder. */
export function splitPayday(amount: number, savingsPct: number): { savings: number; investing: number } {
  const savings = Math.floor((amount * savingsPct) / 100);
  return { savings, investing: amount - savings };
}

/** The part of each payday that goes to investing cash. */
export function investingShare(state: Pick<SimState, "paydayAmount" | "savingsPct">): number {
  return splitPayday(state.paydayAmount, state.savingsPct).investing;
}

// ---------- Allocation ----------

/** Splits a centavo amount by percentages. The last fund takes the rounding remainder, so the parts add up to `deposit`. */
export function splitDeposit(deposit: number, percentages: FundPercentages): FundAmounts {
  const safe = Math.floor((deposit * percentages["safe-saver"]) / 100);
  const dividend = Math.floor((deposit * percentages["dividend-builder"]) / 100);
  return { "safe-saver": safe, "dividend-builder": dividend, "growth-index": deposit - safe - dividend };
}

export function presetAllocation(preset: PresetId, budget: number): FundAmounts {
  return splitDeposit(budget, PRESETS[preset].percentages);
}

export function presetForAllocation(allocation: FundAmounts, budget: number): PresetId | null {
  return (
    PRESET_IDS.find((preset) => {
      const target = presetAllocation(preset, budget);
      return FUND_IDS.every((id) => target[id] === allocation[id]);
    }) ?? null
  );
}

/** The most `id` can take without the split going over the budget. */
export function fundCap(allocation: FundAmounts, id: FundId, budget: number): number {
  const others = FUND_IDS.reduce((total, other) => (other === id ? total : total + allocation[other]), 0);
  return Math.max(0, budget - others);
}

/** Sets one fund's amount without touching the others, clamped to 0 through the remaining budget. */
export function setFundAmount(allocation: FundAmounts, id: FundId, amount: number, budget: number): FundAmounts {
  const wanted = Number.isFinite(amount) ? Math.round(amount) : 0;
  const clamped = Math.min(fundCap(allocation, id, budget), Math.max(0, wanted));
  return { ...allocation, [id]: clamped };
}

/** Shrinks the split proportionally when it no longer fits in the budget. The last funded bucket takes the remainder. */
export function rescaleAllocation(allocation: FundAmounts, budget: number): FundAmounts {
  const total = sum(allocation);
  if (total <= budget) return allocation;
  const funded = FUND_IDS.filter((id) => allocation[id] > 0);
  const next = emptyFunds();
  let used = 0;
  funded.forEach((id, index) => {
    if (index === funded.length - 1) {
      next[id] = budget - used;
    } else {
      next[id] = Math.floor((allocation[id] * budget) / total);
      used += next[id];
    }
  });
  return next;
}

export function clampPayday(amount: number): number {
  if (!Number.isFinite(amount)) return DEFAULT_PAYDAY;
  return Math.min(MAX_PAYDAY, Math.max(MIN_PAYDAY, Math.round(amount)));
}

// ---------- Savings interest ----------

const MONTHLY_DENOMINATOR = 12n * 10_000n * 10_000n;

/** One month of interest after the final tax, rounded down to the centavo. */
export function monthlyInterest(balance: number, tier: SavingsTier): number {
  if (balance <= 0) return 0;
  const net = BigInt(balance) * BigInt(SAVINGS_TIERS[tier].rateBps) * BigInt(10_000 - FINAL_TAX_BPS);
  return Number(net / MONTHLY_DENOMINATOR);
}

/** Day indexes of every first-of-month after `fromDay`, up to and including `toDay`. */
export function monthStartsBetween(fromDay: number, toDay: number, start: string = START_DATE): number[] {
  const days: number[] = [];
  let date = firstOfNextMonth(dateForDay(fromDay, start));
  let day = daysBetween(start, date);
  while (day <= toDay) {
    days.push(day);
    date = firstOfNextMonth(date);
    day = daysBetween(start, date);
  }
  return days;
}

/** Credits interest on the first of each month passed between `state.day` and `toDay`, then moves to `toDay`. */
function advanceTo(state: SimState, toDay: number): SimState {
  let savingsBalance = state.savingsBalance;
  const ledger = [...state.ledger];
  for (const day of monthStartsBetween(state.day, toDay, state.startDate)) {
    const amount = monthlyInterest(savingsBalance, state.savingsTier);
    if (amount <= 0) continue;
    savingsBalance += amount;
    ledger.push({ kind: "interest", day, amount });
  }
  return { ...state, day: toDay, savingsBalance, ledger };
}

/** Signed savings flows from paydays and transfers, without interest. */
function savingsFlows(ledger: readonly LedgerEntry[]): { day: number; amount: number }[] {
  const flows: { day: number; amount: number }[] = [];
  for (const entry of ledger) {
    if (entry.kind === "payday" && entry.savings > 0) flows.push({ day: entry.day, amount: entry.savings });
    if (entry.kind === "transfer") flows.push({ day: entry.day, amount: entry.to === "savings" ? entry.amount : -entry.amount });
  }
  return flows;
}

/** What the savings wallet would hold today if every peso had stayed in `tier` the whole run. */
export function savingsUnder(state: SimState, tier: SavingsTier): number {
  const flows = savingsFlows(state.ledger);
  let balance = 0;
  let index = 0;
  for (const monthStart of monthStartsBetween(0, state.day, state.startDate)) {
    while (index < flows.length && (flows[index] as { day: number }).day < monthStart) {
      balance = Math.max(0, balance + (flows[index] as { amount: number }).amount);
      index++;
    }
    balance += monthlyInterest(balance, tier);
  }
  while (index < flows.length) {
    balance = Math.max(0, balance + (flows[index] as { amount: number }).amount);
    index++;
  }
  return balance;
}

/** How much more a HYSA would have earned than a traditional bank on the same savings. */
export function savingsDelta(state: SimState): number {
  return savingsUnder(state, "hysa") - savingsUnder(state, "traditional");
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
  savingsPct: number = DEFAULT_SAVINGS_PCT,
  savingsTier: SavingsTier = DEFAULT_SAVINGS_TIER,
): SimState {
  const payday = clampPayday(paydayAmount);
  const pct = clampSavingsPct(savingsPct);
  return snapshot({
    version: 3,
    mode,
    day: 0,
    startDate: START_DATE,
    paydayAmount: payday,
    savingsPct: pct,
    savingsTier,
    autoInvest: true,
    allocation: presetAllocation(preset, splitPayday(payday, pct).investing),
    savingsBalance: 0,
    investingCash: 0,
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
  const budget = splitPayday(paydayAmount, state.savingsPct).investing;
  return { ...state, paydayAmount, allocation: rescaleAllocation(state.allocation, budget) };
}

export function setSavingsPct(state: SimState, pct: number): SimState {
  const savingsPct = clampSavingsPct(pct);
  const budget = splitPayday(state.paydayAmount, savingsPct).investing;
  return { ...state, savingsPct, allocation: rescaleAllocation(state.allocation, budget) };
}

export function setSavingsTier(state: SimState, tier: SavingsTier): SimState {
  return state.savingsTier === tier ? state : { ...state, savingsTier: tier };
}

export function setAutoInvest(state: SimState, autoInvest: boolean): SimState {
  return state.autoInvest === autoInvest ? state : { ...state, autoInvest };
}

export function setAllocation(state: SimState, id: FundId, amount: number): SimState {
  return { ...state, allocation: setFundAmount(state.allocation, id, amount, investingShare(state)) };
}

export function applyPreset(state: SimState, preset: PresetId): SimState {
  return { ...state, allocation: presetAllocation(preset, investingShare(state)) };
}

/** Routes the payday into savings and investing cash, then auto-invests the allocated amounts at today's price. */
function deposit(state: SimState): SimState {
  const day = state.day;
  const { savings, investing } = splitPayday(state.paydayAmount, state.savingsPct);
  const ledger: LedgerEntry[] = [...state.ledger, { kind: "payday", day, amount: state.paydayAmount, savings, investing }];
  let investingCash = state.investingCash + investing;
  const fundUnits = { ...state.fundUnits };

  if (state.autoInvest) {
    for (const id of FUND_IDS) {
      const amount = state.allocation[id];
      if (amount <= 0) continue;
      const units = unitsFor(amount, priceOn(id, day));
      fundUnits[id] += units;
      investingCash -= amount;
      ledger.push({ kind: "fund", day, id, amount, units });
    }
  }

  return snapshot({
    ...state,
    savingsBalance: state.savingsBalance + savings,
    investingCash,
    fundUnits,
    ledger,
    lastPaydayDay: day,
  });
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
  return canAdvance(state) ? snapshot(advanceTo(state, state.day + 1)) : state;
}

export function nextPaydayDate(state: SimState): string {
  return nextPaydayAfter(currentDate(state));
}

export function skipToPayday(state: SimState): SimState {
  if (!canAdvance(state)) return state;
  return snapshot(advanceTo(state, daysBetween(state.startDate, nextPaydayDate(state))));
}

/** Quick mode: jump to the first of next month, credit that month's interest, and deposit one payday. */
export function quickPayday(state: SimState): SimState {
  if (state.mode !== "quick") return state;
  const day = daysBetween(state.startDate, firstOfNextMonth(currentDate(state)));
  return deposit(advanceTo(state, day));
}

// ---------- Transfers ----------

export function walletBalance(state: SimState, wallet: Wallet): number {
  return wallet === "savings" ? state.savingsBalance : state.investingCash;
}

/** Why a transfer into `to` is not allowed, or `null` when it is. */
export function transferError(state: SimState, to: Wallet, amount: number): string | null {
  if (!Number.isSafeInteger(amount) || amount < 1) return "Enter an amount of at least ₱0.01.";
  const from: Wallet = to === "savings" ? "investing" : "savings";
  if (amount > walletBalance(state, from)) {
    return from === "savings" ? "Not enough in savings." : "Not enough investing cash.";
  }
  return null;
}

export function transfer(state: SimState, to: Wallet, amount: number): SimState {
  if (transferError(state, to, amount) !== null) return state;
  const sign = to === "savings" ? 1 : -1;
  return snapshot({
    ...state,
    savingsBalance: state.savingsBalance + sign * amount,
    investingCash: state.investingCash - sign * amount,
    ledger: [...state.ledger, { kind: "transfer", day: state.day, to, amount }],
  });
}

// ---------- Stock and REIT trading ----------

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
  if (side === "buy" && total > state.investingCash) return "Not enough investing cash for this order.";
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
    investingCash: state.investingCash - sign * total,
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

// ---------- Fund trading ----------

/** A fund order is a peso amount. Selling can also ask for the whole position. */
export type FundOrder = number | "all";

/** Micro-units a fund sale would remove, or `null` when the order is not valid. */
function unitsToSell(state: SimState, id: FundId, order: FundOrder): number | null {
  const held = state.fundUnits[id];
  if (order === "all") return held > 0 ? held : null;
  const units = unitsFor(order, priceOn(id, state.day));
  return units > 0 && units <= held ? units : null;
}

/** Why a fund order is not allowed, or `null` when it is. */
export function fundTradeError(state: SimState, id: string, order: FundOrder, side: TradeSide): string | null {
  if (!isFundId(id)) return "Unknown fund.";
  if (order === "all") {
    if (side === "buy") return "Enter an amount to buy.";
    return state.fundUnits[id] > 0 ? null : "You do not hold this fund.";
  }
  if (!Number.isSafeInteger(order) || order < MIN_FUND_ORDER) return "Enter an amount of at least ₱1.00.";
  if (side === "buy") {
    if (order > state.investingCash) return "Not enough investing cash for this order.";
    return unitsFor(order, priceOn(id, state.day)) > 0 ? null : "That amount is too small for one unit fraction.";
  }
  return unitsToSell(state, id, order) === null ? "You do not hold that much of this fund." : null;
}

export function buyFund(state: SimState, id: string, amount: number): SimState {
  if (fundTradeError(state, id, amount, "buy") !== null || !isFundId(id)) return state;
  const units = unitsFor(amount, priceOn(id, state.day));
  return snapshot({
    ...state,
    investingCash: state.investingCash - amount,
    fundUnits: { ...state.fundUnits, [id]: state.fundUnits[id] + units },
    ledger: [...state.ledger, { kind: "fund", day: state.day, id, amount, units }],
  });
}

export function sellFund(state: SimState, id: string, order: FundOrder): SimState {
  if (fundTradeError(state, id, order, "sell") !== null || !isFundId(id)) return state;
  const units = unitsToSell(state, id, order);
  if (units === null) return state;
  const amount = unitValue(units, priceOn(id, state.day));
  return snapshot({
    ...state,
    investingCash: state.investingCash + amount,
    fundUnits: { ...state.fundUnits, [id]: state.fundUnits[id] - units },
    ledger: [...state.ledger, { kind: "fund-sell", day: state.day, id, amount, units }],
  });
}

// ---------- Values ----------

export function isReit(ticker: Ticker): boolean {
  return STOCKS[ticker].sector === "REIT";
}

export function fundValue(state: SimState, id: FundId, day: number = state.day): number {
  return unitValue(state.fundUnits[id], priceOn(id, day));
}

export function stockValue(state: SimState, ticker: Ticker, day: number = state.day): number {
  return state.stockShares[ticker] * priceOn(ticker, day);
}

export function fundsTotal(state: SimState): number {
  return FUND_IDS.reduce((total, id) => total + fundValue(state, id), 0);
}

/** Stocks and REITs together. */
export function stocksTotal(state: SimState): number {
  return TICKERS.reduce((total, ticker) => total + stockValue(state, ticker), 0);
}

export function invested(state: SimState): number {
  return fundsTotal(state) + stocksTotal(state);
}

export function netWorth(state: SimState): number {
  return state.savingsBalance + state.investingCash + invested(state);
}

export function deposited(state: SimState): number {
  return state.ledger.reduce((total, entry) => (entry.kind === "payday" ? total + entry.amount : total), 0);
}

export function paydaysCollected(state: SimState): number {
  return state.ledger.filter((entry) => entry.kind === "payday").length;
}

export function interestEarned(state: SimState): number {
  return state.ledger.reduce((total, entry) => (entry.kind === "interest" ? total + entry.amount : total), 0);
}

export type HoldingKind = "fund" | "stock" | "reit";

export interface Holding {
  id: FundId | Ticker;
  kind: HoldingKind;
  name: string;
  /** Micro-units for funds, shares for stocks and REITs. */
  quantity: number;
  value: number;
  cost: number;
  gain: number;
}

function proportionalCost(cost: number, removed: number, held: number): number {
  if (held === 0) return 0;
  return Number((BigInt(cost) * BigInt(removed) + BigInt(held) / 2n) / BigInt(held));
}

/** Cost basis per holding. Sales reduce the cost at the average price paid. */
export function costBasis(ledger: readonly LedgerEntry[]): Record<FundId | Ticker, number> {
  const cost = { ...emptyFunds(), ...emptyShares() } as Record<FundId | Ticker, number>;
  const shares = emptyShares();
  const units = emptyFunds();
  for (const entry of ledger) {
    if (entry.kind === "fund") {
      cost[entry.id] += entry.amount;
      units[entry.id] += entry.units;
    }
    if (entry.kind === "fund-sell") {
      cost[entry.id] -= proportionalCost(cost[entry.id], entry.units, units[entry.id]);
      units[entry.id] -= entry.units;
    }
    if (entry.kind === "buy") {
      cost[entry.ticker] += entry.shares * entry.price;
      shares[entry.ticker] += entry.shares;
    }
    if (entry.kind === "sell") {
      cost[entry.ticker] -= proportionalCost(cost[entry.ticker], entry.shares, shares[entry.ticker]);
      shares[entry.ticker] -= entry.shares;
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
      kind: isReit(ticker) ? "reit" : "stock",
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
  savingsBalance: number;
  investingCash: number;
  invested: number;
  netWorth: number;
  gain: number;
  gainPct: number;
  savingsTier: SavingsTier;
  /** HYSA balance minus traditional bank balance for the same savings. */
  savingsDelta: number;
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
    savingsBalance: state.savingsBalance,
    investingCash: state.investingCash,
    invested: invested(state),
    netWorth: worth,
    gain,
    gainPct: total === 0 ? 0 : (gain / total) * 100,
    savingsTier: state.savingsTier,
    savingsDelta: savingsDelta(state),
    best,
  };
}

export interface ValuePoint {
  day: number;
  savings: number;
  investingCash: number;
  deposited: number;
  stocks: number;
  invested: number;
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
  let savings = 0;
  let cash = 0;
  let paid = 0;
  let cursor = 0;
  const ledger = state.ledger;

  for (let day = 0; day <= toDay; day++) {
    while (cursor < ledger.length && (ledger[cursor] as LedgerEntry).day === day) {
      const entry = ledger[cursor] as LedgerEntry;
      switch (entry.kind) {
        case "payday":
          savings += entry.savings;
          cash += entry.investing;
          paid += entry.amount;
          break;
        case "interest":
          savings += entry.amount;
          break;
        case "transfer": {
          const sign = entry.to === "savings" ? 1 : -1;
          savings += sign * entry.amount;
          cash -= sign * entry.amount;
          break;
        }
        case "fund":
          cash -= entry.amount;
          units[entry.id] += entry.units;
          break;
        case "fund-sell":
          cash += entry.amount;
          units[entry.id] -= entry.units;
          break;
        default: {
          const sign = entry.kind === "buy" ? 1 : -1;
          cash -= sign * entry.shares * entry.price;
          shares[entry.ticker] += sign * entry.shares;
        }
      }
      cursor++;
    }
    if (day < fromDay) continue;

    const safe = unitValue(units["safe-saver"], priceOn("safe-saver", day));
    const dividend = unitValue(units["dividend-builder"], priceOn("dividend-builder", day));
    const growth = unitValue(units["growth-index"], priceOn("growth-index", day));
    let stocks = 0;
    for (const ticker of TICKERS) if (shares[ticker] > 0) stocks += shares[ticker] * priceOn(ticker, day);
    const investedValue = safe + dividend + growth + stocks;
    points.push({
      day,
      savings,
      investingCash: cash,
      deposited: paid,
      stocks,
      invested: investedValue,
      "safe-saver": safe,
      "dividend-builder": dividend,
      "growth-index": growth,
      total: savings + cash + investedValue,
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
      return (
        isCount(value.amount) &&
        isCount(value.savings) &&
        isCount(value.investing) &&
        (value.savings as number) + (value.investing as number) === value.amount
      );
    case "interest":
      return isCount(value.amount);
    case "transfer":
      return (value.to === "savings" || value.to === "investing") && isCount(value.amount) && (value.amount as number) >= 1;
    case "fund":
    case "fund-sell":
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
  const paydayOk =
    isCount(value.paydayAmount) && (value.paydayAmount as number) >= MIN_PAYDAY && (value.paydayAmount as number) <= MAX_PAYDAY;
  const pctOk = Number.isInteger(value.savingsPct) && (value.savingsPct as number) >= 0 && (value.savingsPct as number) <= 100;
  return (
    value.version === 3 &&
    (value.mode === "realistic" || value.mode === "quick") &&
    isCount(value.day) &&
    value.startDate === START_DATE &&
    paydayOk &&
    pctOk &&
    isSavingsTier(value.savingsTier) &&
    typeof value.autoInvest === "boolean" &&
    isFundAmounts(value.allocation) &&
    sum(value.allocation) <= splitPayday(value.paydayAmount as number, value.savingsPct as number).investing &&
    isCount(value.savingsBalance) &&
    isCount(value.investingCash) &&
    isFundAmounts(value.fundUnits) &&
    isShareCounts(value.stockShares) &&
    (value.lastPaydayDay === null || (isCount(value.lastPaydayDay) && value.lastPaydayDay <= (value.day as number))) &&
    Array.isArray(value.ledger) &&
    value.ledger.every(isLedgerEntry) &&
    Array.isArray(value.history) &&
    value.history.every(isSnapshot)
  );
}
