import ModuleCatalog from "../components/academy/ModuleCatalog.tsx";
import { MODULES } from "../data/modules.ts";
import { useAcademyProgress } from "../hooks/useAcademyProgress.ts";
import { isModuleComplete } from "../lib/academy.ts";

export default function Learn() {
  const { progress } = useAcademyProgress();
  const completed = MODULES.filter((module) =>
    isModuleComplete(progress, module.id, module.lessons.map((lesson) => lesson.id)),
  ).length;

  return (
    <div className="relative mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="glow -left-40 -top-24 size-[28rem]" aria-hidden="true" />
      <div className="glow-accent -right-40 top-20 size-96" aria-hidden="true" />
      <header className="relative flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Academy</h1>
          <p className="mt-1 text-sm text-ink-muted">Lessons, tools, and quizzes</p>
        </div>
        <p className="text-sm font-semibold tabular-nums">
          {completed}/{MODULES.length} complete
        </p>
      </header>
      <div className="relative mt-6">
        <ModuleCatalog progress={progress} />
      </div>
    </div>
  );
}
