import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { ASSETS } from "../data/assets.ts";
import { formatPeso, formatSignedPct, formatSignedPeso } from "../lib/format.ts";
import type { Recap } from "../lib/simulate.ts";

interface Props {
  recap: Recap;
}

function recapText(recap: Recap): string {
  const best = recap.bestAsset ? ` Best performer: ${ASSETS[recap.bestAsset].name}.` : "";
  return (
    `My Vestie Recap after ${recap.months} ${recap.months === 1 ? "month" : "months"}: ` +
    `deposited ${formatPeso(recap.deposited)}, now worth ${formatPeso(recap.value)} ` +
    `(${formatSignedPct(recap.gainPct)}).${best} ` +
    `Turn your bets into assets: ${window.location.origin}/simulate`
  );
}

export default function RecapCard({ recap }: Props) {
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
    { label: "Months simulated", value: String(recap.months) },
    { label: "Total deposited", value: formatPeso(recap.deposited) },
    { label: "Portfolio value", value: formatPeso(recap.value) },
    { label: "Gain", value: `${formatSignedPeso(recap.gain)} (${formatSignedPct(recap.gainPct)})` },
    { label: "Best performer", value: recap.bestAsset ? ASSETS[recap.bestAsset].name : "None yet" },
  ];

  return (
    <section
      aria-labelledby="recap-heading"
      className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-5 shadow-sm"
    >
      <h2 id="recap-heading" className="text-lg font-semibold text-brand-800">
        Vestie Recap
      </h2>
      <dl className="mt-3 divide-y divide-brand-100 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-2">
            <dt className="text-slate-600">{row.label}</dt>
            <dd className="font-semibold tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={share}
        disabled={recap.months === 0}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand-600 px-4 py-2 font-semibold text-brand-700 transition-colors hover:bg-brand-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "copied" ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
        {status === "copied" ? "Copied to clipboard" : "Share recap"}
      </button>
      <p className="mt-2 text-xs text-slate-500" role="status">
        {status === "failed" ? "Couldn't share. Try again or copy the numbers above." : "Saved on this device only."}
      </p>
    </section>
  );
}
