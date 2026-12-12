# Enbi

**Turn your bets into assets.**

Enbi is a Philippine-focused investing simulator and financial literacy
web app. Phase 1 is a static MVP that runs entirely in the browser.

- `/` Landing: why investing beats betting, with PAGCOR, PSE, and BSP figures.
- `/learn` Enbi Academy: three beginner modules linking to BSP, Pag-IBIG, and PSE Academy.
  Each module opens at `/learn/:moduleId`.
- `/simulate` Payday Sandbox: collect a virtual payday and split it between
  two wallets.
  - **Savings** earns monthly interest after the 20% final withholding tax.
    Pick a Traditional Bank (0.25% a year) or a High-Yield Savings Account
    (4.0% a year) and see how much more the HYSA earns on the same savings.
  - **Investing Cash** is your Buying Power. Auto-invest can buy funds with
    part of it on every payday, and the rest waits for the Market.
  - Move money between the wallets at any time, track net worth over time,
    and share an Enbi Recap.
- `/market` Practice Market: fictional PSE-style stocks and REITs plus three
  funds. Buy whole shares of stocks and REITs, or any peso amount of a fund,
  with the same investing cash. Each instrument has its own page at
  `/market/:ticker`.

Enbi is an educational simulator. It is not financial advice. Its returns
and companies are illustrative, not historical or real.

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
