// CONTENT VIEW
// Shows the content of a page once its file has loaded. Until it has, it shows that the file is loading, missing or
// could not load.

import type { ReactNode } from "react";
import type { ContentState } from "../lib/use-content.ts";
import { NotFound } from "../pages/NotFound.tsx";

interface ContentViewProps<T> {
  state: ContentState<T>;
  children: (data: T) => ReactNode;
  // Shown in place of the not found page when the file is missing.
  missing?: ReactNode;
}

export function ContentView<T>({ state, children, missing = <NotFound /> }: ContentViewProps<T>) {
  if (state.status === "ready") return children(state.data);
  if (state.status === "missing") return missing;
  if (state.status === "failed") return <p className="notice">Could not load this page. Check your connection and reload.</p>;
  return <p className="notice" aria-live="polite">Loading…</p>;
}
