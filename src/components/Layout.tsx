import { Suspense, useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, Sprout, X } from "lucide-react";
import Footer from "./Footer.tsx";
import ThemeToggle from "./ThemeToggle.tsx";

const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/learn", label: "Academy", end: false },
  { to: "/simulate", label: "Sandbox", end: false },
  { to: "/market", label: "Market", end: false },
] as const;

function navClass({ isActive }: { isActive: boolean }) {
  return `block rounded-full px-3 py-1.5 transition-colors ${
    isActive ? "bg-brand-soft text-brand-ink" : "text-ink-muted hover:bg-surface-2 hover:text-ink"
  }`;
}

export default function Layout() {
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);

  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const timer = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 50);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  const links = NAV.map((item) => (
    <li key={item.to}>
      <NavLink to={item.to} end={item.end} className={navClass}>
        {item.label}
      </NavLink>
    </li>
  ));

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to Content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 font-bold text-brand-ink">
            <Sprout className="size-6" aria-hidden="true" />
            <span className="text-lg">Vestie</span>
          </NavLink>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 text-sm font-medium">{links}</ul>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="btn-ghost md:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close Menu" : "Open Menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-menu" aria-label="Mobile" className="border-t border-line px-4 py-3 md:hidden">
            <ul className="grid gap-1 text-base font-medium">{links}</ul>
          </nav>
        )}
      </header>
      <main id="main" className="flex-1 overflow-x-clip">
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] items-center justify-center text-ink-muted" role="status">
              Loading…
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
