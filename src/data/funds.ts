export const FUND_IDS = ["safe-saver", "dividend-builder", "growth-index"] as const;
export type FundId = (typeof FUND_IDS)[number];

/** Whole-number percentages per fund that sum to 100. Used only by presets. */
export type FundPercentages = Record<FundId, number>;

export interface Fund {
  id: FundId;
  name: string;
  analogy: string;
  /** Shown where a stock would show its sector. */
  category: "Savings" | "Property" | "Index";
  description: string;
  risk: 1 | 2 | 3;
  /** Unit price on the first simulated day, in centavos. */
  basePrice: number;
  /** Illustrative yearly drift as a decimal (0.06 = 6%). Not historical. */
  drift: number;
  /** Illustrative yearly volatility as a decimal. Not historical. */
  volatility: number;
}

export const FUNDS: Record<FundId, Fund> = {
  "safe-saver": {
    id: "safe-saver",
    name: "Safe Saver",
    analogy: "Similar to Pag-IBIG MP2",
    category: "Savings",
    description: "Government-backed style savings. It grows slowly and steadily and rarely reacts to the news.",
    risk: 1,
    basePrice: 10_000,
    drift: 0.06,
    volatility: 0.01,
  },
  "dividend-builder": {
    id: "dividend-builder",
    name: "Dividend Builder",
    analogy: "Similar to a PSE-listed REIT",
    category: "Property",
    description: "Owns income-producing property and pays out most of its earnings. It moves with interest rates.",
    risk: 2,
    basePrice: 2_500,
    drift: 0.07,
    volatility: 0.12,
  },
  "growth-index": {
    id: "growth-index",
    name: "Growth Index",
    analogy: "Similar to a PSEi index fund",
    category: "Index",
    description: "Holds the largest listed Philippine companies at once. It is bumpy in the short run and grows more over time.",
    risk: 3,
    basePrice: 5_000,
    drift: 0.09,
    volatility: 0.18,
  },
};

export const PRESET_IDS = ["ev-basics", "safe-saver", "diversified"] as const;
export type PresetId = (typeof PRESET_IDS)[number];

export interface Preset {
  id: PresetId;
  label: string;
  percentages: FundPercentages;
}

export const PRESETS: Record<PresetId, Preset> = {
  "ev-basics": {
    id: "ev-basics",
    label: "Even Split",
    percentages: { "safe-saver": 33, "dividend-builder": 33, "growth-index": 34 },
  },
  "safe-saver": {
    id: "safe-saver",
    label: "Safe Saver Only",
    percentages: { "safe-saver": 100, "dividend-builder": 0, "growth-index": 0 },
  },
  diversified: {
    id: "diversified",
    label: "Diversified",
    percentages: { "safe-saver": 40, "dividend-builder": 30, "growth-index": 30 },
  },
};

export const DEFAULT_PRESET: PresetId = "ev-basics";

export function isPresetId(value: unknown): value is PresetId {
  return typeof value === "string" && (PRESET_IDS as readonly string[]).includes(value);
}

export function isFundId(value: unknown): value is FundId {
  return typeof value === "string" && (FUND_IDS as readonly string[]).includes(value);
}
