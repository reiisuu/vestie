export type StatSource = "PAGCOR" | "PSE" | "BSP";
export type StatSide = "betting" | "investing" | "literacy";

export interface Stat {
  id: string;
  side: StatSide;
  value: string;
  label: string;
  note?: string;
  source: StatSource;
  sourceTitle: string;
  sourceUrl: string;
  asOf: string;
}

export const STATS: readonly Stat[] = [
  {
    id: "egaming-accounts",
    side: "betting",
    value: "32.1M",
    label: "registered e-gaming player accounts in the Philippines",
    note: "PAGCOR later said about 10 million adults actively play, since many people hold several accounts.",
    source: "PAGCOR",
    sourceTitle: "PAGCOR records cited at a Senate hearing (Inquirer)",
    sourceUrl: "https://newsinfo.inquirer.net/2095743/32-million-adult-filipinos-are-gamblers-pagcor-records-show",
    asOf: "July 15, 2025",
  },
  {
    id: "egaming-revenue",
    side: "betting",
    value: "₱201.12B",
    label: "gross revenue from electronic and online gaming",
    note: "Up 30% from 2024, and now over half of all gaming revenue.",
    source: "PAGCOR",
    sourceTitle: "PH Gross Gaming Revenues up 6.39% to Php396.14B in 2025",
    sourceUrl: "https://www.pagcor.ph/headlines/ph-gross-gaming-revenues-up-6.39percent-to-php396.14b-in-2025.html",
    asOf: "2025",
  },
  {
    id: "retail-stock-accounts",
    side: "investing",
    value: "3.61M",
    label: "retail stock market accounts",
    source: "PSE",
    sourceTitle: "2025 Stock Market Investor Profile",
    sourceUrl: "https://documents.pse.com.ph/wp-content/uploads/sites/15/2026/05/2025-SMIP-Infographic.pdf",
    asOf: "2025",
  },
  {
    id: "active-retail-accounts",
    side: "investing",
    value: "11.7%",
    label: "of retail stock accounts were active",
    source: "PSE",
    sourceTitle: "2025 Stock Market Investor Profile",
    sourceUrl: "https://documents.pse.com.ph/wp-content/uploads/sites/15/2026/05/2025-SMIP-Infographic.pdf",
    asOf: "2025",
  },
  {
    id: "financial-literacy",
    side: "literacy",
    value: "74%",
    label: "of Filipino adults answered at least half of BSP's basic financial literacy questions",
    note: "Understanding of compound interest still lags.",
    source: "BSP",
    sourceTitle: "2025 Consumer Finance and Inclusion Survey",
    sourceUrl:
      "https://www.bsp.gov.ph/Inclusive%20Finance/Financial%20Inclusion%20Reports%20and%20Publications/2025/2025CFISreport.pdf",
    asOf: "2025",
  },
];
