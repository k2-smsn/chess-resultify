// CONTENT PIPELINE
// Finds recently finished rounds of official Lichess broadcasts, analyses their top boards, finds the facts of
// each game and writes its content file.
// Run it with `npm run content`. Flags: `--no-ai` skips the Gemini writing, and `--round <roundId>` processes only
// that round instead of every round in the lookback window.

import { LOOKBACK_DAYS } from "./config.ts";
import { Engine } from "./lib/engine.ts";
import { loadEvaluations } from "./lib/evals.ts";
import { fetchRecentRounds, fetchRound } from "./lib/lichess.ts";
import { readOptions, type Options } from "./lib/options.ts";
import { printRound } from "./lib/print-round.ts";
import { loadRoundGames } from "./lib/round-games.ts";
import { writeGameFile } from "./lib/store.ts";
import { summariseGame } from "./lib/summarise-game.ts";
import type { AnalysedGame, GameSummary, ParsedGame, RoundRef } from "./lib/types.ts";

export async function buildContent(args: string[]): Promise<void> {
  const options = readOptions(args);
  const rounds = await findRounds(options);
  const engine = new Engine();
  try {
    for (const round of rounds) {
      const games = await loadRoundGames(round);
      const analysed = await analyseGames(games, engine);
      const summaries = await summariseGames(round, analysed, engine);
      await storeGames(summaries);
      printRound(round, summaries);
    }
  } finally {
    engine.close();
  }
}

async function findRounds(options: Options): Promise<RoundRef[]> {
  return options.roundId ? [await fetchRound(options.roundId)] : fetchRecentRounds(LOOKBACK_DAYS, Date.now());
}

// A game the engine fails on is reported and skipped. No cache file is written for it, so the next run tries again.
async function analyseGames(games: ParsedGame[], engine: Engine): Promise<AnalysedGame[]> {
  const analysed: AnalysedGame[] = [];
  for (const game of games) {
    try {
      analysed.push({ ...game, evals: await loadEvaluations(game, engine) });
    } catch (error) {
      console.warn(`Skipped game ${game.id}, the engine failed: ${(error as Error).message}`);
    }
  }
  return analysed;
}

// A game whose facts cannot be found, such as when the opening lookup or the engine fails, is reported and
// skipped. No content file is written for it, so the next run tries again.
async function summariseGames(round: RoundRef, games: AnalysedGame[], engine: Engine): Promise<GameSummary[]> {
  const summaries: GameSummary[] = [];
  for (const game of games) {
    try {
      summaries.push(await summariseGame(round, game, engine));
    } catch (error) {
      console.warn(`Skipped game ${game.id}, its facts could not be found: ${(error as Error).message}`);
    }
  }
  return summaries;
}

async function storeGames(summaries: GameSummary[]): Promise<void> {
  for (const summary of summaries) await writeGameFile(summary.game);
}

// The process ends with a failure code only when the run as a whole fails, such as when Lichess is unreachable.
buildContent(process.argv.slice(2)).catch((error: unknown) => {
  console.error((error as Error).message);
  process.exitCode = 1;
});
