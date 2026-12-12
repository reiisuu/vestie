/** PSE sector names, used so the fictional market feels like the real board. */
export const SECTORS = ["Financials", "Industrial", "Holding Firms", "Property", "Services", "Mining and Oil", "REIT"] as const;
export type Sector = (typeof SECTORS)[number];

export const TICKERS = ["BAYN", "ISLA", "KAPE", "ARAW", "LUZR", "DAGT", "BUKD", "SAYA", "BHAY", "MINA", "ANIT", "TALA"] as const;
export type Ticker = (typeof TICKERS)[number];

export interface Stock {
  ticker: Ticker;
  name: string;
  /** Every Enbi company is made up. The literal type stops a real company from being added by mistake. */
  isFictional: true;
  sector: Sector;
  subsector: string;
  description: string;
  founded: number;
  headquarters: string;
  sharesOutstanding: number;
  /** Price on the first simulated day, in centavos. */
  basePrice: number;
  /** Illustrative yearly drift as a decimal. */
  drift: number;
  /** Illustrative yearly volatility as a decimal. */
  volatility: number;
  /** Yearly dividend as a share of the price (0.04 = 4%). */
  dividendYield: number;
  /** Yearly earnings per share in centavos, used for the P/E ratio. */
  eps: number;
  color: string;
}

export const STOCKS: Record<Ticker, Stock> = {
  BAYN: {
    ticker: "BAYN",
    name: "Bayanihan Bank Corporation",
    isFictional: true,
    sector: "Financials",
    subsector: "Banks",
    description:
      "Bayanihan Bank serves small businesses and overseas Filipino families through branches and a mobile app. Most of its income comes from loans and remittance fees.",
    founded: 1964,
    headquarters: "Makati City",
    sharesOutstanding: 4_800_000_000,
    basePrice: 12_850,
    drift: 0.08,
    volatility: 0.22,
    dividendYield: 0.032,
    eps: 1_210,
    color: "#2563eb",
  },
  ISLA: {
    ticker: "ISLA",
    name: "Islas Digital Telecom, Inc.",
    isFictional: true,
    sector: "Services",
    subsector: "Telecommunications",
    description:
      "Islas Digital runs a mobile network and fiber internet across the archipelago. It spends heavily on new cell sites, so its profits grow slowly but steadily.",
    founded: 1998,
    headquarters: "Taguig City",
    sharesOutstanding: 2_100_000_000,
    basePrice: 98_500,
    drift: 0.05,
    volatility: 0.18,
    dividendYield: 0.051,
    eps: 7_420,
    color: "#7c3aed",
  },
  KAPE: {
    ticker: "KAPE",
    name: "Kape Republic Corporation",
    isFictional: true,
    sector: "Industrial",
    subsector: "Food, Beverage and Tobacco",
    description:
      "Kape Republic roasts local coffee beans and sells ready-to-drink coffee in convenience stores nationwide. Its sales rise with consumer spending.",
    founded: 2009,
    headquarters: "Batangas City",
    sharesOutstanding: 1_350_000_000,
    basePrice: 4_620,
    drift: 0.11,
    volatility: 0.3,
    dividendYield: 0.014,
    eps: 238,
    color: "#b45309",
  },
  ARAW: {
    ticker: "ARAW",
    name: "Araw Solar Power Corporation",
    isFictional: true,
    sector: "Industrial",
    subsector: "Electricity, Energy, Power and Water",
    description:
      "Araw Solar builds and operates solar farms in Luzon and the Visayas and sells the power under long-term contracts. Its growth depends on new projects being approved.",
    founded: 2015,
    headquarters: "Pasig City",
    sharesOutstanding: 3_900_000_000,
    basePrice: 312,
    drift: 0.12,
    volatility: 0.38,
    dividendYield: 0,
    eps: 9,
    color: "#eab308",
  },
  LUZR: {
    ticker: "LUZR",
    name: "LuzRail Logistics Corporation",
    isFictional: true,
    sector: "Services",
    subsector: "Transportation Services",
    description:
      "LuzRail moves cargo between ports and warehouses using freight trains and trucks. Its results follow trade volumes and fuel prices.",
    founded: 1987,
    headquarters: "Caloocan City",
    sharesOutstanding: 1_100_000_000,
    basePrice: 2_175,
    drift: 0.07,
    volatility: 0.26,
    dividendYield: 0.022,
    eps: 165,
    color: "#0891b2",
  },
  DAGT: {
    ticker: "DAGT",
    name: "Dagat Holdings, Inc.",
    isFictional: true,
    sector: "Holding Firms",
    subsector: "Holding Firms",
    description:
      "Dagat Holdings owns stakes in shipping, fisheries, and resort businesses. A holding firm spreads its risk across several industries at once.",
    founded: 1952,
    headquarters: "Cebu City",
    sharesOutstanding: 6_400_000_000,
    basePrice: 5_840,
    drift: 0.07,
    volatility: 0.2,
    dividendYield: 0.025,
    eps: 512,
    color: "#0d9488",
  },
  BUKD: {
    ticker: "BUKD",
    name: "Bukid Agri Ventures, Inc.",
    isFictional: true,
    sector: "Industrial",
    subsector: "Food, Beverage and Tobacco",
    description:
      "Bukid Agri grows rice and corn and supplies feeds to farms in Mindanao. Weather and harvest prices move its earnings from year to year.",
    founded: 2003,
    headquarters: "Davao City",
    sharesOutstanding: 900_000_000,
    basePrice: 1_090,
    drift: 0.06,
    volatility: 0.32,
    dividendYield: 0.018,
    eps: 71,
    color: "#65a30d",
  },
  SAYA: {
    ticker: "SAYA",
    name: "SayaMart Retail, Inc.",
    isFictional: true,
    sector: "Services",
    subsector: "Retail",
    description:
      "SayaMart runs neighborhood grocery stores in provincial towns. Holiday spending and remittances are its busiest seasons.",
    founded: 1994,
    headquarters: "Quezon City",
    sharesOutstanding: 2_700_000_000,
    basePrice: 3_455,
    drift: 0.08,
    volatility: 0.21,
    dividendYield: 0.027,
    eps: 198,
    color: "#db2777",
  },
  BHAY: {
    ticker: "BHAY",
    name: "Bahay Land Corporation",
    isFictional: true,
    sector: "Property",
    subsector: "Property",
    description:
      "Bahay Land builds affordable homes and townships outside Metro Manila. Lower interest rates make home loans cheaper, which helps its sales.",
    founded: 1979,
    headquarters: "Santa Rosa, Laguna",
    sharesOutstanding: 5_200_000_000,
    basePrice: 1_860,
    drift: 0.07,
    volatility: 0.25,
    dividendYield: 0.03,
    eps: 214,
    color: "#ea580c",
  },
  MINA: {
    ticker: "MINA",
    name: "Mina Gold Mining Corporation",
    isFictional: true,
    sector: "Mining and Oil",
    subsector: "Mining",
    description:
      "Mina Gold operates an underground gold mine in the Cordilleras. Its share price swings with world gold prices, so it is the riskiest stock on this board.",
    founded: 1938,
    headquarters: "Baguio City",
    sharesOutstanding: 2_300_000_000,
    basePrice: 735,
    drift: 0.06,
    volatility: 0.45,
    dividendYield: 0.01,
    eps: 41,
    color: "#ca8a04",
  },
  ANIT: {
    ticker: "ANIT",
    name: "Anito Office and Retail REIT, Inc.",
    isFictional: true,
    sector: "REIT",
    subsector: "Office and Retail",
    description:
      "Anito REIT owns office towers and neighborhood malls in Metro Manila and Cebu. Like real Philippine REITs, it must pay out most of its rental income as dividends.",
    founded: 2021,
    headquarters: "Taguig City",
    sharesOutstanding: 3_600_000_000,
    basePrice: 2_840,
    drift: 0.04,
    volatility: 0.14,
    dividendYield: 0.062,
    eps: 198,
    color: "#4f46e5",
  },
  TALA: {
    ticker: "TALA",
    name: "Tala Logistics REIT Corporation",
    isFictional: true,
    sector: "REIT",
    subsector: "Industrial and Logistics",
    description:
      "Tala REIT leases warehouses and cold-storage hubs near ports and expressways. Online shopping keeps its spaces full, and tenants sign long contracts.",
    founded: 2022,
    headquarters: "Calamba, Laguna",
    sharesOutstanding: 2_400_000_000,
    basePrice: 1_520,
    drift: 0.05,
    volatility: 0.16,
    dividendYield: 0.057,
    eps: 97,
    color: "#0f766e",
  },
};

export function isTicker(value: unknown): value is Ticker {
  return typeof value === "string" && (TICKERS as readonly string[]).includes(value);
}
