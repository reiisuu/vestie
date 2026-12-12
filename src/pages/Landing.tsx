import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import AmbientMotif from "../components/landing/AmbientMotif.tsx";
import BentoGrid from "../components/landing/BentoGrid.tsx";
import Hero from "../components/landing/Hero.tsx";
import ScrollProgress from "../components/landing/ScrollProgress.tsx";
import SectionReveal from "../components/landing/SectionReveal.tsx";
import VersusStats from "../components/landing/VersusStats.tsx";
import { FINAL_CTA } from "../data/landing.ts";

const BetVsInvest = lazy(() => import("../components/landing/BetVsInvest.tsx"));

function SectionHeader({ id, label, title, body }: { id: string; label: string; title: string; body: string }) {
  return (
    <SectionReveal className="mx-auto max-w-3xl text-center">
      <p className="label-pill stagger-child stagger-1 text-xs sm:text-sm">{label}</p>
      <h2 id={id} className="stagger-child stagger-2 mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
        {title}
      </h2>
      <p className="stagger-child stagger-3 mt-4 text-base text-ink-muted sm:text-lg">{body}</p>
    </SectionReveal>
  );
}

export default function Landing() {
  return (
    <>
      <ScrollProgress />
      <Hero />

      <section aria-labelledby="gap-heading" className="relative overflow-hidden pb-16 pt-10 sm:pb-20 sm:pt-12">
        <AmbientMotif variant="versus" />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <SectionHeader
            id="gap-heading"
            label="The Peso Gap"
            title="Same Habit, Opposite Results"
            body="Move the sliders to see what a weekly bet costs you over time, and what the same amount could grow into if you invested it instead."
          />
          <SectionReveal className="mt-10">
            <Suspense
              fallback={
                <div className="card flex h-96 items-center justify-center text-sm text-ink-muted" role="status">
                  Loading the calculator…
                </div>
              }
            >
              <BetVsInvest />
            </Suspense>
          </SectionReveal>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-6xl px-4" aria-hidden="true" />

      <section aria-labelledby="stats-heading" className="relative overflow-hidden py-16 sm:py-20">
        <AmbientMotif variant="versus" />
        <div className="glow-accent -left-40 top-20 z-0 size-96" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <SectionHeader
            id="stats-heading"
            label="Betting vs. Investing in the Philippines"
            title="The Numbers Behind Enbi"
            body="Online betting is booming while most investment accounts sit unused. Every figure below links to its official source."
          />
          <div className="relative mt-10">
            <VersusStats />
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-6xl px-4" aria-hidden="true" />

      <section aria-labelledby="features-heading" className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <SectionHeader
          id="features-heading"
          label="Everything in One Place"
          title="Practice, Learn, and Grow"
          body="Enbi runs in your browser and saves progress on your device only. There is no account and no real money involved."
        />
        <div className="mt-10">
          <BentoGrid />
        </div>
      </section>

      <section aria-labelledby="cta-heading" className="relative mx-auto max-w-6xl px-4 pb-20 pt-8 sm:pb-24">
        <SectionReveal>
          <div className="card relative overflow-hidden px-6 py-12 text-center sm:px-10 sm:py-14">
            <div className="hero-spotlight pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
            <p className="stagger-child stagger-1 label-pill relative mx-auto">{FINAL_CTA.label}</p>
            <h2 id="cta-heading" className="stagger-child stagger-2 relative mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {FINAL_CTA.title}
            </h2>
            <p className="stagger-child stagger-3 relative mx-auto mt-3 max-w-xl text-base text-ink-muted">{FINAL_CTA.body}</p>
            <div className="stagger-child stagger-4 relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/simulate"
                className="btn-primary cta-press px-8 py-3.5 text-sm font-semibold shadow-lg shadow-brand-900/20 sm:text-base"
              >
                {FINAL_CTA.primary}
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
              <Link
                to="/learn"
                className="btn-secondary cta-press border-2 border-line bg-surface px-8 py-3.5 text-sm font-semibold shadow-md hover:border-brand-500 hover:bg-brand-soft sm:text-base"
              >
                <BookOpen className="size-5" aria-hidden="true" />
                {FINAL_CTA.secondary}
              </Link>
            </div>
          </div>
        </SectionReveal>
      </section>
    </>
  );
}
