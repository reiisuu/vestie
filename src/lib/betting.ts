/** Share of every bet the operator keeps on average. */
export const HOUSE_EDGE = 0.06;
/** Illustrative yearly return for a diversified, long-term portfolio. Not a promise. */
export const INVEST_RETURN = 0.06;
const WEEKS_PER_YEAR = 52;

export interface BetVsInvestPoint {
  year: number;
  /** Centavos put in so far. */
  deposited: number;
  /** Expected money left from betting: each stake returns (1 − house edge) on average and nothing compounds. */
  betting: number;
  /** Expected value of investing the same amount every week. */
  investing: number;
}

export function betVsInvest(weeklyCentavos: number, years: number): BetVsInvestPoint[] {
  const weeklyRate = (1 + INVEST_RETURN) ** (1 / WEEKS_PER_YEAR) - 1;
  const points: BetVsInvestPoint[] = [{ year: 0, deposited: 0, betting: 0, investing: 0 }];
  let invested = 0;
  for (let week = 1; week <= years * WEEKS_PER_YEAR; week++) {
    invested = invested * (1 + weeklyRate) + weeklyCentavos;
    if (week % WEEKS_PER_YEAR === 0) {
      const deposited = weeklyCentavos * week;
      points.push({
        year: week / WEEKS_PER_YEAR,
        deposited,
        betting: Math.round(deposited * (1 - HOUSE_EDGE)),
        investing: Math.round(invested),
      });
    }
  }
  return points;
}
