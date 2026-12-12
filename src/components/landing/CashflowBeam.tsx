/** Animated payday → HYSA / Brokerage → holdings flow. Pulses gated by CSS prefers-reduced-motion. */
export default function CashflowBeam() {
  return (
    <div className="reveal-up reveal-delay-5 mx-auto mt-12 w-full max-w-3xl" aria-hidden="true">
      <svg viewBox="0 0 720 140" className="h-auto w-full overflow-visible" role="presentation">
        <defs>
          <linearGradient id="beam-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--wallet-bank)" />
            <stop offset="50%" stopColor="var(--wallet-savings)" />
            <stop offset="100%" stopColor="var(--wallet-invested)" />
          </linearGradient>
        </defs>

        <path
          className="cashflow-path"
          d="M120 70 C180 70, 200 32, 280 32"
          fill="none"
          stroke="url(#beam-grad)"
          strokeWidth="2"
          opacity="0.55"
        />
        <path
          className="cashflow-path cashflow-path-delay"
          d="M120 70 C180 70, 200 108, 280 108"
          fill="none"
          stroke="url(#beam-grad)"
          strokeWidth="2"
          opacity="0.55"
        />
        <path
          className="cashflow-path"
          d="M400 108 C470 108, 500 70, 560 70"
          fill="none"
          stroke="url(#beam-grad)"
          strokeWidth="2"
          opacity="0.55"
        />

        <circle r="3.5" fill="var(--wallet-bank)" className="cashflow-pulse">
          <animateMotion dur="2.4s" repeatCount="indefinite" path="M120 70 C180 70, 200 32, 280 32" />
        </circle>
        <circle r="3.5" fill="var(--wallet-brokerage)" className="cashflow-pulse">
          <animateMotion dur="2.4s" begin="0.4s" repeatCount="indefinite" path="M120 70 C180 70, 200 108, 280 108" />
        </circle>
        <circle r="3.5" fill="var(--wallet-invested)" className="cashflow-pulse">
          <animateMotion dur="2.4s" begin="0.9s" repeatCount="indefinite" path="M400 108 C470 108, 500 70, 560 70" />
        </circle>

        <rect x="24" y="46" width="96" height="48" rx="14" fill="var(--wallet-bank-soft)" stroke="var(--wallet-bank)" />
        <text x="72" y="68" textAnchor="middle" fill="var(--wallet-bank-ink)" fontSize="12" fontWeight="700">
          Payday
        </text>
        <text x="72" y="84" textAnchor="middle" fill="var(--ink-muted)" fontSize="11">
          Bank
        </text>

        <rect x="280" y="10" width="120" height="44" rx="14" fill="var(--wallet-savings-soft)" stroke="var(--wallet-savings)" />
        <text x="340" y="30" textAnchor="middle" fill="var(--wallet-savings-ink)" fontSize="12" fontWeight="700">
          HYSA
        </text>
        <text x="340" y="44" textAnchor="middle" fill="var(--ink-muted)" fontSize="11">
          4.0% p.a.
        </text>

        <rect x="280" y="86" width="120" height="44" rx="14" fill="var(--wallet-brokerage-soft)" stroke="var(--wallet-brokerage)" />
        <text x="340" y="106" textAnchor="middle" fill="var(--wallet-brokerage-ink)" fontSize="12" fontWeight="700">
          Brokerage
        </text>
        <text x="340" y="120" textAnchor="middle" fill="var(--ink-muted)" fontSize="11">
          Buying Power
        </text>

        <rect x="560" y="46" width="136" height="48" rx="14" fill="var(--wallet-invested-soft)" stroke="var(--wallet-invested)" />
        <text x="628" y="68" textAnchor="middle" fill="var(--wallet-invested-ink)" fontSize="12" fontWeight="700">
          Portfolio
        </text>
        <text x="628" y="84" textAnchor="middle" fill="var(--ink-muted)" fontSize="11">
          Stocks · REITs · Funds
        </text>
      </svg>
      <p className="mt-2 text-center text-xs text-ink-muted">Payday lands in Bank, then splits to HYSA and Brokerage.</p>
    </div>
  );
}
