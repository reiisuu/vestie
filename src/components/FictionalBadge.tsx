import { FlaskConical } from "lucide-react";

export default function FictionalBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-accent-500/50 bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-ink">
      <FlaskConical className="size-3" aria-hidden="true" />
      Fictional company for education
    </span>
  );
}
