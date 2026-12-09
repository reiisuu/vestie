import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PRESETS } from "../data/assets.ts";
import type { Module } from "../data/modules.ts";

interface Props {
  module: Module;
  index: number;
}

export default function ModuleCard({ module, index }: Props) {
  const headingId = `module-${module.id}`;

  return (
    <article aria-labelledby={headingId} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-brand-700">Module {index + 1}</p>
      <h2 id={headingId} className="mt-1 text-xl font-bold">
        {module.title}
      </h2>
      <p className="mt-2 text-slate-600">{module.summary}</p>

      <ul className="mt-4 space-y-2 text-sm text-slate-700">
        {module.keyPoints.map((point) => (
          <li key={point} className="flex gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Official resources</h3>
      <ul className="mt-2 space-y-1 text-sm">
        {module.resources.map((resource) => (
          <li key={resource.url + resource.label}>
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-brand-700 underline decoration-brand-200 underline-offset-2 hover:text-brand-800"
            >
              {resource.label}
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      <Link
        to={`/simulate?preset=${module.presetId}`}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800"
      >
        Try it in the Sandbox ({PRESETS[module.presetId].label})
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </article>
  );
}
