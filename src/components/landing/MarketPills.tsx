import { MARKET_PILLS } from "../../data/landing.ts";

/** Floating market ticker pills with ambient drift (CSS-gated for reduced motion). */
export default function MarketPills() {
  return (
    <ul className="reveal-up reveal-delay-5 mt-8 flex flex-wrap items-center justify-center gap-2.5" aria-hidden="true">
      {MARKET_PILLS.map((pill, index) => (
        <li
          key={pill.label}
          className={`market-pill market-pill-${index + 1} inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1.5 text-xs font-semibold tabular-nums backdrop-blur`}
        >
          <span className="text-ink">{pill.label}</span>
          <span className={pill.tone === "up" ? "text-positive" : "text-[var(--wallet-savings-ink)]"}>{pill.detail}</span>
        </li>
      ))}
    </ul>
  );
}
