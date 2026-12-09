import { Cloud } from "lucide-react";
import { MSA_ID } from "../config.ts";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-semibold text-ink">Vestie: Your Investing Bestie</p>
          <p>Vestie is an educational simulator. It is not financial advice.</p>
          <p className="text-xs">© 2026 Vestie. All rights reserved.</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-900 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200">
            <Cloud className="size-4" aria-hidden="true" />
            Built on Microsoft Azure
          </span>
          <span className="text-xs">
            Microsoft Student Ambassador ID: <code className="font-mono">{MSA_ID}</code>
          </span>
        </div>
      </div>
    </footer>
  );
}
