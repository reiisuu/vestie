export const HERO = {
  label: "Free Philippine Investing Simulator",
  headline: ["Turn Your Bets", "Into Assets."],
  body: "Enbi is a free Philippine investing simulator. Split virtual paydays between savings and investing, trade made-up PSE-style stocks, REITs, and funds, and learn why time in the market beats luck at the table. No sign-up is needed.",
  primary: "Start Simulating",
  secondary: "Explore the Academy",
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
    body: "Collect a virtual payday, split it between savings and investing, compare a high-yield savings account with a traditional bank, and watch your net worth grow day by day.",
    to: "/simulate",
    cta: "Open the Sandbox",
  },
  {
    id: "market",
    title: "Practice Market",
    body: "Fictional Philippine stocks and REITs plus three funds, each with its own chart and key statistics. Spend your investing cash on whole shares or any peso amount of a fund.",
    to: "/market",
    cta: "Browse the Market",
  },
  {
    id: "academy",
    title: "Enbi Academy",
    body: "Three short modules with lessons, hands-on calculators, and quizzes, all linked to official BSP, Pag-IBIG, and PSE sources.",
    to: "/learn",
    cta: "Start Learning",
  },
  {
    id: "realistic",
    title: "Realistic Mode",
    body: "Paydays arrive on the 15th and the 30th, just like a real job. Move one day at a time or skip ahead to the next payday.",
    to: "/simulate",
    cta: "Try Realistic Mode",
  },
];
