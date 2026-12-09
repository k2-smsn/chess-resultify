// LOAD ERROR BOUNDARY
// Catches a page that fails to render, so the reader sees a way out instead of a blank screen. The usual cause is a
// tab opened before a new deploy, which asks for a game page script that no longer exists. A reload fetches the new
// one.

import { Component, type ReactNode } from "react";

interface LoadErrorBoundaryProps {
  children: ReactNode;
}

interface LoadErrorBoundaryState {
  failed: boolean;
}

export class LoadErrorBoundary extends Component<LoadErrorBoundaryProps, LoadErrorBoundaryState> {
  state: LoadErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): LoadErrorBoundaryState {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="page">
        <p className="notice">
          This page could not load.{" "}
          <button type="button" className="chip" onClick={() => window.location.reload()}>
            Reload
          </button>
        </p>
      </main>
    );
  }
}
