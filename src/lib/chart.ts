const MAX_POINTS = 400;

/** Keeps long charts fast by thinning points evenly, always keeping the last one. */
export function thin<T>(points: T[], max = MAX_POINTS): T[] {
  if (points.length <= max) return points;
  const step = Math.ceil(points.length / max);
  const kept = points.filter((_, index) => index % step === 0);
  const last = points.at(-1);
  if (last !== undefined && kept.at(-1) !== last) kept.push(last);
  return kept;
}

export const tooltipStyle = {
  backgroundColor: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 12,
  color: "var(--ink)",
};

/** Portfolio series colors. The values are theme variables from `index.css`, so they follow dark mode. */
export const SERIES_COLORS = {
  total: "var(--chart-total)",
  bank: "var(--chart-bank)",
  savings: "var(--chart-savings)",
  investingCash: "var(--chart-cash)",
  invested: "var(--chart-invested)",
  deposited: "var(--chart-deposited)",
  stocks: "var(--chart-stocks)",
  "safe-saver": "var(--chart-safe-saver)",
  "dividend-builder": "var(--chart-dividend-builder)",
  "growth-index": "var(--chart-growth-index)",
} as const;
