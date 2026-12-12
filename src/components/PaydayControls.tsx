import { useState } from "react";
import { CalendarDays, ExternalLink, FastForward, HandCoins, SkipForward, Zap } from "lucide-react";
import { formatRate, SAVINGS_SOURCES, SAVINGS_TIER_IDS, SAVINGS_TIERS, type SavingsTier } from "../data/savings.ts";
import { formatLongDate, formatShortDate, formatWeekday, isPayday } from "../lib/calendar.ts";
import { formatPeso } from "../lib/format.ts";
import {
  canAdvance,
  canCollectPayday,
  currentDate,
  MAX_PAYDAY,
  MIN_PAYDAY,
  nextPaydayDate,
  splitPayday,
  type Mode,
  type SimState,
} from "../lib/simulate.ts";
import PesoInput from "./PesoInput.tsx";

interface Props {
  state: SimState;
  onNextDay: () => void;
  onSkip: () => void;
  onCollect: () => void;
  onQuick: () => void;
  onMode: (mode: Mode) => void;
  onPayday: (centavos: number) => void;
  onSavingsPct: (pct: number) => void;
  onTier: (tier: SavingsTier) => void;
  onAutoInvest: (on: boolean) => void;
}

const MODE_INFO: Record<Mode, { label: string; hint: string }> = {
  realistic: { label: "Realistic", hint: "Paydays arrive on the 15th and the 30th." },
  quick: { label: "Quick", hint: "Each click moves one month ahead and deposits one payday." },
};
const MODES = (Object.keys(MODE_INFO) as Mode[]).map((value) => ({ value, ...MODE_INFO[value] }));

/** Quick payday amounts in centavos. */
const PAYDAY_PRESETS = [50_000, 100_000, 250_000, 500_000] as const;

function SplitInput({ value, onCommit }: { value: number; onCommit: (pct: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    if (draft === null) return;
    const parsed = Number(draft);
    if (draft.trim() !== "" && Number.isFinite(parsed)) onCommit(parsed);
    setDraft(null);
  }

  return (
    <div className="relative w-20">
      <label htmlFor="savings-pct-input" className="sr-only">
        Savings Percent
      </label>
      <input
        id="savings-pct-input"
        type="number"
        min={0}
        max={100}
        step={1}
        inputMode="numeric"
        value={draft ?? String(value)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
          if (event.key === "Escape") setDraft(null);
        }}
        className="field pr-7 text-right tabular-nums"
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-ink-muted">
        %
      </span>
    </div>
  );
}

export default function PaydayControls({
  state,
  onNextDay,
  onSkip,
  onCollect,
  onQuick,
  onMode,
  onPayday,
  onSavingsPct,
  onTier,
  onAutoInvest,
}: Props) {
  const today = currentDate(state);
  const collectable = canCollectPayday(state);
  const advanceable = canAdvance(state);
  const nextPayday = nextPaydayDate(state);
  const mode = MODE_INFO[state.mode];
  const split = splitPayday(state.paydayAmount, state.savingsPct);
  const investingPct = 100 - state.savingsPct;

  return (
    <section aria-labelledby="controls-heading" className="card p-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex size-14 flex-col items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
            <CalendarDays className="size-5" aria-hidden="true" />
            <span className="text-xs font-semibold">{formatWeekday(today)}</span>
          </div>
          <div>
            <h2 id="controls-heading" className="text-sm font-medium text-ink-muted">
              Simulated Date
            </h2>
            <p className="text-2xl font-bold tabular-nums" aria-live="polite">
              {formatLongDate(today)}
            </p>
            {state.mode === "realistic" && (
              <p className="text-sm text-ink-muted">
                {isPayday(today) ? "Today is payday." : `Next payday is ${formatShortDate(nextPayday)}.`}
              </p>
            )}
          </div>
        </div>

        <div role="radiogroup" aria-label="Simulation Mode" className="inline-flex self-start rounded-full border border-line bg-surface-2 p-1 sm:self-auto">
          {MODES.map((item) => (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={state.mode === item.value}
              onClick={() => onMode(item.value)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                state.mode === item.value ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        {state.mode === "realistic" ? (
          <>
            <button type="button" className="btn-primary flex-1 py-3 text-base" onClick={onCollect} disabled={!collectable}>
              <HandCoins className="size-5" aria-hidden="true" />
              {collectable ? `Collect Payday: ${formatPeso(state.paydayAmount)}` : `Next Payday: ${formatShortDate(nextPayday)}`}
            </button>
            <button type="button" className="btn-secondary" onClick={onNextDay} disabled={!advanceable}>
              <SkipForward className="size-4" aria-hidden="true" />
              Next Day
            </button>
            <button type="button" className="btn-secondary" onClick={onSkip} disabled={!advanceable}>
              <FastForward className="size-4" aria-hidden="true" />
              Skip to Payday
            </button>
          </>
        ) : (
          <button type="button" className="btn-primary flex-1 py-3 text-base" onClick={onQuick}>
            <Zap className="size-5" aria-hidden="true" />
            Next Payday: +1 Month and {formatPeso(state.paydayAmount)}
          </button>
        )}
      </div>
      <p className="mt-2 min-h-4 text-xs text-accent-ink" aria-live="polite">
        {state.mode === "realistic" && collectable ? "Collect today\u2019s payday before moving to the next day." : "\u00a0"}
      </p>

      <div className="mt-5 grid gap-5 border-t border-line pt-5">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p aria-hidden="true" className="mb-1 text-xs font-medium text-ink-muted">
                Payday Amount
              </p>
              <PesoInput
                id="payday-amount"
                label="Payday Amount"
                describedBy="payday-hint"
                value={state.paydayAmount}
                onCommit={onPayday}
                className="w-40"
              />
            </div>
            <p id="payday-hint" className="text-xs text-ink-muted sm:max-w-xs sm:text-right">
              {mode.hint} Any amount from {formatPeso(MIN_PAYDAY)} to {formatPeso(MAX_PAYDAY)}. Split it between savings
              and investing below.
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Payday Amount Presets">
            {PAYDAY_PRESETS.map((amount) => (
              <button
                key={amount}
                type="button"
                aria-pressed={state.paydayAmount === amount}
                onClick={() => onPayday(amount)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                  state.paydayAmount === amount
                    ? "border-primary bg-primary text-on-primary"
                    : "border-line text-ink-muted hover:border-brand-500 hover:text-ink"
                }`}
              >
                {formatPeso(amount)}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={!(PAYDAY_PRESETS as readonly number[]).includes(state.paydayAmount)}
              onClick={() => document.getElementById("payday-amount")?.focus()}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                !(PAYDAY_PRESETS as readonly number[]).includes(state.paydayAmount)
                  ? "border-primary bg-primary text-on-primary"
                  : "border-line text-ink-muted hover:border-brand-500 hover:text-ink"
              }`}
            >
              Custom
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="savings-pct" className="text-sm font-semibold">
              Payday Split
            </label>
            <SplitInput value={state.savingsPct} onCommit={onSavingsPct} />
          </div>
          <input
            id="savings-pct"
            type="range"
            min={0}
            max={100}
            step={1}
            value={state.savingsPct}
            aria-valuetext={`${state.savingsPct}% to savings, ${investingPct}% to investing`}
            onChange={(event) => onSavingsPct(Number(event.target.value))}
            className="mt-2 w-full accent-brand-600"
          />
          <div className="mt-1 flex justify-between gap-3 text-xs">
            <span>
              <span className="font-semibold" style={{ color: "var(--chart-savings)" }}>
                Savings {state.savingsPct}%
              </span>{" "}
              <span className="tabular-nums text-ink-muted">{formatPeso(split.savings)}</span>
            </span>
            <span className="text-right">
              <span className="font-semibold" style={{ color: "var(--chart-cash)" }}>
                Investing {investingPct}%
              </span>{" "}
              <span className="tabular-nums text-ink-muted">{formatPeso(split.investing)}</span>
            </span>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">Savings Tier</legend>
          <div role="radiogroup" aria-label="Savings Tier" className="mt-2 grid gap-2 sm:grid-cols-2">
            {SAVINGS_TIER_IDS.map((id) => {
              const tier = SAVINGS_TIERS[id];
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
                    {tier.label}, {formatRate(tier.rateBps)}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-muted">{tier.description}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            Interest shown after the 20% final withholding tax. Rates are illustrative, within the{" "}
            <a
              href={SAVINGS_SOURCES.rates.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-brand-ink underline underline-offset-2"
            >
              BSP savings deposit range
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
            . See{" "}
            <a
              href={SAVINGS_SOURCES.tax.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-brand-ink underline underline-offset-2"
            >
              how the final tax works
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
            .
          </p>
        </fieldset>

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-line p-3">
          <span>
            <span className="block text-sm font-semibold">Auto-invest</span>
            <span className="block text-xs text-ink-muted">
              {state.autoInvest
                ? "Each payday, your fund split below is bought automatically from your investing share."
                : "Your whole investing share stays as cash for the Market."}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={state.autoInvest}
            onChange={(event) => onAutoInvest(event.target.checked)}
            className="mt-1 size-5 shrink-0 accent-brand-600"
          />
        </label>
      </div>
    </section>
  );
}
