// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { FUND_IDS } from "../data/funds.ts";
import { TICKERS } from "../data/stocks.ts";
import Market from "../pages/Market.tsx";
import StockDetail from "../pages/StockDetail.tsx";

const BADGE = "Fictional company for education";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(cleanup);

describe("FictionalBadge", () => {
  it("appears on every company row in the Market, but not on fund rows", () => {
    render(
      <MemoryRouter initialEntries={["/market"]}>
        <Market />
      </MemoryRouter>,
    );
    const rows = screen.getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("/market/"));
    expect(rows).toHaveLength(TICKERS.length + FUND_IDS.length);
    const hrefs = rows.map((row) => row.getAttribute("href"));
    for (const id of FUND_IDS) expect(hrefs).toContain(`/market/${id}`);
    for (const row of rows) {
      const isFund = FUND_IDS.some((id) => row.getAttribute("href") === `/market/${id}`);
      if (isFund) expect(within(row).queryByText(BADGE)).toBeNull();
      else expect(within(row).getByText(BADGE)).toBeTruthy();
    }
  });

  it("opens a fund page from its lowercase route without the badge", () => {
    render(
      <MemoryRouter initialEntries={["/market/growth-index"]}>
        <Routes>
          <Route path="/market/:ticker" element={<StockDetail />} />
        </Routes>
      </MemoryRouter>,
    );
    const heading = screen.getByRole("heading", { level: 1, name: "Growth Index" });
    const header = heading.closest("header");
    if (header) expect(within(header).queryByText(BADGE)).toBeNull();
  });

  it("appears in the StockDetail header", () => {
    render(
      <MemoryRouter initialEntries={["/market/KAPE"]}>
        <Routes>
          <Route path="/market/:ticker" element={<StockDetail />} />
        </Routes>
      </MemoryRouter>,
    );
    const heading = screen.getByRole("heading", { level: 1, name: "Kape Republic Corporation" });
    const header = heading.closest("header");
    expect(header).not.toBeNull();
    if (header) expect(within(header).getByText(BADGE)).toBeTruthy();
  });
});
