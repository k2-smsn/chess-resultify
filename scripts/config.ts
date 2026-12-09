// PIPELINE SETTINGS
// Every tunable of the content pipeline lives here, so a change is a one-line edit.

import type { Tier } from "../shared/types.ts";
import type { MomentKind } from "./lib/types.ts";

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

// OPENING
// The Lichess masters database decides how long a game stays in theory.
export const EXPLORER_API = "https://explorer.lichess.ovh";
// Theory is looked up no deeper than this many plies.
export const OPENING_MAX_PLIES = 40;

// MOMENTS
// Changes are measured in winning chances, from -1 when Black wins to 1 when White wins, with the curve Lichess uses
// for its own move annotations. A move that costs the mover this much is a blunder. Lichess calls it a blunder too.
export const BLUNDER_DROP = 0.3;
// A side has the advantage once its chances pass this value, about one and three quarter pawns. A move that hands
// the advantage over, or loses it, is a turning point when it costs at least `TURNING_POINT_DROP`.
export const ADVANTAGE_CHANCES = 0.3;
export const TURNING_POINT_DROP = 0.1;
// A move is an only move when every other move would cost the mover at least this much. Only positions inside the
// range are checked, because in a lost or easily won position the single saving or winning move tells little.
export const ONLY_MOVE_GAP = 0.5;
export const ONLY_MOVE_RANGE: [number, number] = [-0.5, 0.7];
// A sacrifice gives up at least this many pawns of material and costs the mover less than `SACRIFICE_MAX_DROP`.
export const SACRIFICE_MIN_PAWNS = 2;
export const SACRIFICE_MAX_DROP = 0.1;
// A side is in time trouble once its clock falls below this share of the time it started with.
export const TIME_TROUBLE_SHARE = 0.1;

// SCORE
// Points each moment adds to a game's score, and the points a decisive result adds. Only the first
// `MAX_SCORED_PER_KIND` moments of each kind count, so a game full of one kind, such as many only moves in a long
// defence, does not outscore a game with a real fight.
export const MOMENT_POINTS: Record<MomentKind, number> = {
  blunder: 3,
  "turning-point": 2,
  "only-move": 1,
  sacrifice: 3,
  "time-trouble": 1,
};
export const MAX_SCORED_PER_KIND = 2;
export const DECISIVE_RESULT_POINTS = 1;
// Reading time is estimated from the number of sections, with a fixed share for the verdict.
export const SECONDS_PER_SECTION = 15;
export const VERDICT_SECONDS = 10;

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
