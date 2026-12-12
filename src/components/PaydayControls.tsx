import { CalendarDays, FastForward, HandCoins, SkipForward, Zap } from "lucide-react";
import { formatLongDate, formatShortDate, formatWeekday, isPayday } from "../lib/calendar.ts";
import { formatPeso } from "../lib/format.ts";
import {
  canAdvance,
  canCollectPayday,
  currentDate,
  MAX_PAYDAY,
  MIN_PAYDAY,
  nextPaydayDate,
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
}

const MODE_INFO: Record<Mode, { label: string; hint: string }> = {
  realistic: { label: "Realistic", hint: "Paydays arrive on the 15th and the 30th." },
  quick: { label: "Quick", hint: "Each click moves one month ahead and deposits one payday." },
};
const MODES = (Object.keys(MODE_INFO) as Mode[]).map((value) => ({ value, ...MODE_INFO[value] }));
const PAYDAY_PRESETS = [50_000, 100_000, 250_000, 500_000] as const;

export default function PaydayControls({ state, onNextDay, onSkip, onCollect, onQuick, onMode, onPayday }: Props) {
  const today = currentDate(state);
  const collectable = canCollectPayday(state);
  const advanceable = canAdvance(state);
  const nextPayday = nextPaydayDate(state);
  const mode = MODE_INFO[state.mode];
  const isCustom = !(PAYDAY_PRESETS as readonly number[]).includes(state.paydayAmount);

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
        {state.mode === "realistic" && collectable
          ? "Collect today\u2019s payday before moving to the next day. It lands in your Bank Account."
          : "\u00a0"}
      </p>

      <div className="mt-5 border-t border-line pt-5">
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
            {mode.hint} Any amount from {formatPeso(MIN_PAYDAY)} to {formatPeso(MAX_PAYDAY)}. Each payday deposits fully
            into your Bank Account.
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
            aria-pressed={isCustom}
            onClick={() => document.getElementById("payday-amount")?.focus()}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              isCustom ? "border-primary bg-primary text-on-primary" : "border-line text-ink-muted hover:border-brand-500 hover:text-ink"
            }`}
          >
            Custom
          </button>
        </div>
      </div>
    </section>
  );
}
