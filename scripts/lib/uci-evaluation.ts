// UCI EVALUATION
// Reads the score and best move out of the lines a UCI engine prints for one search, and turns the score to White's
// side. The engine always scores a position for the side to move.

import type { Evaluation } from "./types.ts";

interface Score {
  cp: number | null;
  mate: number | null;
}

export function readEvaluation(lines: string[], fen: string): Evaluation {
  const score = readScore(lines);
  const best = readBestMove(lines);
  return { ...toWhiteSide(score, isBlackToMove(fen)), best };
}

// The deepest exact score is the last `info` line with a score. A line marked `lowerbound` or `upperbound` is only
// a limit found mid search, so it is passed over.
function readScore(lines: string[]): Score {
  const line = lines.findLast((text) => text.startsWith("info ") && text.includes(" score ") && !text.includes("bound"));
  const match = line?.match(/ score (cp|mate) (-?\d+)/);
  if (!match) throw new Error("The engine gave no score.");
  const value = Number(match[2]);
  return match[1] === "cp" ? { cp: value, mate: null } : { cp: null, mate: value };
}

// A game that is already over, by checkmate or stalemate, gives `bestmove (none)`.
function readBestMove(lines: string[]): string | null {
  const move = lines.at(-1)?.split(" ")[1];
  return move && move !== "(none)" ? move : null;
}

function isBlackToMove(fen: string): boolean {
  return fen.split(" ")[1] === "b";
}

// Zero stays zero, so a checkmated side to move reads as `mate` 0 whichever colour it is.
function toWhiteSide(score: Score, blackToMove: boolean): Score {
  if (!blackToMove) return score;
  return { cp: negate(score.cp), mate: negate(score.mate) };
}

function negate(value: number | null): number | null {
  return value === null || value === 0 ? value : -value;
}
