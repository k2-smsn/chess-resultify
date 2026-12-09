// CONTENT
// Loads the JSON files the pipeline writes to `public/content`. The site makes no other requests. Each file is
// fetched once per visit and kept, so going back to a page shows it at once.

// A file that does not exist. The dev server answers a missing file with the app's own HTML page, so a response
// that is not JSON counts as missing too.
export class MissingContentError extends Error {}

const requests = new Map<string, Promise<unknown>>();

export function indexPath(): string {
  return "/content/index.json";
}

export function eventPath(id: string): string {
  return `/content/events/${encodeURIComponent(id)}.json`;
}

export function gamePath(id: string): string {
  return `/content/games/${encodeURIComponent(id)}.json`;
}

export function loadContent<T>(path: string): Promise<T> {
  return (requests.get(path) ?? rememberRequest(path)) as Promise<T>;
}

// A failed request is forgotten, so the next visit to the page tries again.
function rememberRequest(path: string): Promise<unknown> {
  const request = fetchJson(path);
  requests.set(path, request);
  request.catch(() => requests.delete(path));
  return request;
}

async function fetchJson(path: string): Promise<unknown> {
  const response = await fetch(path);
  if (!isJson(response)) throw new MissingContentError(path);
  return response.json();
}

function isJson(response: Response): boolean {
  return response.ok && (response.headers.get("content-type") ?? "").includes("json");
}
