import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { HERO } from "../../data/landing.ts";
import AmbientMotif from "./AmbientMotif.tsx";
import CashflowBeam from "./CashflowBeam.tsx";
import MarketPills from "./MarketPills.tsx";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pb-4 pt-6 sm:pb-6 sm:pt-8">
      <div className="hero-spotlight pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="hero-grid pointer-events-none absolute inset-0 z-0 opacity-80" aria-hidden="true" />
      <AmbientMotif variant="hero" />
      <div className="glow left-1/2 top-[-12rem] z-0 size-[44rem] -translate-x-1/2" aria-hidden="true" />
      <div className="glow-accent -left-40 top-40 z-0 size-[28rem]" aria-hidden="true" />
      <div className="glow-accent -right-40 top-10 z-0 size-[24rem]" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-[min(88svh,52rem)] max-w-6xl flex-col items-center justify-center px-4 py-12 text-center sm:py-16">
        <p className="label-pill reveal-up reveal-delay-1">
          <Sparkles className="size-3.5" aria-hidden="true" />
          {HERO.label}
        </p>
        <h1 className="reveal-up reveal-delay-2 mt-6 text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
          <span className="block">{HERO.headline[0]}</span>
          <span className="block bg-gradient-to-r from-brand-600 via-brand-500 to-accent-500 bg-clip-text text-transparent dark:from-brand-300 dark:via-brand-400 dark:to-accent-300">
            {HERO.headline[1]}
          </span>
        </h1>
        <p className="reveal-up reveal-delay-3 mt-6 max-w-2xl text-lg text-ink-muted sm:text-xl">{HERO.body}</p>
        <div className="reveal-up reveal-delay-4 mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            to="/simulate"
            className="btn-primary cta-press px-8 py-3.5 text-sm font-semibold shadow-lg shadow-brand-900/20 sm:text-base"
          >
            {HERO.primary}
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
          <Link
            to="/learn"
            className="btn-secondary cta-press border-2 border-line bg-surface px-8 py-3.5 text-sm font-semibold shadow-md hover:border-brand-500 hover:bg-brand-soft sm:text-base"
          >
            <BookOpen className="size-5" aria-hidden="true" />
            {HERO.secondary}
          </Link>
        </div>
        <MarketPills />
        <CashflowBeam />
      </div>
      <div className="section-fade pointer-events-none absolute inset-x-0 bottom-0 h-16" aria-hidden="true" />
    </section>
  );
}
