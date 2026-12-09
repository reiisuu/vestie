import {
  ASSET_IDS,
  ASSETS,
  DEFAULT_PRESET,
  DEPOSIT,
  PRESET_IDS,
  PRESETS,
  type Allocation,
  type AssetId,
  type PresetId,
} from "../data/assets.ts";
import { eventForMonth, type NewsEvent } from "../data/events.ts";

/** Amounts per asset in integer centavos. */
export type Balances = Record<AssetId, number>;

export interface HistoryPoint {
  month: number;
  balances: Balances;
  /** Total deposited so far, in centavos. */
  deposited: number;
  eventId: string | null;
}

export interface SimState {
  version: 1;
  month: number;
  allocation: Allocation;
  balances: Balances;
  depositedByAsset: Balances;
  history: HistoryPoint[];
}

export interface Recap {
  months: number;
  deposited: number;
  value: number;
  gain: number;
  gainPct: number;
  bestAsset: AssetId | null;
}

function emptyBalances(): Balances {
  return { "safe-saver": 0, "dividend-builder": 0, "growth-index": 0 };
}

export function sum(balances: Balances): number {
  return ASSET_IDS.reduce((total, id) => total + balances[id], 0);
}

export function initState(preset: PresetId = DEFAULT_PRESET): SimState {
  return {
    version: 1,
    month: 0,
    allocation: { ...PRESETS[preset].allocation },
    balances: emptyBalances(),
    depositedByAsset: emptyBalances(),
    history: [],
  };
}

/** Splits a centavo amount by allocation. The last bucket takes the rounding remainder, so the parts always add up to `deposit`. */
export function splitDeposit(deposit: number, allocation: Allocation): Balances {
  const safe = Math.floor((deposit * allocation["safe-saver"]) / 100);
  const dividend = Math.floor((deposit * allocation["dividend-builder"]) / 100);
  return {
    "safe-saver": safe,
    "dividend-builder": dividend,
    "growth-index": deposit - safe - dividend,
  };
}

export function monthlyRate(annualReturn: number): number {
  return (1 + annualReturn) ** (1 / 12) - 1;
}

/** One month of base growth plus any event effect, rounded to whole centavos. */
export function growBalances(balances: Balances, effects: NewsEvent["effects"] = {}): Balances {
  const next = emptyBalances();
  for (const id of ASSET_IDS) {
    const rate = monthlyRate(ASSETS[id].annualReturn) + (effects[id] ?? 0);
    next[id] = Math.max(0, Math.round(balances[id] * (1 + rate)));
  }
  return next;
}

export function advanceMonth(state: SimState): SimState {
  const month = state.month + 1;
  const event = eventForMonth(month);
  const grown = growBalances(state.balances, event?.effects);
  const deposit = splitDeposit(DEPOSIT, state.allocation);

  const balances = emptyBalances();
  const depositedByAsset = emptyBalances();
  for (const id of ASSET_IDS) {
    balances[id] = grown[id] + deposit[id];
    depositedByAsset[id] = state.depositedByAsset[id] + deposit[id];
  }

  return {
    ...state,
    month,
    balances,
    depositedByAsset,
    history: [
      ...state.history,
      { month, balances, deposited: sum(depositedByAsset), eventId: event?.id ?? null },
    ],
  };
}

export function buildRecap(state: SimState): Recap {
  const deposited = sum(state.depositedByAsset);
  const value = sum(state.balances);
  const gain = value - deposited;

  let bestAsset: AssetId | null = null;
  let bestGain = -Infinity;
  for (const id of ASSET_IDS) {
    if (state.depositedByAsset[id] === 0) continue;
    const assetGain = state.balances[id] - state.depositedByAsset[id];
    if (assetGain > bestGain) {
      bestGain = assetGain;
      bestAsset = id;
    }
  }

  return {
    months: state.month,
    deposited,
    value,
    gain,
    gainPct: deposited === 0 ? 0 : (gain / deposited) * 100,
    bestAsset,
  };
}

/** Sets one asset's percentage and shares the rest across the other two in their current proportion, keeping the total at 100. */
export function setAllocation(allocation: Allocation, id: AssetId, value: number): Allocation {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  const remaining = 100 - pct;
  const [first, second] = ASSET_IDS.filter((other) => other !== id) as [AssetId, AssetId];
  const othersTotal = allocation[first] + allocation[second];
  const firstShare =
    othersTotal === 0
      ? Math.floor(remaining / 2)
      : Math.floor((remaining * allocation[first]) / othersTotal);

  const next = { ...allocation };
  next[id] = pct;
  next[first] = firstShare;
  next[second] = remaining - firstShare;
  return next;
}

export function presetForAllocation(allocation: Allocation): PresetId | null {
  return (
    PRESET_IDS.find((preset) =>
      ASSET_IDS.every((id) => PRESETS[preset].allocation[id] === allocation[id]),
    ) ?? null
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCentavos(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isBalances(value: unknown): value is Balances {
  return isRecord(value) && ASSET_IDS.every((id) => isCentavos(value[id]));
}

export function isAllocation(value: unknown): value is Allocation {
  if (!isRecord(value)) return false;
  let total = 0;
  for (const id of ASSET_IDS) {
    const pct = value[id];
    if (!Number.isInteger(pct) || (pct as number) < 0 || (pct as number) > 100) return false;
    total += pct as number;
  }
  return total === 100;
}

function isHistoryPoint(value: unknown): value is HistoryPoint {
  return (
    isRecord(value) &&
    Number.isInteger(value.month) &&
    isBalances(value.balances) &&
    isCentavos(value.deposited) &&
    (value.eventId === null || typeof value.eventId === "string")
  );
}

export function isSimState(value: unknown): value is SimState {
  return (
    isRecord(value) &&
    value.version === 1 &&
    Number.isInteger(value.month) &&
    (value.month as number) >= 0 &&
    isAllocation(value.allocation) &&
    isBalances(value.balances) &&
    isBalances(value.depositedByAsset) &&
    Array.isArray(value.history) &&
    value.history.length === value.month &&
    value.history.every(isHistoryPoint)
  );
}
