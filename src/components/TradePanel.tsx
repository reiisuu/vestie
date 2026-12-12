import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { FUNDS } from "../data/funds.ts";
import { formatCount, formatPeso, formatUnits, parsePesoInput } from "../lib/format.ts";
import type { ResolvedInstrument } from "../lib/instruments.ts";
import { priceOn } from "../lib/prices.ts";
import {
  fundTradeError,
  fundValue,
  tradeError,
  unitsFor,
  type FundOrder,
  type SimState,
  type TradeSide,
} from "../lib/simulate.ts";

function CashHint({ error, bankBalance }: { error: string | null; bankBalance: number }) {
  if (error === null) return <>{"\u00a0"}</>;
  if (error.includes("Transfer from your Bank Account") && bankBalance > 0) {
    return (
      <>
        Not enough Buying Power.{" "}
        <Link to="/simulate" className="font-medium text-brand-ink underline underline-offset-2">
          Transfer Bank → Brokerage in the Live Sandbox
        </Link>{" "}
        first.
      </>
    );
  }
  return <>{error}</>;
}

interface Props {
  state: SimState;
  instrument: ResolvedInstrument;
  initialSide?: TradeSide;
  onStockOrder: (side: TradeSide, shares: number) => void;
  onFundOrder: (side: TradeSide, order: FundOrder) => void;
}

function SideToggle({ side, onChange }: { side: TradeSide; onChange: (side: TradeSide) => void }) {
  return (
    <div role="group" aria-label="Order Side" className="grid grid-cols-2 rounded-full border border-line bg-surface-2 p-1">
      {(["buy", "sell"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={side === option}
          onClick={() => onChange(option)}
          className={`rounded-full py-1.5 text-sm font-semibold capitalize transition-colors ${
            side === option ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={`tabular-nums ${strong ? "font-semibold" : ""}`}>{value}</dd>
    </div>
  );
}

export default function TradePanel({ state, instrument, initialSide = "buy", onStockOrder, onFundOrder }: Props) {
  const [side, setSide] = useState<TradeSide>(initialSide);
  const [text, setText] = useState(instrument.kind === "fund" ? "" : "1");
  const [message, setMessage] = useState("");

  const id = instrument.kind === "fund" ? instrument.id : instrument.ticker;
  const label = instrument.kind === "fund" ? FUNDS[instrument.id].name : instrument.ticker;
  const price = priceOn(id, state.day);

  function changeSide(next: TradeSide) {
    setSide(next);
    setMessage("");
  }

  function changeText(value: string) {
    setText(value);
    setMessage("");
  }

  let body: ReactNode;
  if (instrument.kind === "stock") {
    const ticker = instrument.ticker;
    const shares = text.trim() === "" ? Number.NaN : Number(text);
    const error = tradeError(state, ticker, shares, side);
    const total = Number.isFinite(shares) ? shares * price : 0;

    const submit = () => {
      if (error !== null) return;
      onStockOrder(side, shares);
      setMessage(
        `${side === "buy" ? "Bought" : "Sold"} ${formatCount(shares)} ${shares === 1 ? "share" : "shares"} of ${ticker} at ${formatPeso(price)}.`,
      );
    };

    body = (
      <>
        <div className="mt-4">
          <label htmlFor="trade-quantity" className="text-sm font-medium">
            Number of Shares
          </label>
          <input
            id="trade-quantity"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={text}
            onChange={(event) => changeText(event.target.value)}
            aria-describedby="trade-help"
            className="field mt-1"
          />
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Price per Share" value={formatPeso(price)} />
          <Row label={side === "buy" ? "Estimated Cost" : "Estimated Proceeds"} value={formatPeso(error === null ? total : 0)} strong />
          <Row label="Buying Power" value={formatPeso(state.investingCash)} />
          <Row label="Shares Owned" value={formatCount(state.stockShares[ticker])} />
        </dl>
        <button type="button" onClick={submit} disabled={error !== null} className="btn-primary mt-4 w-full">
          {side === "buy" ? `Buy ${ticker}` : `Sell ${ticker}`}
        </button>
        <p id="trade-help" className="mt-2 min-h-10 text-xs text-ink-muted" role="status">
          {message || <CashHint error={error} bankBalance={state.bankBalance} />}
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
      </>
    );
  } else {
    const fundId = instrument.id;
    const amount = parsePesoInput(text);
    const order: FundOrder | null = amount;
    const error = order === null ? "Enter a peso amount." : fundTradeError(state, fundId, order, side);
    const held = fundValue(state, fundId);
    const estimatedUnits = amount !== null && amount > 0 ? unitsFor(amount, price) : 0;

    const submit = (value: FundOrder) => {
      if (fundTradeError(state, fundId, value, side) !== null) return;
      onFundOrder(side, value);
      setMessage(
        value === "all"
          ? `Sold all of ${label} for about ${formatPeso(held)}.`
          : `${side === "buy" ? "Bought" : "Sold"} ${formatPeso(value)} of ${label}.`,
      );
      setText("");
    };

    body = (
      <>
        <div className="mt-4">
          <label htmlFor="trade-quantity" className="text-sm font-medium">
            Amount in Pesos
          </label>
          <div className="relative mt-1">
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-muted">
              ₱
            </span>
            <input
              id="trade-quantity"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={text}
              onChange={(event) => changeText(event.target.value)}
              aria-describedby="trade-help"
              className="field pl-7 text-right"
            />
          </div>
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Price per Unit" value={formatPeso(price)} />
          <Row label="Estimated Units" value={formatUnits(estimatedUnits)} strong />
          <Row label="Buying Power" value={formatPeso(state.investingCash)} />
          <Row label="You Hold" value={`${formatUnits(state.fundUnits[fundId])} units (${formatPeso(held)})`} />
        </dl>
        <button type="button" onClick={() => order !== null && submit(order)} disabled={error !== null} className="btn-primary mt-4 w-full">
          {side === "buy" ? `Buy ${label}` : `Sell ${label}`}
        </button>
        {side === "sell" && (
          <button
            type="button"
            onClick={() => submit("all")}
            disabled={state.fundUnits[fundId] === 0}
            className="btn-secondary mt-2 w-full py-2 text-sm"
          >
            Sell All
          </button>
        )}
        <p id="trade-help" className="mt-2 min-h-10 text-xs text-ink-muted" role="status">
          {message || (text.trim() === "" ? "\u00a0" : <CashHint error={error} bankBalance={state.bankBalance} />)}
        </p>
        <p className="mt-3 rounded-2xl bg-surface-2 p-3 text-xs text-ink-muted">
          Funds trade by peso amount at the day&apos;s unit price, like a UITF or mutual fund. Minimum order: ₱1.00.
        </p>
      </>
    );
  }

  return (
    <section aria-labelledby="trade-heading" className="card p-5">
      <h2 id="trade-heading" className="sr-only">
        Trade {label}
      </h2>
      <SideToggle side={side} onChange={changeSide} />
      {body}
    </section>
  );
}
