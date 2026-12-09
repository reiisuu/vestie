export const ASSET_IDS = ["safe-saver", "dividend-builder", "growth-index"] as const;
export type AssetId = (typeof ASSET_IDS)[number];

/** Whole-number percentages per asset that sum to 100. */
export type Allocation = Record<AssetId, number>;

export interface Asset {
  id: AssetId;
  name: string;
  analogy: string;
  /** Illustrative long-run yearly return as a decimal (0.06 = 6%). Not historical. */
  annualReturn: number;
  /** Illustrative typical month-to-month swing as a decimal. Not historical. */
  monthlyVolatility: number;
  risk: 1 | 2 | 3;
  description: string;
  color: string;
}

export const ASSETS: Record<AssetId, Asset> = {
  "safe-saver": {
    id: "safe-saver",
    name: "Safe Saver",
    analogy: "Like Pag-IBIG MP2",
    annualReturn: 0.06,
    monthlyVolatility: 0.001,
    risk: 1,
    description: "Government-backed style savings. Slow, steady, and rarely moves with the news.",
    color: "#059669",
  },
  "dividend-builder": {
    id: "dividend-builder",
    name: "Dividend Builder",
    analogy: "Like a PSE-listed REIT",
    annualReturn: 0.07,
    monthlyVolatility: 0.03,
    risk: 2,
    description: "Owns income-producing property and pays out most of its earnings as dividends.",
    color: "#f59e0b",
  },
  "growth-index": {
    id: "growth-index",
    name: "Growth Index",
    analogy: "Like a PSEi index fund",
    annualReturn: 0.09,
    monthlyVolatility: 0.05,
    risk: 3,
    description: "Holds the biggest listed Philippine companies at once. Bumpy month to month, higher long-run growth.",
    color: "#0284c7",
  },
};

export const PRESET_IDS = ["ev-basics", "safe-saver", "diversified"] as const;
export type PresetId = (typeof PRESET_IDS)[number];

export interface Preset {
  id: PresetId;
  label: string;
  allocation: Allocation;
}

export const PRESETS: Record<PresetId, Preset> = {
  "ev-basics": {
    id: "ev-basics",
    label: "Even split",
    allocation: { "safe-saver": 33, "dividend-builder": 33, "growth-index": 34 },
  },
  "safe-saver": {
    id: "safe-saver",
    label: "Safe Saver only",
    allocation: { "safe-saver": 100, "dividend-builder": 0, "growth-index": 0 },
  },
  diversified: {
    id: "diversified",
    label: "Diversified",
    allocation: { "safe-saver": 40, "dividend-builder": 30, "growth-index": 30 },
  },
};

export const DEFAULT_PRESET: PresetId = "ev-basics";

/** Virtual payday deposit in centavos (₱1,000.00). */
export const DEPOSIT = 100000;

export function isPresetId(value: unknown): value is PresetId {
  return typeof value === "string" && (PRESET_IDS as readonly string[]).includes(value);
}
