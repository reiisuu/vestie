import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, GraduationCap, LineChart, Wallet, type LucideIcon } from "lucide-react";
import { FEATURES, type Feature } from "../../data/landing.ts";
import { useReveal } from "../../hooks/useReveal.ts";
import SpotlightCard from "./SpotlightCard.tsx";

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

const STAGGER = ["stagger-1", "stagger-2", "stagger-3", "stagger-4"] as const;

export default function BentoGrid() {
  const { ref, revealed } = useReveal<HTMLUListElement>();

  return (
    <ul ref={ref} data-revealed={revealed} className="scroll-reveal grid gap-5 md:grid-cols-3 md:grid-rows-2">
      {FEATURES.map((feature, index) => {
        const Icon = ICONS[feature.id];
        return (
          <li key={feature.id} className={`stagger-child ${STAGGER[index]} ${LAYOUT[feature.id]}`}>
            <SpotlightCard className="card h-full overflow-hidden">
              <Link to={feature.to} className="group relative flex h-full flex-col p-6 sm:p-7">
                <span className="relative flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="relative mt-5 text-lg font-semibold tracking-tight sm:text-xl">{feature.title}</h3>
                <p className="relative mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{feature.body}</p>
                <span className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">
                  {feature.cta}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </SpotlightCard>
          </li>
        );
      })}
    </ul>
  );
}
