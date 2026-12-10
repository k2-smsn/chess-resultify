// APP
// The site's routes, under one short header. The game page loads on demand, because it carries the chessboard
// library and the results board does not need it.

import { lazy, Suspense, useEffect } from "react";
import { Link, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { LoadErrorBoundary } from "./components/LoadErrorBoundary.tsx";
import { Logo } from "./components/Logo.tsx";
import { EventPage } from "./pages/EventPage.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { NotFound } from "./pages/NotFound.tsx";

const GamePage = lazy(() => import("./pages/GamePage.tsx").then((module) => ({ default: module.GamePage })));

// The error boundary is keyed by path, so moving to another page clears a failure.
export function App() {
  const { pathname } = useLocation();
  useScrollToTop(pathname);
  return (
    <>
      <SiteHeader />
      <LoadErrorBoundary key={pathname}>
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/game/:id" element={<GamePage />} />
            <Route path="/event/:id" element={<EventPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </LoadErrorBoundary>
    </>
  );
}

function PageLoading() {
  return (
    <main className="page">
      <p className="notice">Loading…</p>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="page">
      <NotFound />
    </main>
  );
}

function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand" aria-label="Resultify home">
          <Logo />
          <span className="brand-name">
            Result<span className="brand-accent">ify</span>
          </span>
        </Link>
        <span className="tagline">Elite chess results, each readable in two minutes</span>
      </div>
    </header>
  );
}

// A page opened from a link starts at the top. Going back keeps the browser's own scroll position, and only the
// path counts, so toggling the filter chip does not move the page.
function useScrollToTop(pathname: string): void {
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType === "PUSH") window.scrollTo(0, 0);
  }, [pathname, navigationType]);
}
