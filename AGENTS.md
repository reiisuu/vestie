# Vestie

Philippine-focused investing simulator and financial literacy web app.
Static React + TypeScript + Vite SPA, hosted on Azure Static Web Apps
(Free tier). Phase 1 is frontend only: no backend, no database, no LLM
calls. All state lives in the browser (`localStorage`).

## Repo settings

| Setting | Value |
|---|---|
| `<base branch>` | `main` |

## Layout

| Thing | Home |
|---|---|
| Routes | `src/App.tsx` (`/`, `/learn`, `/simulate`) |
| Landing statistics and their sources | `src/data/stats.ts` |
| Academy modules and resource links | `src/data/modules.ts` |
| Asset archetypes, presets, deposit amount | `src/data/assets.ts` |
| Macro news events | `src/data/events.ts` |
| Simulation logic (pure, integer centavos) | `src/lib/simulate.ts` |
| `localStorage` access | `src/lib/storage.ts` |
| Brand theme tokens | `@theme` block in `src/index.css` |
| SPA fallback and headers for Azure | `public/staticwebapp.config.json` |

## Deploy targets

estack has no Azure Static Web Apps platform file yet.

| Env | Platform | Target | Branch | URL | Health path |
|---|---|---|---|---|---|
| prod | azure-static-web-apps | `app_location: /`, `output_location: dist` | `main` | `<prod-url>` | `/` |

## Checks

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

## Reporting

End every change with one section per estack stage, in this order:
Restate, Start, Build, Prove, Ship, Deploy. Under each, list what was
done in that stage. If a stage did not happen, write "Skipped" and the
reason (for example, "Not shipping yet"). Never drop a stage.
