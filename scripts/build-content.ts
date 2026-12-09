// CONTENT PIPELINE
// Finds recently finished rounds of official Lichess broadcasts and processes their top boards.
// Run it with `npm run content`. Flags: `--no-ai` skips the Gemini writing, and `--round <roundId>` processes only
// that round instead of every round in the lookback window.

import { LOOKBACK_DAYS } from "./config.ts";
import { fetchRecentRounds, fetchRound } from "./lib/lichess.ts";
import { readOptions, type Options } from "./lib/options.ts";
import { printRound } from "./lib/print-round.ts";
import { loadRoundGames } from "./lib/round-games.ts";
import type { RoundRef } from "./lib/types.ts";

export async function buildContent(args: string[]): Promise<void> {
  const options = readOptions(args);
  const rounds = await findRounds(options);
  for (const round of rounds) {
    const games = await loadRoundGames(round);
    printRound(round, games);
  }
}

async function findRounds(options: Options): Promise<RoundRef[]> {
  return options.roundId ? [await fetchRound(options.roundId)] : fetchRecentRounds(LOOKBACK_DAYS, Date.now());
}

// The process ends with a failure code only when the run as a whole fails, such as when Lichess is unreachable.
buildContent(process.argv.slice(2)).catch((error: unknown) => {
  console.error((error as Error).message);
  process.exitCode = 1;
});
