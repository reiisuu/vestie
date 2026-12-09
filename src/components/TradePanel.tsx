import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { Ticker } from "../data/stocks.ts";
import { formatCount, formatPeso } from "../lib/format.ts";
import { priceOn } from "../lib/prices.ts";
import { tradeError, type SimState, type TradeSide } from "../lib/simulate.ts";

interface Props {
  state: SimState;
  ticker: Ticker;
  initialSide?: TradeSide;
  onBuy: (shares: number) => void;
  onSell: (shares: number) => void;
}

export default function TradePanel({ state, ticker, initialSide = "buy", onBuy, onSell }: Props) {
  const [side, setSide] = useState<TradeSide>(initialSide);
  const [text, setText] = useState("1");
  const [message, setMessage] = useState("");

  const price = priceOn(ticker, state.day);
  const shares = text.trim() === "" ? Number.NaN : Number(text);
  const error = tradeError(state, ticker, shares, side);
  const total = Number.isFinite(shares) ? shares * price : 0;
  const owned = state.stockShares[ticker];

  function submit() {
    if (error !== null) return;
    if (side === "buy") onBuy(shares);
    else onSell(shares);
    setMessage(
      `${side === "buy" ? "Bought" : "Sold"} ${formatCount(shares)} ${shares === 1 ? "share" : "shares"} of ${ticker} at ${formatPeso(price)}.`,
    );
  }

  return (
    <section aria-labelledby="trade-heading" className="card p-5">
      <h2 id="trade-heading" className="sr-only">
        Trade {ticker}
      </h2>
      <div role="group" aria-label="Order Side" className="grid grid-cols-2 rounded-full border border-line bg-surface-2 p-1">
        {(["buy", "sell"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={side === option}
            onClick={() => {
              setSide(option);
              setMessage("");
            }}
            className={`rounded-full py-1.5 text-sm font-semibold capitalize transition-colors ${
              side === option ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <label htmlFor="trade-shares" className="text-sm font-medium">
          Number of Shares
        </label>
        <input
          id="trade-shares"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setMessage("");
          }}
          aria-describedby="trade-help"
          className="field mt-1"
        />
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">Price per Share</dt>
          <dd className="tabular-nums">{formatPeso(price)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">{side === "buy" ? "Estimated Cost" : "Estimated Proceeds"}</dt>
          <dd className="font-semibold tabular-nums">{formatPeso(error === null ? total : 0)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">Cash Available</dt>
          <dd className="tabular-nums">{formatPeso(state.cash)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">Shares Owned</dt>
          <dd className="tabular-nums">{formatCount(owned)}</dd>
        </div>
      </dl>

      <button type="button" onClick={submit} disabled={error !== null} className="btn-primary mt-4 w-full">
        {side === "buy" ? `Buy ${ticker}` : `Sell ${ticker}`}
      </button>
      <p id="trade-help" className="mt-2 min-h-5 text-xs text-ink-muted" role="status">
        {message || error || "\u00a0"}
      </p>
      <p className="mt-3 rounded-2xl bg-surface-2 p-3 text-xs text-ink-muted">
        Minimum trade: 1 share (aligned with{" "}
        <a
          href="https://www.pse.com.ph/pse-new-trading-engine/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-0.5 font-medium text-brand-ink underline underline-offset-2"
        >
          PSE&apos;s one-share lot modernization
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
        ).
      </p>
    </section>
  );
}
