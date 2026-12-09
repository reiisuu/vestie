import { useState } from "react";
import { parsePesoInput } from "../lib/format.ts";

interface Props {
  id: string;
  label: string;
  /** Centavos. */
  value: number;
  onCommit: (centavos: number) => void;
  describedBy?: string;
  className?: string;
}

/** A peso text field that only reports a value when the user finishes typing (blur or Enter). */
export default function PesoInput({ id, label, value, onCommit, describedBy, className = "" }: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    if (draft === null) return;
    const parsed = parsePesoInput(draft);
    if (parsed !== null) onCommit(parsed);
    setDraft(null);
  }

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-muted">
        ₱
      </span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        aria-describedby={describedBy}
        className="field pl-7 text-right"
        value={draft ?? (value / 100).toFixed(2)}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
          if (event.key === "Escape") setDraft(null);
        }}
      />
    </div>
  );
}
