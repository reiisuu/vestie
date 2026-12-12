import { useState, type FormEvent } from "react";
import { ArrowDownUp, PiggyBank } from "lucide-react";
import { formatRate, SAVINGS_TIERS } from "../data/savings.ts";
import { formatPeso, parsePesoInput } from "../lib/format.ts";
import { interestEarned, savingsUnder, transferError, walletBalance, type SimState, type Wallet } from "../lib/simulate.ts";

interface Props {
  state: SimState;
  onTransfer: (to: Wallet, centavos: number) => void;
}

const DIRECTIONS: readonly { to: Wallet; label: string }[] = [
  { to: "investing", label: "Savings to Investing" },
  { to: "savings", label: "Investing to Savings" },
];

export default function SavingsPanel({ state, onTransfer }: Props) {
  const [to, setTo] = useState<Wallet>("investing");
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");

  const tier = SAVINGS_TIERS[state.savingsTier];
  const hysa = savingsUnder(state, "hysa");
  const bank = savingsUnder(state, "traditional");
  const delta = hysa - bank;
  const amount = parsePesoInput(text);
  const error = text.trim() === "" ? null : amount === null ? "Enter a peso amount." : transferError(state, to, amount);
  const from: Wallet = to === "savings" ? "investing" : "savings";

  function submit(event: FormEvent) {
    event.preventDefault();
    if (amount === null || error !== null) return;
    onTransfer(to, amount);
    setMessage(`Moved ${formatPeso(amount)} to ${to === "savings" ? "Savings" : "Investing Cash"}.`);
    setText("");
  }

  return (
    <section aria-labelledby="savings-heading" className="card p-5">
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="min-w-0">
          <h2 id="savings-heading" className="flex items-center gap-2 text-lg font-semibold">
            <PiggyBank className="size-5 text-brand-ink" aria-hidden="true" />
            Savings Wallet
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {tier.label} at {formatRate(tier.rateBps)}, credited on the 1st of each month after the 20% final tax. Interest
            earned so far: <span className="font-semibold tabular-nums text-ink">{formatPeso(interestEarned(state))}</span>.
          </p>
          <p className="mt-3 min-h-14 rounded-2xl bg-brand-soft p-3 text-sm" aria-live="polite">
            {hysa === 0 && bank === 0 ? (
              "Send part of your payday to savings to see how a HYSA compares with a traditional bank."
            ) : (
              <>
                In a HYSA you would have <strong className="tabular-nums">{formatPeso(delta)}</strong> more than in a
                traditional bank.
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
          <div role="radiogroup" aria-label="Transfer Direction" className="mt-3 grid grid-cols-1 gap-1 rounded-2xl border border-line bg-surface p-1">
            {DIRECTIONS.map((item) => (
              <button
                key={item.to}
                type="button"
                role="radio"
                aria-checked={to === item.to}
                onClick={() => {
                  setTo(item.to);
                  setMessage("");
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  to === item.to ? "bg-brand-soft text-brand-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <label htmlFor="transfer-amount" className="mt-3 block text-xs font-medium text-ink-muted">
            Amount (available: <span className="tabular-nums">{formatPeso(walletBalance(state, from))}</span>)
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
