import { useId } from "react";

/** Soft 3D-shaded SVG motifs for betting vs. investing. Desktop-only, non-interactive. */

function DiceIcon({ className = "", uid }: { className?: string; uid: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-dice-face`} x1="20" y1="18" x2="78" y2="82" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fb7185" />
          <stop offset="1" stopColor="#be123c" />
        </linearGradient>
        <linearGradient id={`${uid}-dice-side`} x1="70" y1="24" x2="92" y2="88" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9f1239" />
          <stop offset="1" stopColor="#4c0519" />
        </linearGradient>
        <linearGradient id={`${uid}-dice-top`} x1="18" y1="8" x2="72" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fda4af" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>
      </defs>
      <path d="M22 30 L70 18 L88 36 L40 52 Z" fill={`url(#${uid}-dice-top)`} />
      <path d="M22 30 L40 52 L40 88 L22 66 Z" fill="#881337" />
      <path d="M40 52 L88 36 L88 72 L40 88 Z" fill={`url(#${uid}-dice-side)`} />
      <path d="M28 38 L64 28 L72 52 L36 62 Z" fill={`url(#${uid}-dice-face)`} />
      <circle cx="40" cy="44" r="3" fill="#fff1f2" opacity="0.9" />
      <circle cx="56" cy="40" r="3" fill="#fff1f2" opacity="0.9" />
      <circle cx="44" cy="54" r="3" fill="#fff1f2" opacity="0.9" />
      <circle cx="58" cy="50" r="3" fill="#fff1f2" opacity="0.9" />
      <circle cx="50" cy="47" r="3" fill="#fff1f2" opacity="0.9" />
    </svg>
  );
}

function ChipIcon({ className = "", uid }: { className?: string; uid: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-chip`} x1="16" y1="20" x2="80" y2="76" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f43f5e" />
          <stop offset="1" stopColor="#9f1239" />
        </linearGradient>
      </defs>
      <ellipse cx="48" cy="56" rx="30" ry="10" fill="#4c0519" opacity="0.45" />
      <ellipse cx="48" cy="44" rx="30" ry="18" fill={`url(#${uid}-chip)`} />
      <ellipse cx="48" cy="40" rx="30" ry="18" fill="#fb7185" opacity="0.35" />
      <ellipse cx="48" cy="42" rx="18" ry="10" fill="#fff1f2" opacity="0.2" />
      <path d="M24 42 Q48 28 72 42" stroke="#fff1f2" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M26 48 Q48 60 70 48" stroke="#fff1f2" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

function PesoCoinIcon({ className = "", uid }: { className?: string; uid: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-peso-rim`} x1="18" y1="16" x2="78" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6ee7b7" />
          <stop offset="0.5" stopColor="#10b981" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`${uid}-peso-face`} x1="28" y1="24" x2="70" y2="72" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a7f3d0" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
      </defs>
      <ellipse cx="48" cy="58" rx="28" ry="9" fill="#064e3b" opacity="0.35" />
      <circle cx="48" cy="44" r="30" fill={`url(#${uid}-peso-rim)`} />
      <circle cx="48" cy="44" r="22" fill={`url(#${uid}-peso-face)`} />
      <circle cx="48" cy="44" r="22" fill="#ecfdf5" opacity="0.12" />
      <text
        x="48"
        y="52"
        textAnchor="middle"
        fill="#ecfdf5"
        fontSize="28"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        ₱
      </text>
    </svg>
  );
}

function CandlesIcon({ className = "", uid }: { className?: string; uid: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-candle-up`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#6ee7b7" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`${uid}-candle-mid`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#34d399" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
      </defs>
      <ellipse cx="48" cy="78" rx="34" ry="8" fill="#064e3b" opacity="0.25" />
      <rect x="18" y="48" width="14" height="28" rx="3" fill={`url(#${uid}-candle-mid)`} />
      <line x1="25" y1="40" x2="25" y2="48" stroke="#6ee7b7" strokeWidth="2" />
      <rect x="40" y="30" width="14" height="46" rx="3" fill={`url(#${uid}-candle-up)`} />
      <line x1="47" y1="20" x2="47" y2="30" stroke="#a7f3d0" strokeWidth="2" />
      <rect x="62" y="38" width="14" height="38" rx="3" fill={`url(#${uid}-candle-mid)`} />
      <line x1="69" y1="28" x2="69" y2="38" stroke="#6ee7b7" strokeWidth="2" />
      <path d="M20 62 L36 50 L52 42 L74 28" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

function BuildingIcon({ className = "", uid }: { className?: string; uid: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-bldg-front`} x1="28" y1="20" x2="68" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5eead4" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
        <linearGradient id={`${uid}-bldg-side`} x1="60" y1="24" x2="82" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0d9488" />
          <stop offset="1" stopColor="#115e59" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="82" rx="28" ry="6" fill="#134e4a" opacity="0.3" />
      <path d="M24 78 L24 34 L52 22 L52 78 Z" fill={`url(#${uid}-bldg-front)`} />
      <path d="M52 22 L76 34 L76 78 L52 78 Z" fill={`url(#${uid}-bldg-side)`} />
      <path d="M24 34 L52 22 L76 34 L48 46 Z" fill="#99f6e4" opacity="0.55" />
      {[0, 1, 2, 3].flatMap((row) =>
        [0, 1].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={30 + col * 10}
            y={40 + row * 9}
            width="6"
            height="6"
            rx="1"
            fill="#ecfeff"
            opacity="0.55"
          />
        )),
      )}
    </svg>
  );
}

interface Props {
  /** Which motif cluster to show. */
  variant?: "hero" | "versus";
}

/** Desktop-only ambient betting/investing icons. */
export default function AmbientMotif({ variant = "hero" }: Props) {
  const uid = useId().replace(/:/g, "");

  if (variant === "versus") {
    return (
      <div
        className="ambient-motif pointer-events-none absolute inset-0 z-0 hidden select-none overflow-hidden md:block"
        aria-hidden="true"
      >
        <DiceIcon uid={`${uid}a`} className="ambient-float ambient-float-a absolute left-[-1.5rem] top-8 size-28 -rotate-12 opacity-[0.1] blur-[0.5px] lg:left-0 lg:size-32" />
        <ChipIcon uid={`${uid}b`} className="ambient-float ambient-float-b absolute bottom-16 left-8 size-24 rotate-12 opacity-[0.08] lg:size-28" />
        <PesoCoinIcon uid={`${uid}c`} className="ambient-float ambient-float-c absolute right-[-0.5rem] top-12 size-28 rotate-6 opacity-[0.11] lg:right-2 lg:size-32" />
        <CandlesIcon uid={`${uid}d`} className="ambient-float ambient-float-a absolute bottom-10 right-10 size-24 -rotate-6 opacity-[0.09] lg:size-28" />
      </div>
    );
  }

  return (
    <div
      className="ambient-motif pointer-events-none absolute inset-0 z-0 hidden select-none overflow-hidden md:block"
      aria-hidden="true"
    >
      <DiceIcon uid={`${uid}a`} className="ambient-float ambient-float-a absolute left-[-2rem] top-24 size-32 -rotate-[18deg] opacity-[0.09] blur-[0.5px] lg:left-4 lg:size-36" />
      <ChipIcon uid={`${uid}b`} className="ambient-float ambient-float-b absolute bottom-28 left-[8%] size-24 rotate-[14deg] opacity-[0.08] lg:size-28" />
      <PesoCoinIcon uid={`${uid}c`} className="ambient-float ambient-float-c absolute right-[-1rem] top-20 size-32 rotate-[8deg] opacity-[0.11] lg:right-6 lg:size-40" />
      <CandlesIcon uid={`${uid}d`} className="ambient-float ambient-float-a absolute right-[10%] top-[42%] size-24 -rotate-[6deg] opacity-[0.08] lg:size-28" />
      <BuildingIcon uid={`${uid}e`} className="ambient-float ambient-float-b absolute bottom-16 right-[6%] size-28 rotate-[4deg] opacity-[0.09] lg:size-32" />
    </div>
  );
}
