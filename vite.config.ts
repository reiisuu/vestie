/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const CALENDAR_TESTS = "src/lib/calendar.test.ts";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: false,
  },
  test: {
    environment: "node",
    projects: [
      {
        extends: true,
        test: { name: "unit", include: ["src/**/*.test.{ts,tsx}"], exclude: [CALENDAR_TESTS] },
      },
      {
        extends: true,
        test: { name: "calendar-manila", include: [CALENDAR_TESTS], env: { TZ: "Asia/Manila" } },
      },
      {
        extends: true,
        test: { name: "calendar-los-angeles", include: [CALENDAR_TESTS], env: { TZ: "America/Los_Angeles" } },
      },
    ],
  },
});
