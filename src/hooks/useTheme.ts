import { useCallback, useEffect, useState } from "react";
import { loadTheme, saveTheme, type ThemePreference } from "../lib/storage.ts";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function apply(preference: ThemePreference) {
  const isDark = preference === "dark" || (preference === "system" && window.matchMedia(DARK_QUERY).matches);
  document.documentElement.classList.toggle("dark", isDark);
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() => loadTheme());

  useEffect(() => {
    apply(preference);
    if (preference !== "system") return;
    const media = window.matchMedia(DARK_QUERY);
    const onChange = () => apply("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference]);

  const choose = useCallback((next: ThemePreference) => {
    saveTheme(next);
    setPreference(next);
  }, []);

  return { preference, choose };
}
