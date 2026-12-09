import ModuleCard from "../components/ModuleCard.tsx";
import { MODULES } from "../data/modules.ts";

export default function Learn() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <header>
        <p className="text-sm font-semibold text-brand-700">Vestie Academy</p>
        <h1 className="mt-1 text-3xl font-bold">Three beginner lessons, five minutes each</h1>
        <p className="mt-2 text-slate-600">
          Learn the idea, check the official source, then try it in the Payday Sandbox with a matching preset.
        </p>
      </header>
      <div className="mt-8 space-y-6">
        {MODULES.map((module, index) => (
          <ModuleCard key={module.id} module={module} index={index} />
        ))}
      </div>
    </div>
  );
}
