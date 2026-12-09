// GAME SUMMARY
// Finds the facts of one analysed game, its opening and its moments, and builds its content file from them.

import { buildGame } from "./game-record.ts";
import type { Engine } from "./engine.ts";
import { findMoments } from "./moments.ts";
import { findOpening } from "./opening.ts";
import { loadSecondBest } from "./second-best.ts";
import type { AnalysedGame, GameSummary, RoundRef } from "./types.ts";

export async function summariseGame(round: RoundRef, analysed: AnalysedGame, engine: Engine): Promise<GameSummary> {
  const opening = await findOpening(analysed);
  const secondBest = await loadSecondBest(analysed, opening.bookPlies, engine);
  const moments = findMoments(analysed, secondBest);
  const game = buildGame(round, analysed, opening, moments);
  return { round, analysed, opening, moments, game };
}
