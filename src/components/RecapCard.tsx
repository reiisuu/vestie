import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { formatLongDate } from "../lib/calendar.ts";
import { formatPeso, formatSignedPct, formatSignedPeso } from "../lib/format.ts";
import type { Recap } from "../lib/simulate.ts";

function recapText(recap: Recap): string {
  const best = recap.best ? ` Best performer: ${recap.best.name}.` : "";
  return (
    `My Vestie Recap on ${formatLongDate(recap.date)}: ` +
    `${recap.paydays} ${recap.paydays === 1 ? "payday" : "paydays"}, deposited ${formatPeso(recap.deposited)}, ` +
    `now worth ${formatPeso(recap.netWorth)} (${formatSignedPct(recap.gainPct)}).${best} ` +
    `Turn your bets into assets: ${window.location.origin}/simulate`
  );
}

export default function RecapCard({ recap }: { recap: Recap }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function share() {
    const text = recapText(recap);
    try {
      if (navigator.share) {
        await navigator.share({ title: "My Vestie Recap", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2500);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("failed");
    }
  }

  const rows = [
    { label: "Days Simulated", value: String(recap.days) },
    { label: "Paydays Collected", value: String(recap.paydays) },
    { label: "Total Deposited", value: formatPeso(recap.deposited) },
    { label: "Net Worth", value: formatPeso(recap.netWorth) },
    { label: "Gain", value: `${formatSignedPeso(recap.gain)} (${formatSignedPct(recap.gainPct)})` },
    { label: "Best Performer", value: recap.best ? recap.best.name : "None Yet" },
  ];

  return (
    <section aria-labelledby="recap-heading" className="card relative overflow-hidden p-5">
      <div className="glow -right-16 -top-16 size-48" aria-hidden="true" />
      <h2 id="recap-heading" className="relative text-lg font-semibold">
        Vestie Recap
      </h2>
      <dl className="relative mt-3 divide-y divide-line text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-2">
            <dt className="text-ink-muted">{row.label}</dt>
            <dd className="text-right font-semibold tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={share} disabled={recap.paydays === 0} className="btn-secondary relative mt-4 w-full">
        {status === "copied" ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
        {status === "copied" ? "Copied to Clipboard" : "Share Recap"}
      </button>
      <p className="relative mt-2 text-xs text-ink-muted" role="status">
        {status === "failed" ? "Sharing failed. Try again, or copy the numbers above." : "Your progress is saved on this device only."}
      </p>
    </section>
  );
}
