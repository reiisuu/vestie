import type { Wallet } from "./simulate.ts";

export type WalletTone = "invested" | "brokerage" | "savings" | "bank";

export const WALLET_META: Record<
  WalletTone,
  { label: string; short: string; accent: string; ink: string; soft: string; chart: string }
> = {
  invested: {
    label: "Invested Portfolio",
    short: "Invested",
    accent: "var(--wallet-invested)",
    ink: "var(--wallet-invested-ink)",
    soft: "var(--wallet-invested-soft)",
    chart: "var(--chart-invested)",
  },
  brokerage: {
    label: "Brokerage Buying Power",
    short: "Brokerage",
    accent: "var(--wallet-brokerage)",
    ink: "var(--wallet-brokerage-ink)",
    soft: "var(--wallet-brokerage-soft)",
    chart: "var(--chart-cash)",
  },
  savings: {
    label: "HYSA Savings",
    short: "HYSA Savings",
    accent: "var(--wallet-savings)",
    ink: "var(--wallet-savings-ink)",
    soft: "var(--wallet-savings-soft)",
    chart: "var(--chart-savings)",
  },
  bank: {
    label: "Bank Account",
    short: "Bank Account",
    accent: "var(--wallet-bank)",
    ink: "var(--wallet-bank-ink)",
    soft: "var(--wallet-bank-soft)",
    chart: "var(--chart-bank)",
  },
};

export const WALLET_FROM_KIND: Record<Wallet, WalletTone> = {
  bank: "bank",
  savings: "savings",
  investing: "brokerage",
};

export function walletLabel(wallet: Wallet): string {
  return WALLET_META[WALLET_FROM_KIND[wallet]].label;
}
