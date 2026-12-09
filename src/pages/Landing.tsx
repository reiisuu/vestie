import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Dices, PiggyBank } from "lucide-react";
import StatCard from "../components/StatCard.tsx";
import { STATS } from "../data/stats.ts";

const betting = STATS.filter((stat) => stat.side === "betting");
const investing = STATS.filter((stat) => stat.side === "investing");
const literacy = STATS.filter((stat) => stat.side === "literacy");

export default function Landing() {
  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="inline-flex rounded-full bg-accent-100 px-3 py-1 text-sm font-semibold text-accent-700">
            Your investing bestie.
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
            Turn your bets into <span className="text-brand-600">assets.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Vestie is a free Philippine investing simulator. Practice with a virtual ₱1,000 every payday, learn the
            basics in minutes, and see why time in the market beats luck at the table. No sign-up needed.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/simulate"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-700 px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-800"
            >
              Try the Payday Sandbox
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link
              to="/learn"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-800 hover:border-brand-400 hover:text-brand-700"
            >
              <BookOpen className="size-5" aria-hidden="true" />
              Start learning
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="stats-heading" className="mx-auto max-w-6xl px-4 py-16">
        <h2 id="stats-heading" className="text-2xl font-bold sm:text-3xl">
          Gambling vs. investing in the Philippines
        </h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Online betting is booming. Investing is growing too, but far fewer accounts are actually used.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-2 font-semibold text-rose-700">
              <Dices className="size-5" aria-hidden="true" />
              Betting
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {betting.map((stat) => (
                <StatCard key={stat.id} stat={stat} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="flex items-center gap-2 font-semibold text-brand-700">
              <PiggyBank className="size-5" aria-hidden="true" />
              Investing
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {investing.map((stat) => (
                <StatCard key={stat.id} stat={stat} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4">
          {literacy.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>
      </section>
    </>
  );
}
