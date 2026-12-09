// NOTATION
// Writes evaluations the way chess readers expect them, for the console report and the writer's facts.

import type { Evaluation } from "./types.ts";

// Pawns with a sign, such as +0.35, or a mate count such as #3 and #-2. A checkmated position reads as #0.
export function formatEval(evaluation: Evaluation): string {
  if (evaluation.mate !== null) return `#${evaluation.mate}`;
  const pawns = (evaluation.cp ?? 0) / 100;
  return `${pawns >= 0 ? "+" : ""}${pawns.toFixed(2)}`;
}
