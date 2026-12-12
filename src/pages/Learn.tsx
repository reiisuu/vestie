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
      <header className="relative flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Academy</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
            Short modules with lessons, tools, and quizzes. Progress stays on this device.
          </p>
        </div>
        <p className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold tabular-nums">
          {completed}/{MODULES.length} complete
        </p>
      </header>
      <div className="relative mt-8">
        <ModuleCatalog progress={progress} />
      </div>
    </div>
  );
}
