import { useState, type FormEvent } from "react";
import { ArrowDownUp, ExternalLink, Landmark, PiggyBank } from "lucide-react";
import { formatRate, SAVINGS_SOURCES, SAVINGS_TIER_IDS, SAVINGS_TIERS, type SavingsTier } from "../data/savings.ts";
import { formatPeso, parsePesoInput } from "../lib/format.ts";
import {
  interestEarned,
  savingsUnder,
  transferError,
  walletBalance,
  type SimState,
  type Wallet,
} from "../lib/simulate.ts";

interface Props {
  state: SimState;
  onTransfer: (from: Wallet, to: Wallet, centavos: number) => void;
  onTier: (tier: SavingsTier) => void;
}

const ROUTES: readonly { from: Wallet; to: Wallet; label: string }[] = [
  { from: "bank", to: "savings", label: "Bank → Savings" },
  { from: "bank", to: "investing", label: "Bank → Brokerage" },
  { from: "savings", to: "bank", label: "Savings → Bank" },
  { from: "investing", to: "bank", label: "Brokerage → Bank" },
];

const QUICK_PCTS = [25, 50, 100] as const;

export default function BankPanel({ state, onTransfer, onTier }: Props) {
  const [route, setRoute] = useState<(typeof ROUTES)[number]>(ROUTES[0]!);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");

  const tier = SAVINGS_TIERS[state.savingsTier];
  const hysa = savingsUnder(state, "hysa");
  const bank = savingsUnder(state, "traditional");
  const delta = hysa - bank;
  const available = walletBalance(state, route.from);
  const amount = parsePesoInput(text);
  const error = text.trim() === "" ? null : amount === null ? "Enter a peso amount." : transferError(state, route.from, route.to, amount);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (amount === null || error !== null) return;
    onTransfer(route.from, route.to, amount);
    setMessage(`Moved ${formatPeso(amount)}.`);
    setText("");
  }

  function quick(pct: number) {
    const cents = Math.floor((available * pct) / 100);
    if (cents < 1) {
      setMessage("Nothing available to move.");
      return;
    }
    onTransfer(route.from, route.to, cents);
    setMessage(`Moved ${formatPeso(cents)} (${pct}%).`);
    setText("");
  }

  return (
    <section aria-labelledby="bank-heading" className="card p-5">
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="min-w-0">
          <h2 id="bank-heading" className="flex items-center gap-2 text-lg font-semibold">
            <Landmark className="size-5 text-brand-ink" aria-hidden="true" />
            Bank Allocation
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Paydays land in your Bank Account. Move money into Savings or Brokerage Buying Power when you are ready.
            Interest earned so far:{" "}
            <span className="font-semibold tabular-nums text-ink">{formatPeso(interestEarned(state))}</span>.
          </p>

          <fieldset className="mt-4">
            <legend className="flex items-center gap-2 text-sm font-semibold">
              <PiggyBank className="size-4 text-brand-ink" aria-hidden="true" />
              Savings Tier
            </legend>
            <div role="radiogroup" aria-label="Savings Tier" className="mt-2 grid gap-2 sm:grid-cols-2">
              {SAVINGS_TIER_IDS.map((id) => {
                const item = SAVINGS_TIERS[id];
                const active = state.savingsTier === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onTier(id)}
                    className={`rounded-2xl border p-3 text-left transition-colors ${
                      active ? "border-primary bg-brand-soft" : "border-line hover:border-brand-500"
                    }`}
                  >
                    <span className="block text-sm font-semibold">
                      {item.label}, {formatRate(item.rateBps)}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-muted">{item.description}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              Interest after the 20% final tax. See{" "}
              <a
                href={SAVINGS_SOURCES.rates.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 font-medium text-brand-ink underline underline-offset-2"
              >
                BSP rates
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>{" "}
              and{" "}
              <a
                href={SAVINGS_SOURCES.tax.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 font-medium text-brand-ink underline underline-offset-2"
              >
                the final tax
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
              .
            </p>
          </fieldset>

          <p className="mt-3 min-h-14 rounded-2xl bg-brand-soft p-3 text-sm" aria-live="polite">
            {hysa === 0 && bank === 0 ? (
              "Transfer into Savings to see how a HYSA compares with a traditional bank."
            ) : (
              <>
                In a HYSA you would have <strong className="tabular-nums">{formatPeso(delta)}</strong> more than in a
                traditional bank ({tier.label} is active).
              </>
            )}
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl border border-line p-3">
              <dt className="text-xs text-ink-muted">If kept in a HYSA</dt>
              <dd className="font-semibold tabular-nums">{formatPeso(hysa)}</dd>
            </div>
            <div className="rounded-2xl border border-line p-3">
              <dt className="text-xs text-ink-muted">If kept in a traditional bank</dt>
              <dd className="font-semibold tabular-nums">{formatPeso(bank)}</dd>
            </div>
          </dl>
        </div>

        <form onSubmit={submit} className="rounded-2xl border border-line bg-surface-2 p-4" aria-labelledby="transfer-heading">
          <h3 id="transfer-heading" className="flex items-center gap-2 text-sm font-semibold">
            <ArrowDownUp className="size-4 text-brand-ink" aria-hidden="true" />
            Move Money
          </h3>
          <div role="radiogroup" aria-label="Transfer Route" className="mt-3 grid grid-cols-1 gap-1 rounded-2xl border border-line bg-surface p-1">
            {ROUTES.map((item) => (
              <button
                key={`${item.from}-${item.to}`}
                type="button"
                role="radio"
                aria-checked={route.from === item.from && route.to === item.to}
                onClick={() => {
                  setRoute(item);
                  setMessage("");
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  route.from === item.from && route.to === item.to ? "bg-brand-soft text-brand-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick Amounts">
            {QUICK_PCTS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => quick(pct)}
                disabled={available < 1}
                className="rounded-full border border-line px-3 py-1 text-xs font-semibold tabular-nums text-ink-muted hover:border-brand-500 hover:text-ink disabled:opacity-50"
              >
                {pct}%
              </button>
            ))}
          </div>

          <label htmlFor="transfer-amount" className="mt-3 block text-xs font-medium text-ink-muted">
            Amount (available: <span className="tabular-nums">{formatPeso(available)}</span>)
          </label>
          <div className="relative mt-1">
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-muted">
              ₱
            </span>
            <input
              id="transfer-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setMessage("");
              }}
              aria-describedby="transfer-status"
              className="field pl-7 text-right tabular-nums"
            />
          </div>
          <button type="submit" disabled={amount === null || error !== null} className="btn-primary mt-3 w-full py-2 text-sm">
            Transfer
          </button>
          <p id="transfer-status" role="status" className="mt-2 min-h-5 text-xs text-ink-muted">
            {error ?? (message || "\u00a0")}
          </p>
        </form>
      </div>
    </section>
  );
}
