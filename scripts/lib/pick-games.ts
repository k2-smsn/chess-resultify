// GAME PICKER
// Works down the ranked games of a run and summarises them one by one until `GAMES_PER_RUN` are done. A game that
// fails, in the engine, the opening lookup or the writing, is reported and the next game in line takes its place.
// Once the Gemini quota is used up, the run stops picking, because every further game would fail the same way.

import { GAMES_PER_RUN } from "../config.ts";
import type { Engine } from "./engine.ts";
import { loadEvaluations } from "./evals.ts";
import { addGameText } from "./game-text.ts";
import { QuotaUsedUpError, type Generate } from "./gemini.ts";
import { summariseGame } from "./summarise-game.ts";
import type { Candidate, GameSummary } from "./types.ts";

export interface PickedGames {
  summaries: GameSummary[];
  // True when the run stopped early because Gemini would answer no more.
  quotaUsedUp: boolean;
}

// Without `generate` the games keep facts only, for a run with `--no-ai`.
export async function pickGames(candidates: Candidate[], engine: Engine, generate: Generate | null): Promise<PickedGames> {
  const summaries: GameSummary[] = [];
  try {
    for (const candidate of candidates) {
      if (summaries.length === GAMES_PER_RUN) break;
      const summary = await tryCandidate(candidate, engine, generate);
      if (summary !== null) summaries.push(summary);
    }
  } catch (error) {
    if (!(error instanceof QuotaUsedUpError)) throw error;
    console.warn(`Stopped picking games: ${error.message}`);
    return { summaries, quotaUsedUp: true };
  }
  return { summaries, quotaUsedUp: false };
}

// Null when the game failed. A used-up quota is passed on, because it ends the run.
async function tryCandidate(candidate: Candidate, engine: Engine, generate: Generate | null): Promise<GameSummary | null> {
  try {
    return await summariseCandidate(candidate, engine, generate);
  } catch (error) {
    if (error instanceof QuotaUsedUpError) throw error;
    console.warn(`Skipped game ${candidate.game.id}: ${(error as Error).message}`);
    return null;
  }
}

async function summariseCandidate(candidate: Candidate, engine: Engine, generate: Generate | null): Promise<GameSummary> {
  const analysed = { ...candidate.game, evals: await loadEvaluations(candidate.game, engine) };
  const summary = await summariseGame(candidate.round, analysed, engine);
  return generate === null ? summary : { ...summary, game: await addGameText(summary, generate) };
}
