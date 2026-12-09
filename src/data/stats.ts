export type StatSource = "PAGCOR" | "PSE" | "BSP";
export type StatSide = "betting" | "investing" | "literacy";

export interface Stat {
  id: string;
  side: StatSide;
  /** The number used for bars and count-ups. */
  amount: number;
  prefix?: string;
  suffix: string;
  decimals: number;
  label: string;
  note?: string;
  source: StatSource;
  sourceTitle: string;
  sourceUrl: string;
  asOf: string;
}

export const STATS = {
  egamingAccounts: {
    id: "egaming-accounts",
    side: "betting",
    amount: 32.1,
    suffix: "M",
    decimals: 1,
    label: "Registered e-gaming player accounts in the Philippines.",
    note: "PAGCOR later said about 10 million adults actively play, since many people hold several accounts.",
    source: "PAGCOR",
    sourceTitle: "PAGCOR records cited at a Senate hearing (Inquirer)",
    sourceUrl: "https://newsinfo.inquirer.net/2095743/32-million-adult-filipinos-are-gamblers-pagcor-records-show",
    asOf: "July 15, 2025",
  },
  egamingRevenue: {
    id: "egaming-revenue",
    side: "betting",
    amount: 201.12,
    prefix: "₱",
    suffix: "B",
    decimals: 2,
    label: "Gross revenue from electronic and online gaming in 2025.",
    note: "It rose 30% from 2024 and is now over half of all gaming revenue.",
    source: "PAGCOR",
    sourceTitle: "PH Gross Gaming Revenues up 6.39% to Php396.14B in 2025",
    sourceUrl: "https://www.pagcor.ph/headlines/ph-gross-gaming-revenues-up-6.39percent-to-php396.14b-in-2025.html",
    asOf: "2025",
  },
  retailStockAccounts: {
    id: "retail-stock-accounts",
    side: "investing",
    amount: 3.61,
    suffix: "M",
    decimals: 2,
    label: "Retail stock market accounts in the Philippines.",
    source: "PSE",
    sourceTitle: "2025 Stock Market Investor Profile",
    sourceUrl: "https://documents.pse.com.ph/wp-content/uploads/sites/15/2026/05/2025-SMIP-Infographic.pdf",
    asOf: "2025",
  },
  activeRetailAccounts: {
    id: "active-retail-accounts",
    side: "investing",
    amount: 11.7,
    suffix: "%",
    decimals: 1,
    label: "Share of retail stock accounts that were active.",
    source: "PSE",
    sourceTitle: "2025 Stock Market Investor Profile",
    sourceUrl: "https://documents.pse.com.ph/wp-content/uploads/sites/15/2026/05/2025-SMIP-Infographic.pdf",
    asOf: "2025",
  },
  financialLiteracy: {
    id: "financial-literacy",
    side: "literacy",
    amount: 74,
    suffix: "%",
    decimals: 0,
    label: "Share of Filipino adults who answered at least half of BSP's basic financial literacy questions.",
    note: "Understanding of compound interest still lags.",
    source: "BSP",
    sourceTitle: "2025 Consumer Finance and Inclusion Survey",
    sourceUrl:
      "https://www.bsp.gov.ph/Inclusive%20Finance/Financial%20Inclusion%20Reports%20and%20Publications/2025/2025CFISreport.pdf",
    asOf: "2025",
  },
} as const satisfies Record<string, Stat>;

export function formatStat(stat: Stat, amount: number = stat.amount): string {
  return `${stat.prefix ?? ""}${amount.toFixed(stat.decimals)}${stat.suffix}`;
}
