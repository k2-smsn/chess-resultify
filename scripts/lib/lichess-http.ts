// LICHESS REQUESTS
// One GET request to the Lichess API, with the optional token and the rate limit Lichess asks clients to respect.

// Lichess asks a client that gets a 429 to wait a full minute before its next request.
const RATE_LIMIT_WAIT_MS = 60_000;

export async function requestText(url: string, accept: string): Promise<string> {
  const response = await fetchRespectingRateLimit(url, requestHeaders(accept));
  if (!response.ok) {
    throw new Error(`Lichess answered ${response.status} for ${url}`);
  }
  return response.text();
}

// The optional `LICHESS_TOKEN` raises the rate limit. It needs no scopes.
function requestHeaders(accept: string): Record<string, string> {
  const token = process.env.LICHESS_TOKEN;
  return token ? { Accept: accept, Authorization: `Bearer ${token}` } : { Accept: accept };
}

// A 429 is retried once after the wait. A second 429 is returned to the caller as a failure.
async function fetchRespectingRateLimit(url: string, headers: Record<string, string>): Promise<Response> {
  const response = await fetch(url, { headers });
  if (response.status !== 429) return response;
  console.warn("Lichess rate limit reached, waiting one minute.");
  await wait(RATE_LIMIT_WAIT_MS);
  return fetch(url, { headers });
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
