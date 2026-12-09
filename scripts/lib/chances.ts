// WINNING CHANCES
// Turns an evaluation into winning chances, from -1 when the side loses to 1 when it wins, with the curve Lichess
// uses for its move annotations. Chances treat a change from +1 to +3 as far larger than one from +11 to +13, which
// matches how much each change matters to the result.

import type { Evaluation, Side } from "./types.ts";

// The slope of the Lichess curve, and the centipawn value past which every evaluation counts as the same.
const CURVE_SLOPE = 0.00368208;
const MAX_CENTIPAWNS = 1000;

// The chances of `side` in the position after `ply`. Ply 0 is the start position.
export function chancesFor(side: Side, evaluation: Evaluation, ply: number): number {
  const white = whiteChances(evaluation, ply);
  return side === "white" ? white : -white;
}

// White plays the odd plies.
export function moverOf(ply: number): Side {
  return ply % 2 === 1 ? "white" : "black";
}

// How much the move at `ply` cost the player who made it. Negative when the evaluation moved in their favour.
export function moveCost(evals: Evaluation[], ply: number): number {
  const side = moverOf(ply);
  return chancesFor(side, evals[ply - 1]!, ply - 1) - chancesFor(side, evals[ply]!, ply);
}

function whiteChances(evaluation: Evaluation, ply: number): number {
  if (evaluation.mate !== null) return whiteMates(evaluation.mate, ply) ? 1 : -1;
  return curve(clamp(evaluation.cp ?? 0));
}

// Mate 0 means the side to move is checkmated, so the side that made the last ply won.
function whiteMates(mate: number, ply: number): boolean {
  return mate === 0 ? moverOf(ply) === "white" : mate > 0;
}

function clamp(centipawns: number): number {
  return Math.max(-MAX_CENTIPAWNS, Math.min(MAX_CENTIPAWNS, centipawns));
}

function curve(centipawns: number): number {
  return 2 / (1 + Math.exp(-CURVE_SLOPE * centipawns)) - 1;
}
