export const HERO = {
  label: "Free Philippine Investing Simulator",
  headline: ["Turn Your Bets", "Into Assets."],
  body: "Split virtual paydays between HYSA savings and brokerage, then practice with made-up PSE-style stocks, REITs, and funds.",
  primary: "Start Simulating",
  secondary: "Explore Academy",
} as const;

export interface Feature {
  id: "sandbox" | "market" | "academy" | "realistic";
  title: string;
  body: string;
  to: string;
  cta: string;
}

export const FEATURES: readonly Feature[] = [
  {
    id: "sandbox",
    title: "Payday Sandbox",
    body: "Bank → HYSA or Brokerage. Compare rates and watch net worth grow.",
    to: "/simulate",
    cta: "Open Sandbox",
  },
  {
    id: "market",
    title: "Practice Market",
    body: "Trade fictional stocks, REITs, and funds with Buying Power.",
    to: "/market",
    cta: "Browse Market",
  },
  {
    id: "academy",
    title: "Enbi Academy",
    body: "Short modules with lessons, tools, and quizzes from BSP and PSE sources.",
    to: "/learn",
    cta: "Start Learning",
  },
  {
    id: "realistic",
    title: "Realistic Mode",
    body: "Paydays on the 15th and 30th. Advance one day or skip ahead.",
    to: "/simulate",
    cta: "Try Realistic",
  },
];

export const SAMPLE_PAYDAY = 250_000; // ₱2,500.00
