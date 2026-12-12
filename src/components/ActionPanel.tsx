import { useState, type FormEvent } from "react";
import { CircleHelp, HandCoins, Zap } from "lucide-react";
import { formatRate, SAVINGS_SOURCES, SAVINGS_TIER_IDS, SAVINGS_TIERS, type SavingsTier } from "../data/savings.ts";
import { formatLongDate, formatShortDate, isPayday } from "../lib/calendar.ts";
import { formatPeso, parsePesoInput } from "../lib/format.ts";
import {
  canAdvance,
  canCollectPayday,
  currentDate,
  nextPaydayDate,
  transferError,
  walletBalance,
  type Mode,
  type SimState,
  type Wallet,
} from "../lib/simulate.ts";

interface Props {
  state: SimState;
  onNextDay: () => void;
  onSkip: () => void;
  onCollect: () => void;
  onQuick: () => void;
  onMode: (mode: Mode) => void;
  onPayday: (centavos: number) => void;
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
const PAYDAY_PRESETS = [50_000, 100_000, 250_000, 500_000] as const;

export default function ActionPanel({
  state,
  onNextDay,
  onSkip,
  onCollect,
  onQuick,
  onMode,
  onPayday,
  onTransfer,
  onTier,
}: Props) {
  const [route, setRoute] = useState<(typeof ROUTES)[number]>(ROUTES[0]!);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");

  const today = currentDate(state);
  const collectable = canCollectPayday(state);
  const advanceable = canAdvance(state);
  const nextPayday = nextPaydayDate(state);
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
      setMessage("Nothing to move.");
      return;
    }
    onTransfer(route.from, route.to, cents);
    setMessage(`Moved ${formatPeso(cents)} (${pct}%).`);
    setText("");
  }

  return (
    <section id="payday-actions" aria-labelledby="actions-heading" className="card space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="actions-heading" className="text-lg font-semibold">
            Payday &amp; Cash
          </h2>
          <p className="mt-0.5 text-sm tabular-nums text-ink-muted">{formatLongDate(today)}</p>
        </div>
        <div role="radiogroup" aria-label="Mode" className="inline-flex rounded-full border border-line bg-surface-2 p-0.5">
          {(["realistic", "quick"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={state.mode === mode}
              onClick={() => onMode(mode)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${
                state.mode === mode ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {state.mode === "realistic" ? (
        <div className="flex flex-col gap-2">
          <button type="button" className="btn-primary w-full py-3" onClick={onCollect} disabled={!collectable}>
            <HandCoins className="size-5" aria-hidden="true" />
            {collectable ? `Receive ${formatPeso(state.paydayAmount)}` : `Next: ${formatShortDate(nextPayday)}`}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-secondary py-2 text-sm" onClick={onNextDay} disabled={!advanceable}>
              Next Day
            </button>
            <button type="button" className="btn-secondary py-2 text-sm" onClick={onSkip} disabled={!advanceable}>
              Skip Ahead
            </button>
          </div>
          <p className="min-h-5 text-xs text-ink-muted" aria-live="polite">
            {isPayday(today) && collectable ? "Collect before advancing." : "\u00a0"}
          </p>
        </div>
      ) : (
        <button type="button" className="btn-primary w-full py-3" onClick={onQuick}>
          <Zap className="size-5" aria-hidden="true" />
          Receive Payday (+1 mo)
        </button>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Payday Amount">
        {PAYDAY_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={state.paydayAmount === preset}
            onClick={() => onPayday(preset)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums ${
              state.paydayAmount === preset
                ? "border-primary bg-primary text-on-primary"
                : "border-line text-ink-muted hover:border-brand-500 hover:text-ink"
            }`}
          >
            {formatPeso(preset)}
          </button>
        ))}
      </div>

      <div className="border-t border-line pt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Transfers</h3>
          <div className="relative group">
            <button
              type="button"
              className="inline-flex size-7 items-center justify-center rounded-full border border-line text-ink-muted hover:text-ink"
              aria-label="Savings rate notes"
              title={`Interest after 20% final tax. Sources: ${SAVINGS_SOURCES.rates.label}; ${SAVINGS_SOURCES.tax.label}`}
            >
              <CircleHelp className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div role="radiogroup" aria-label="Savings Tier" className="mt-2 grid grid-cols-2 gap-2">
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
                className={`rounded-xl border px-3 py-2.5 text-left text-sm font-semibold ${
                  active ? "border-primary bg-brand-soft text-brand-ink" : "border-line text-ink-muted hover:text-ink"
                }`}
              >
                {item.shortLabel}
                <span className="mt-0.5 block text-xs font-medium tabular-nums opacity-90">{formatRate(item.rateBps)}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={submit} className="mt-3 space-y-3">
          <div role="radiogroup" aria-label="Transfer Route" className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-2 p-1">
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
                className={`rounded-lg px-2 py-2 text-xs font-semibold ${
                  route.from === item.from && route.to === item.to ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Quick Amounts">
            {QUICK_PCTS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => quick(pct)}
                disabled={available < 1}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold tabular-nums text-ink-muted hover:border-brand-500 hover:text-ink disabled:opacity-50"
              >
                {pct}%
              </button>
            ))}
            <span className="self-center text-xs tabular-nums text-ink-muted">Avail. {formatPeso(available)}</span>
          </div>

          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-muted">
                ₱
              </span>
              <input
                id="transfer-amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                aria-label="Transfer amount"
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setMessage("");
                }}
                className="field pl-7 text-right"
              />
            </div>
            <button type="submit" disabled={amount === null || error !== null} className="btn-primary shrink-0 px-4 py-2 text-sm">
              Move
            </button>
          </div>
          <p role="status" className="min-h-5 text-xs text-ink-muted">
            {error ?? (message || "\u00a0")}
          </p>
        </form>
      </div>
    </section>
  );
}
