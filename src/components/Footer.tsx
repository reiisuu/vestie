import { Cloud } from "lucide-react";
import { MSA_ID } from "../config.ts";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-semibold text-slate-800">Vestie: your investing bestie.</p>
          <p>Educational simulator. Not financial advice.</p>
          <p className="text-xs text-slate-500">© 2026 Vestie. All rights reserved.</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
            <Cloud className="size-4" aria-hidden="true" />
            Built on Microsoft Azure
          </span>
          <span className="text-xs text-slate-500">
            Microsoft Student Ambassador ID: <code className="font-mono">{MSA_ID}</code>
          </span>
        </div>
      </div>
    </footer>
  );
}
