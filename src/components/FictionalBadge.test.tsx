// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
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
  it("appears on every Market row", () => {
    render(
      <MemoryRouter initialEntries={["/market"]}>
        <Market />
      </MemoryRouter>,
    );
    const rows = screen.getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("/market/"));
    expect(rows).toHaveLength(TICKERS.length);
    for (const row of rows) expect(within(row).getByText(BADGE)).toBeTruthy();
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
