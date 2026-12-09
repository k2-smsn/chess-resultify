// CONTENT PIPELINE
// Finds the rounds of official Lichess broadcasts that finished since the previous run, ranks every game in them,
// and summarises the best ones: Stockfish analyses each game, code finds its facts and Gemini writes its text.
// Then it stores the run as one batch, expires the oldest batch once the queue is full, and rebuilds the event
// files and the index.
// Run it with `npm run content`. Flags: `--no-ai` skips the Gemini writing and stores facts-only game files without
// touching the batches, `--manual` marks a run started by hand, and `--round <roundId>` processes only that round.

import type { Game } from "../shared/types.ts";
import { newRoundsSince, storedIds, type Batches } from "./lib/batches.ts";
import { Engine } from "./lib/engine.ts";
import { GeminiClient, type Generate } from "./lib/gemini.ts";
import { fetchRound, fetchRoundsFinishedSince } from "./lib/lichess.ts";
import { readOptions, type Options } from "./lib/options.ts";
import { pickGames, type PickedGames } from "./lib/pick-games.ts";
import { printRun } from "./lib/print-run.ts";
import { rankGames, type RoundGames } from "./lib/rank-games.ts";
import { loadRoundGames } from "./lib/round-games.ts";
import { readBatches, storeRun, writeGameFile } from "./lib/store.ts";
import type { Candidate, RoundRef } from "./lib/types.ts";

export async function buildContent(args: string[]): Promise<void> {
  const options = readOptions(args);
  const generate = openWriter(options);
  const ranAt = new Date();
  const batches = await readBatches();
  const rounds = await findRounds(options, batches, ranAt);
  const candidates = rankGames(await loadRounds(rounds), storedIds(batches));
  const picked = await pickWithEngine(candidates, generate);
  await saveRun(options, batches, ranAt, picked);
  printRun(picked.summaries, candidates.length);
}

// Null with `--no-ai`, so the run writes facts-only game files. Without a Gemini key the run stops here.
function openWriter(options: Options): Generate | null {
  return options.ai ? new GeminiClient(process.env.GEMINI_API_KEY).generate : null;
}

async function findRounds(options: Options, batches: Batches, ranAt: Date): Promise<RoundRef[]> {
  if (options.roundId) return [await fetchRound(options.roundId)];
  return fetchRoundsFinishedSince(newRoundsSince(batches, ranAt.getTime()));
}

// Rounds download one at a time, as Lichess asks of API clients.
async function loadRounds(rounds: RoundRef[]): Promise<RoundGames[]> {
  const loaded: RoundGames[] = [];
  for (const round of rounds) loaded.push({ round, games: await loadRoundGames(round) });
  return loaded;
}

async function pickWithEngine(candidates: Candidate[], generate: Generate | null): Promise<PickedGames> {
  const engine = new Engine();
  try {
    return await pickGames(candidates, engine, generate);
  } finally {
    engine.close();
  }
}

async function saveRun(options: Options, batches: Batches, ranAt: Date, picked: PickedGames): Promise<void> {
  const games = picked.summaries.map((summary) => summary.game);
  if (!options.ai) return storeFactsOnly(games);
  await storeRun(batches, { kind: options.kind, ranAt, games, movesWindow: movesWindow(options, picked) });
}

async function storeFactsOnly(games: Game[]): Promise<void> {
  for (const game of games) await writeGameFile(game);
}

// The window of new rounds moves on only after a run that looked at all of them and was not cut short by the
// Gemini quota, so a cut-short run leaves its remaining games to the next one.
function movesWindow(options: Options, picked: PickedGames): boolean {
  return options.roundId === null && !picked.quotaUsedUp;
}

// The process ends with a failure code only when the run as a whole fails, such as when Lichess is unreachable.
buildContent(process.argv.slice(2)).catch((error: unknown) => {
  console.error((error as Error).message);
  process.exitCode = 1;
});
