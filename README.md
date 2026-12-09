# Vestie

**Your investing bestie.** Turn your bets into assets.

Vestie is a Philippine-focused investing simulator and financial literacy
web app. Phase 1 is a static MVP that runs entirely in the browser.

- `/` Landing: why investing beats betting, with PAGCOR, PSE, and BSP figures.
- `/learn` Vestie Academy: three beginner modules linking to BSP, Pag-IBIG, and PSE Academy.
- `/simulate` Payday Sandbox: split a ₱1,000 virtual payday across three
  illustrative asset archetypes, advance month by month, react to news,
  and share a Vestie Recap.

Vestie is an educational simulator. It is not financial advice, and its
returns are illustrative, not historical.

## Develop

Requires Node 20 or later.

```bash
npm install
npm run dev        # http://localhost:5173
npm test
npm run build      # outputs dist/
npm run swa        # serve dist/ with the Azure Static Web Apps emulator on :4280
```

## Deploy

Azure Static Web Apps, with app location `/` and output location `dist`.
`public/staticwebapp.config.json` rewrites SPA routes to `/index.html`.

## License

Proprietary. See [LICENSE](LICENSE).
