import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, ListChecks } from "lucide-react";
import { MODULES } from "../../data/modules.ts";
import { isModuleComplete, lessonsDone, type AcademyProgress } from "../../lib/academy.ts";
import ModuleIcon from "./ModuleIcon.tsx";

export default function ModuleCatalog({ progress }: { progress: AcademyProgress }) {
  return (
    <ol className="grid gap-5 md:grid-cols-3">
      {MODULES.map((module) => {
        const done = lessonsDone(progress, module.id);
        const total = module.lessons.length;
        const complete = isModuleComplete(progress, module.id, module.lessons.map((lesson) => lesson.id));
        const started = done > 0 || progress.modules[module.id]?.bestScore != null;
        const pct = complete ? 100 : Math.round((done / (total + 1)) * 100);
        const status = complete ? "Completed" : started ? "In Progress" : "Not Started";

        return (
          <li key={module.id} className="card relative flex flex-col overflow-hidden p-6">
            <div className="glow -right-20 -top-20 size-56" aria-hidden="true" />
            <div className="relative flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
                <ModuleIcon name={module.icon} className="size-6" />
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  complete ? "bg-brand-soft text-brand-ink" : "bg-surface-2 text-ink-muted"
                }`}
              >
                {complete && <CheckCircle2 className="size-3.5" aria-hidden="true" />}
                {status}
              </span>
            </div>
            <p className="relative mt-5 text-xs font-semibold tracking-wide text-ink-muted">Module {module.number}</p>
            <h2 className="relative mt-1 text-xl font-bold leading-snug">{module.title}</h2>
            <p className="relative mt-2 flex-1 text-sm text-ink-muted">{module.subtitle}</p>

            <ul className="relative mt-4 flex flex-wrap gap-2 text-xs text-ink-muted">
              <li className="label-pill text-ink-muted">{module.level}</li>
              <li className="label-pill text-ink-muted">
                <Clock className="size-3" aria-hidden="true" />
                {module.minutes} Minutes
              </li>
              <li className="label-pill text-ink-muted">
                <ListChecks className="size-3" aria-hidden="true" />
                {total} Lessons and a Quiz
              </li>
            </ul>

            <div className="relative mt-5">
              <div className="flex justify-between text-xs text-ink-muted">
                <span>Progress</span>
                <span className="tabular-nums">{pct}%</span>
              </div>
              <div
                className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2"
                role="progressbar"
                aria-label={`${module.title} progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
              >
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <Link to={`/learn/${module.id}`} className="btn-primary relative mt-5">
              {complete ? "Review Module" : started ? "Continue Module" : "Start Module"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
