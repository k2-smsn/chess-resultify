// USE CONTENT
// Loads one content file for a page and tells the page whether it is still loading, ready, missing or failed.

import { useEffect, useState } from "react";
import { loadContent, loadedContent, MissingContentError } from "./content.ts";

export type ContentState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "missing" }
  | { status: "failed" };

// The answer is kept with the path it belongs to, so a page that moves to another path shows loading at once
// instead of the previous file. A file that has already arrived is ready on the first render.
interface Answer<T> {
  path: string;
  state: ContentState<T>;
}

const LOADING = { status: "loading" } as const;

export function useContent<T>(path: string): ContentState<T> {
  const [answer, setAnswer] = useState<Answer<T> | null>(null);
  useEffect(() => watchRequest(path, setAnswer), [path]);
  if (answer?.path === path) return answer.state;
  return readyState(loadedContent<T>(path)) ?? LOADING;
}

function readyState<T>(data: T | undefined): ContentState<T> | null {
  return data === undefined ? null : { status: "ready", data };
}

// Gives the effect's cleanup, so an answer that arrives after the page moved on is dropped.
function watchRequest<T>(path: string, setAnswer: (answer: Answer<T>) => void): () => void {
  let current = true;
  loadContent<T>(path).then(
    (data) => current && setAnswer({ path, state: { status: "ready", data } }),
    (error: unknown) => current && setAnswer({ path, state: failureState(error) }),
  );
  return () => {
    current = false;
  };
}

function failureState(error: unknown): ContentState<never> {
  return error instanceof MissingContentError ? { status: "missing" } : { status: "failed" };
}
