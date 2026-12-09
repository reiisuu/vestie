import type { PresetId } from "./assets.ts";

export interface Resource {
  label: string;
  url: string;
  org: "BSP" | "Pag-IBIG" | "PSE";
}

export interface Module {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  resources: Resource[];
  presetId: PresetId;
}

export const MODULES: readonly Module[] = [
  {
    id: "expected-value",
    title: "Expected Value: Betting vs. Investing",
    summary:
      "Expected value is what you should get back on average if you repeat a choice many times. It shows why the house always wins and why patient investing tends to grow.",
    keyPoints: [
      "Expected value = (chance of winning × amount won) − (chance of losing × amount lost).",
      "Bet ₱100 on an even-money game you win 47% of the time: 0.47 × ₱100 − 0.53 × ₱100 = −₱6 per bet. Over 100 bets, expect to lose about ₱600.",
      "Invest ₱100 at an illustrative 6% a year: after one year you expect about ₱106. Prices swing, but the average points up.",
      "The house edge is built into every game. Investing puts the long-run average on your side instead.",
    ],
    resources: [
      {
        label: "BSP Financial Education modules (Module 4: Basics of Investing)",
        url: "https://www.bsp.gov.ph/Pages/InclusiveFinance/FinancialEducationLearningModules.aspx",
        org: "BSP",
      },
      {
        label: "BSP Economic and Financial Education",
        url: "https://www.bsp.gov.ph/Pages/InclusiveFinance/EconomicFinancialEducation.aspx",
        org: "BSP",
      },
    ],
    presetId: "ev-basics",
  },
  {
    id: "emergency-fund",
    title: "Emergency Fund and Safe Yield (Pag-IBIG MP2)",
    summary:
      "Before investing, build a cushion for surprises. Then put money you won't need for years into safe, steady savings like Pag-IBIG MP2.",
    keyPoints: [
      "Aim for 3 to 6 months of expenses in an emergency fund you can withdraw any time, such as a bank savings account.",
      "MP2 is a voluntary 5-year Pag-IBIG savings program. You can start with ₱500, and its dividends are tax-free.",
      "MP2 dividends have historically been higher than regular Pag-IBIG savings, but they change every year and are not guaranteed.",
      "Withdrawing before 5 years without a qualifying reason costs you 50% of the dividends earned, so only use money you can leave alone.",
    ],
    resources: [
      {
        label: "Pag-IBIG Fund: MP2 Savings",
        url: "https://www.pagibigfund.gov.ph/member_savings_mp2.html",
        org: "Pag-IBIG",
      },
      {
        label: "Virtual Pag-IBIG: MP2 enrollment",
        url: "https://www.pagibigfundservices.com/virtualpagibig/MP2Enrollment.aspx",
        org: "Pag-IBIG",
      },
      {
        label: "BSP Financial Education modules (Module 2: Saving and Budgeting)",
        url: "https://www.bsp.gov.ph/Pages/InclusiveFinance/FinancialEducationLearningModules.aspx",
        org: "BSP",
      },
    ],
    presetId: "safe-saver",
  },
  {
    id: "diversification",
    title: "Diversification: REITs and Index Funds",
    summary:
      "Don't put every peso in one basket. REITs and index funds let beginners own a slice of many properties or companies at once.",
    keyPoints: [
      "A REIT (real estate investment trust) owns income-producing property such as offices and malls, and pays most of its income to investors as dividends.",
      "An index fund buys every company in an index, such as the 30 companies in the PSEi, so one bad company can't sink you.",
      "Mixing safe savings, dividend payers, and an index fund smooths out the ride when one of them has a bad month.",
      "Diversification lowers risk, but it does not remove it. Stay invested for years, not weeks.",
    ],
    resources: [
      { label: "PSE Academy: free investor education", url: "https://www.pseacademy.com.ph/", org: "PSE" },
      { label: "About PSE Academy", url: "https://www.pseacademy.com.ph/about-us/", org: "PSE" },
    ],
    presetId: "diversified",
  },
];
