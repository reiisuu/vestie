import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, GraduationCap, LineChart, Wallet, type LucideIcon } from "lucide-react";
import { FEATURES, type Feature } from "../../data/landing.ts";

const ICONS: Record<Feature["id"], LucideIcon> = {
  sandbox: Wallet,
  market: LineChart,
  academy: GraduationCap,
  realistic: CalendarClock,
};

const LAYOUT: Record<Feature["id"], string> = {
  sandbox: "md:col-span-2",
  market: "md:row-span-2",
  academy: "",
  realistic: "",
};

export default function BentoGrid() {
  return (
    <ul className="grid gap-5 md:grid-cols-3 md:grid-rows-2">
      {FEATURES.map((feature) => {
        const Icon = ICONS[feature.id];
        return (
          <li key={feature.id} className={LAYOUT[feature.id]}>
            <Link
              to={feature.to}
              className="card group relative flex h-full flex-col overflow-hidden p-6 transition-colors hover:border-brand-500"
            >
              <div className="glow -right-24 -top-24 size-64 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              <span className="relative flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="relative mt-5 text-xl font-bold">{feature.title}</h3>
              <p className="relative mt-2 flex-1 text-sm text-ink-muted">{feature.body}</p>
              <span className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
                {feature.cta}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
