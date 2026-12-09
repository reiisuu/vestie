export interface Range {
  label: string;
  /** `null` means all available days. */
  days: number | null;
}

interface Props {
  ranges: readonly Range[];
  value: Range;
  onChange: (range: Range) => void;
  label: string;
}

export default function RangeTabs({ ranges, value, onChange, label }: Props) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-line bg-surface-2 p-0.5">
      {ranges.map((range) => (
        <button
          key={range.label}
          type="button"
          role="radio"
          aria-checked={value.label === range.label}
          onClick={() => onChange(range)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
            value.label === range.label ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
