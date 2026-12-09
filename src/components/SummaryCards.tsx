import { formatPeso, formatSignedPct, formatSignedPeso } from "../lib/format.ts";
import { deposited, invested, netWorth, type SimState } from "../lib/simulate.ts";

export default function SummaryCards({ state }: { state: SimState }) {
  const worth = netWorth(state);
  const paid = deposited(state);
  const gain = worth - paid;
  const gainPct = paid === 0 ? 0 : (gain / paid) * 100;

  const items = [
    { label: "Net Worth", value: formatPeso(worth), tone: "" },
    { label: "Cash", value: formatPeso(state.cash), tone: "" },
    { label: "Invested", value: formatPeso(invested(state)), tone: "" },
    { label: "Total Deposited", value: formatPeso(paid), tone: "" },
    {
      label: "Gain",
      value: `${formatSignedPeso(gain)} (${formatSignedPct(gainPct)})`,
      tone: gain >= 0 ? "text-positive" : "text-negative",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {items.map((item, index) => (
        <div key={item.label} className={`card p-4 ${index === items.length - 1 ? "col-span-2 md:col-span-1" : ""}`}>
          <dt className="text-xs font-medium text-ink-muted">{item.label}</dt>
          <dd className={`mt-1 text-lg font-bold tabular-nums sm:text-xl ${item.tone}`}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
