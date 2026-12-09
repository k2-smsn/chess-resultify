// APP
// The site's routes, under one short header. The game page loads on demand, because it carries the chessboard
// library and the results board does not need it.

import { lazy, Suspense, useEffect } from "react";
import { Link, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { EventPage } from "./pages/EventPage.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { NotFound } from "./pages/NotFound.tsx";

const GamePage = lazy(() => import("./pages/GamePage.tsx").then((module) => ({ default: module.GamePage })));

export function App() {
  useScrollToTop();
  return (
    <>
      <SiteHeader />
      <Suspense fallback={<p className="notice">Loading…</p>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/game/:id" element={<GamePage />} />
          <Route path="/event/:id" element={<EventPage />} />
          <Route path="*" element={<main className="page"><NotFound /></main>} />
        </Routes>
      </Suspense>
    </>
  );
}

function SiteHeader() {
  return (
    <header className="site-header">
      <Link to="/" className="brand">
        Resultify
      </Link>
      <span className="tagline">Elite chess results, each readable in two minutes</span>
    </header>
  );
}

// A page opened from a link starts at the top. Going back keeps the browser's own scroll position, and only the
// path counts, so toggling the filter chip does not move the page.
function useScrollToTop(): void {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType === "PUSH") window.scrollTo(0, 0);
  }, [pathname, navigationType]);
}
