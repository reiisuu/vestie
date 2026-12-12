import { FINAL_TAX_BPS, SAVINGS_TIERS } from "../data/savings.ts";

/** Inputs for the what-if Projections tab. All money values are centavos. */
export interface ProjectionInputs {
  /** Starting portfolio and savings principal, in centavos. */
  starting: number;
  /** Recurring contribution each year (sum of paydays), in centavos. */
  yearlyContribution: number;
  /** Percent of each contribution that goes to savings (0–100). Rest goes to investing. */
  savingsPct: number;
  /** Expected annual portfolio return before compounding, in percent (e.g. 8 = 8%). */
  portfolioReturnPct: number;
  /** Horizon in whole years. */
  years: number;
  /** HYSA yearly rate before tax, in basis points. */
  hysaRateBps: number;
  /** Traditional bank yearly rate before tax, in basis points. */
  traditionalRateBps: number;
}

export interface ProjectionYear {
  year: number;
  portfolio: number;
  hysa: number;
  traditional: number;
  deposited: number;
}

export interface ProjectionSeries {
  years: ProjectionYear[];
  final: ProjectionYear;
}

export const DEFAULT_PROJECTION_INPUTS: ProjectionInputs = {
  starting: 0,
  yearlyContribution: 24 * 100_000, // ₱1,000 twice a month for a year
  savingsPct: 30,
  portfolioReturnPct: 8,
  years: 5,
  hysaRateBps: SAVINGS_TIERS.hysa.rateBps,
  traditionalRateBps: SAVINGS_TIERS.traditional.rateBps,
};

/** Net yearly multiplier after the 20% final withholding tax on bank interest. */
export function netYearlyMultiplier(rateBps: number): number {
  const gross = rateBps / 10_000;
  return 1 + gross * (1 - FINAL_TAX_BPS / 10_000);
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function clampYears(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(40, Math.max(1, Math.round(value)));
}

function nonNeg(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.floor(value);
}

export function normalizeProjectionInputs(raw: Partial<ProjectionInputs>): ProjectionInputs {
  return {
    starting: nonNeg(raw.starting ?? DEFAULT_PROJECTION_INPUTS.starting),
    yearlyContribution: nonNeg(raw.yearlyContribution ?? DEFAULT_PROJECTION_INPUTS.yearlyContribution),
    savingsPct: clampPct(raw.savingsPct ?? DEFAULT_PROJECTION_INPUTS.savingsPct),
    portfolioReturnPct: Number.isFinite(raw.portfolioReturnPct) ? Math.min(30, Math.max(0, raw.portfolioReturnPct as number)) : DEFAULT_PROJECTION_INPUTS.portfolioReturnPct,
    years: clampYears(raw.years ?? DEFAULT_PROJECTION_INPUTS.years),
    hysaRateBps: Number.isFinite(raw.hysaRateBps) ? Math.max(0, Math.round(raw.hysaRateBps as number)) : DEFAULT_PROJECTION_INPUTS.hysaRateBps,
    traditionalRateBps: Number.isFinite(raw.traditionalRateBps)
      ? Math.max(0, Math.round(raw.traditionalRateBps as number))
      : DEFAULT_PROJECTION_INPUTS.traditionalRateBps,
  };
}

/**
 * Yearly compound projection.
 * Contribution is applied at the start of each year, then interest/return compounds once.
 * Starting amount is split by savingsPct the same way as yearly contributions.
 */
export function projectCashflows(raw: Partial<ProjectionInputs>): ProjectionSeries {
  const inputs = normalizeProjectionInputs(raw);
  const savingsShare = inputs.savingsPct / 100;
  const investShare = 1 - savingsShare;
  const portfolioMult = 1 + inputs.portfolioReturnPct / 100;
  const hysaMult = netYearlyMultiplier(inputs.hysaRateBps);
  const bankMult = netYearlyMultiplier(inputs.traditionalRateBps);

  let portfolio = Math.round(inputs.starting * investShare);
  let hysa = Math.round(inputs.starting * savingsShare);
  let traditional = Math.round(inputs.starting * savingsShare);
  let deposited = inputs.starting;

  const years: ProjectionYear[] = [
    { year: 0, portfolio, hysa, traditional, deposited },
  ];

  for (let year = 1; year <= inputs.years; year++) {
    const toSavings = Math.floor((inputs.yearlyContribution * inputs.savingsPct) / 100);
    const toInvest = inputs.yearlyContribution - toSavings;
    portfolio = Math.round((portfolio + toInvest) * portfolioMult);
    hysa = Math.round((hysa + toSavings) * hysaMult);
    traditional = Math.round((traditional + toSavings) * bankMult);
    deposited += inputs.yearlyContribution;
    years.push({ year, portfolio, hysa, traditional, deposited });
  }

  return { years, final: years[years.length - 1]! };
}
