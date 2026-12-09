import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme } from "../hooks/useTheme.ts";
import type { ThemePreference } from "../lib/storage.ts";

const OPTIONS: readonly { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: "system", label: "System Theme", icon: Monitor },
  { value: "light", label: "Light Theme", icon: Sun },
  { value: "dark", label: "Dark Theme", icon: Moon },
];

export default function ThemeToggle() {
  const { preference, choose } = useTheme();

  return (
    <div role="group" aria-label="Theme" className="inline-flex rounded-full border border-line bg-surface-2 p-0.5">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={preference === value}
          aria-label={label}
          title={label}
          onClick={() => choose(value)}
          className={`rounded-full p-1.5 transition-colors ${
            preference === value ? "bg-surface text-brand-ink shadow-sm" : "text-ink-muted hover:text-ink"
          }`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
