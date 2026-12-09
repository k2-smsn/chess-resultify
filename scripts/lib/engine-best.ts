// ENGINE ALTERNATIVES
// The move the engine preferred at each moment section, when the player chose another. The writer may name these
// moves as what should have been played, so they are the only moves outside the game its text may mention.

import { Chess } from "chess.js";
import { positionAfter } from "./moment.ts";
import type { AnalysedGame, GameSummary } from "./types.ts";

// The engine's move in SAN, keyed by the ply of the move the player made instead.
export function engineAlternatives(summary: GameSummary): Map<number, string> {
  const alternatives = new Map<number, string>();
  for (const section of summary.game.sections) {
    if (section.kind !== "moment") continue;
    const san = alternativeAt(summary.analysed, section.ply);
    if (san !== null) alternatives.set(section.ply, san);
  }
  return alternatives;
}

// Null when the player found the engine's move, or the engine had none.
function alternativeAt(game: AnalysedGame, ply: number): string | null {
  const best = game.evals[ply - 1]?.best ?? null;
  if (best === null || best === game.plies[ply - 1]!.uci) return null;
  return toSan(positionAfter(game, ply - 1), best);
}

// A UCI move such as `e7e8q` becomes `e8=Q+` in the position it is played from.
function toSan(fen: string, uci: string): string {
  return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
}
