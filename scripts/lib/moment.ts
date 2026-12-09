// MOMENT RECORD
// Builds the record of one notable move, and gives the plies and positions every kind of moment finder reads.

import { DEFAULT_POSITION } from "chess.js";
import { moverOf } from "./chances.ts";
import type { AnalysedGame, Moment, MomentKind } from "./types.ts";

export function toMoment(kind: MomentKind, game: AnalysedGame, ply: number): Moment {
  const move = game.plies[ply - 1]!;
  return {
    kind,
    ply,
    side: moverOf(ply),
    san: move.san,
    uci: move.uci,
    before: game.evals[ply - 1]!,
    after: game.evals[ply]!,
    clock: move.clock,
  };
}

// Every ply of the game, counted from 1.
export function listPlies(game: AnalysedGame): number[] {
  return game.plies.map((_, index) => index + 1);
}

// The position after `ply` as a FEN. Ply 0 is the start position.
export function positionAfter(game: AnalysedGame, ply: number): string {
  return ply === 0 ? DEFAULT_POSITION : game.plies[ply - 1]!.fen;
}
