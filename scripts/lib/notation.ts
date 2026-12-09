// NOTATION
// Writes moves and evaluations the way chess readers expect them, for the console report and the writer's facts.

import type { Evaluation } from "./types.ts";

// A move with its number, such as `32.Qg2` for White or `32...Bf4+` for Black. White plays the odd plies.
export function moveLabel(ply: number, san: string): string {
  return `${Math.ceil(ply / 2)}${ply % 2 === 1 ? "." : "..."}${san}`;
}

// Pawns with a sign, such as +0.35, or a mate count such as #3 and #-2. A checkmated position reads as #0.
export function formatEval(evaluation: Evaluation): string {
  if (evaluation.mate !== null) return `#${evaluation.mate}`;
  const pawns = (evaluation.cp ?? 0) / 100;
  return `${pawns >= 0 ? "+" : ""}${pawns.toFixed(2)}`;
}
