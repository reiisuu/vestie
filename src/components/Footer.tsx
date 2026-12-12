import { MessageSquarePlus } from "lucide-react";
import { FEEDBACK_URL, SITE_CREDIT } from "../data/landing.ts";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-sm text-ink-muted">
          <p className="font-semibold text-ink">Enbi</p>
          <p className="leading-relaxed">Enbi is an educational simulator. It is not financial advice.</p>
          <p className="text-xs">© 2026 Enbi. All rights reserved.</p>
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:items-end">
          <a
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Drop anonymous notes or bugs — no sign-in required"
            className="btn-primary px-5 py-2.5 text-sm font-semibold shadow-md"
          >
            <MessageSquarePlus className="size-4" aria-hidden="true" />
            Anonymous Feedback Pad
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <p className="text-sm font-medium text-ink">{SITE_CREDIT}</p>
        </div>
      </div>
    </footer>
  );
}
