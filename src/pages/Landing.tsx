import { lazy, Suspense } from "react";
import BentoGrid from "../components/landing/BentoGrid.tsx";
import Hero from "../components/landing/Hero.tsx";
import VersusStats from "../components/landing/VersusStats.tsx";

const BetVsInvest = lazy(() => import("../components/landing/BetVsInvest.tsx"));

function SectionHeader({ id, label, title, body }: { id: string; label: string; title: string; body: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="label-pill text-xs sm:text-sm">{label}</p>
      <h2 id={id} className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base text-ink-muted sm:text-lg">{body}</p>
    </div>
  );
}

export default function Landing() {
  return (
    <>
      <Hero />

      <section aria-labelledby="gap-heading" className="relative mx-auto max-w-6xl px-4 py-20">
        <SectionHeader
          id="gap-heading"
          label="The Peso Gap"
          title="Same Habit, Opposite Results"
          body="Move the sliders to see what a weekly bet costs you over time, and what the same amount could grow into if you invested it instead."
        />
        <div className="mt-10">
          <Suspense
            fallback={
              <div className="card flex h-96 items-center justify-center text-sm text-ink-muted" role="status">
                Loading the calculator…
              </div>
            }
          >
            <BetVsInvest />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="stats-heading" className="relative mx-auto max-w-6xl px-4 py-20">
        <div className="glow-accent -left-40 top-20 size-96" aria-hidden="true" />
        <SectionHeader
          id="stats-heading"
          label="Betting vs. Investing in the Philippines"
          title="The Numbers Behind Enbi"
          body="Online betting is booming while most investment accounts sit unused. Every figure below links to its official source."
        />
        <div className="relative mt-10">
          <VersusStats />
        </div>
      </section>

      <section aria-labelledby="features-heading" className="relative mx-auto max-w-6xl px-4 py-20">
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
    </>
  );
}
