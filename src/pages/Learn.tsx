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
    <div className="relative mx-auto max-w-6xl px-4 py-12">
      <div className="glow -left-40 -top-24 size-[28rem]" aria-hidden="true" />
      <div className="glow-accent -right-40 top-20 size-96" aria-hidden="true" />
      <header className="relative max-w-3xl">
        <p className="label-pill">Vestie Academy</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">Learn Before You Invest</h1>
        <p className="mt-4 text-lg text-ink-muted">
          Three short modules take you from betting math to a diversified plan. Each module has bite-size lessons, one
          hands-on tool, and a three-question quiz. Finish a module to unlock a matching practice run.
        </p>
        <p className="mt-4 text-sm font-medium">
          {completed} of {MODULES.length} modules completed
        </p>
      </header>
      <div className="relative mt-10">
        <ModuleCatalog progress={progress} />
      </div>
    </div>
  );
}
