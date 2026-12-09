// PIPELINE SETTINGS
// Every tunable of the content pipeline lives here, so a change is a one-line edit.

import type { Tier } from "../shared/types.ts";

// LICHESS
// Only the top boards of each round are summarised, because they carry the games readers care about.
export const TOP_BOARDS = 3;
// How far back the daily run looks for finished rounds.
export const LOOKBACK_DAYS = 7;
export const LICHESS_API = "https://lichess.org/api";
// How many official broadcasts to list, the most Lichess returns in one request. It easily covers the lookback window.
export const BROADCAST_LIST_SIZE = 100;

// ENGINE
export const ENGINE_DEPTH = 18;
// Search threads and hash table size in megabytes. One thread reaches a fixed depth fastest, because extra threads
// mostly widen the search instead of finishing it sooner, and it gives the same evaluations on every run.
export const ENGINE_THREADS = 1;
export const ENGINE_HASH_MB = 256;
// A position that takes longer than this ends the engine process, and the game it belonged to is skipped.
export const ENGINE_TIMEOUT_MS = 120_000;

// GEMINI
// The current Flash model on the free tier. Changing models is a one-line swap.
export const GEMINI_MODEL = "gemini-2.5-flash";

// SECTIONS
export const MAX_SECTIONS = 10;
export const MAX_MOMENTS = 8;

// TIERS
// A game's score is the sum of its moment points. The thresholds are educated guesses until they are tuned
// against a hand-labelled set of games. A score at or above a threshold reaches that tier.
export const TIER_THRESHOLDS: Record<Exclude<Tier, "grey">, number> = {
  blue: 2,
  green: 5,
  gold: 9,
};

// CONTENT
// The Home board keeps this many days of results.
export const INDEX_DAYS = 30;
export const CONTENT_DIR = "public/content";
export const EVALS_DIR = "data/evals";
