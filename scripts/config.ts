// PIPELINE SETTINGS
// Every tunable of the content pipeline lives here, so a change is a one-line edit.

import type { Tier } from "../shared/types.ts";
import type { MomentKind } from "./lib/types.ts";

// LICHESS
export const LICHESS_API = "https://lichess.org/api";
// How many official broadcasts to list, the most Lichess returns in one request. It easily covers the days since
// the previous run.
export const BROADCAST_LIST_SIZE = 100;

// RUNS
// Each run looks at every game of the rounds that finished since the previous run, ranks them and summarises the
// best `GAMES_PER_RUN`. The very first run looks back `FIRST_RUN_LOOKBACK_HOURS` instead.
export const GAMES_PER_RUN = 10;
export const FIRST_RUN_LOOKBACK_HOURS = 24;
// The site keeps the games of the last `DAILY_BATCHES` scheduled runs and, apart from them, the last
// `MANUAL_BATCHES` manual runs. A batch that falls out has its files deleted.
export const DAILY_BATCHES = 7;
export const MANUAL_BATCHES = 3;

// RANKING
// Games are ranked before any analysis, by how much readers are likely to care: first the event, through the tier
// Lichess gives official broadcasts, then the stage, then the strength of the players. Lichess shows no viewer
// counts, so these stand in for popularity.
export const EVENT_TIER_POINTS: Record<number, number> = { 3: 10, 4: 20, 5: 30 };
// A stage label scores the points of its strongest word, so "Final, G2" scores as a final.
export const STAGE_POINTS: Record<string, number> = {
  Final: 8,
  Semifinal: 5,
  Tiebreaks: 5,
  Playoff: 5,
  Armageddon: 5,
  Quarterfinal: 3,
};
// Player strength scores a point for every `RATING_STEP` that the average rating of the pair sits above
// `RATING_FLOOR`, and a bonus when both players are rated at least `ELITE_RATING`. A missing rating counts as the
// floor.
export const RATING_FLOOR = 2500;
export const RATING_STEP = 20;
export const ELITE_RATING = 2700;
export const ELITE_PAIR_POINTS = 5;
// Youth events are left out. Lichess gives no age field, so the event name decides: an age section such as U16,
// "Under 16" or U-16, or a word such as Junior, Youth, Cadet, Kids, School or Scholastic. A rating section such as
// U2000 has four digits, so it does not match.
export const YOUTH_EVENT_PATTERN = /\b(?:u-?|under\s*)\d{1,2}\b|\b(?:junior|juniors|youth|cadet|cadets|kids|school|schools|scholastic)\b/i;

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
// Before the text is written, reading time is estimated from the number of sections, with a fixed share for the
// verdict. Once it is written, the time comes from its word count, plus a short look at each board.
export const SECONDS_PER_SECTION = 15;
export const VERDICT_SECONDS = 10;
export const WORDS_PER_MINUTE = 200;
export const SECONDS_PER_BOARD = 5;

// GEMINI
// The current Flash model on the free tier. Changing models is a one-line swap.
export const GEMINI_MODEL = "gemini-3.8-flash";
// The free tier allows only a few requests a minute, so requests are spaced at least this far apart.
export const GEMINI_MIN_INTERVAL_MS = 13_000;
// A rate-limited or overloaded request waits this long and is tried again, at most `GEMINI_MAX_RETRIES` times.
// When it still fails, the quota is treated as used up, and the run stops picking games.
export const GEMINI_RETRY_WAIT_MS = 60_000;
export const GEMINI_MAX_RETRIES = 3;
// The verdict names at most this many keywords, which the site colours by tier.
export const MAX_KEYWORDS = 3;
// Each section body explains its move in this many sentences, so a reader learns why the move mattered and not
// only what it was.
export const MIN_SECTION_SENTENCES = 2;
export const MAX_SECTION_SENTENCES = 4;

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
export const CONTENT_DIR = "public/content";
export const EVALS_DIR = "data/evals";
// Which games each stored batch holds, and when the last run started. The site never reads it.
export const BATCHES_FILE = "data/batches.json";
