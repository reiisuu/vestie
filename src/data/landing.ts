export const HERO = {
  label: "Your Investing Bestie",
  headline: ["Turn Your Bets", "Into Assets."],
  body: "Vestie is a free Philippine investing simulator. Practice with virtual paydays, trade made-up PSE-style stocks, and learn why time in the market beats luck at the table. No sign-up is needed.",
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
    body: "Collect a virtual payday, split it across three funds with sliders you control, and watch your net worth grow day by day.",
    to: "/simulate",
    cta: "Open the Sandbox",
  },
  {
    id: "market",
    title: "Practice Market",
    body: "Ten fictional Philippine companies with their own charts, news, and key statistics. Buy and sell whole shares, starting at one.",
    to: "/market",
    cta: "Browse the Market",
  },
  {
    id: "academy",
    title: "Vestie Academy",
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
