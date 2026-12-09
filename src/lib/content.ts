// CONTENT
// Loads the JSON files the pipeline writes to `public/content`. The site makes no other requests. Each file is
// fetched once per visit and kept, so going back to a page shows it at once.

// A file that does not exist. The dev server answers a missing file with the app's own HTML page, so a response
// that is not JSON counts as missing too. Any other failed answer, such as a server error, is a plain error.
export class MissingContentError extends Error {}

const requests = new Map<string, Promise<unknown>>();

// Files that have arrived, so a page shown again renders them at once. The browser can then put the scroll position
// back when the reader goes back to a long results board.
const loaded = new Map<string, unknown>();

export function indexPath(): string {
  return "/content/index.json";
}

export function eventPath(id: string): string {
  return `/content/events/${encodeURIComponent(id)}.json`;
}

export function gamePath(id: string): string {
  return `/content/games/${encodeURIComponent(id)}.json`;
}

// Undefined when the file has not arrived yet.
export function loadedContent<T>(path: string): T | undefined {
  return loaded.get(path) as T | undefined;
}

export function loadContent<T>(path: string): Promise<T> {
  return (requests.get(path) ?? rememberRequest(path)) as Promise<T>;
}

// A failed request is forgotten, so the next visit to the page tries again.
function rememberRequest(path: string): Promise<unknown> {
  const request = fetchJson(path);
  requests.set(path, request);
  request.then(
    (data) => loaded.set(path, data),
    () => requests.delete(path),
  );
  return request;
}

async function fetchJson(path: string): Promise<unknown> {
  const response = await fetch(path);
  if (isMissing(response)) throw new MissingContentError(path);
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

function isMissing(response: Response): boolean {
  return response.status === 404 || (response.ok && !(response.headers.get("content-type") ?? "").includes("json"));
}
