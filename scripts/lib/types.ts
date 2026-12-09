// PIPELINE TYPES
// Shapes that move between the pipeline steps. They never reach the browser.

import type { Player, Result } from "../../shared/types.ts";

// One finished round of an official Lichess broadcast.
export interface RoundRef {
  id: string;
  name: string;
  url: string;
  eventId: string;
  eventName: string;
  // The FIDE time control Lichess gives for the whole event, such as "standard", "rapid" or "blitz". Empty when unknown.
  fideTimeControl: string;
  // Milliseconds since the epoch. Null when Lichess has no finish time.
  finishedAt: number | null;
}

// One half-move. `fen` is the position after the move.
export interface Ply {
  san: string;
  uci: string;
  fen: string;
  // Seconds left on the mover's clock after the move. Null when the PGN has no `[%clk]` for it.
  clock: number | null;
}

export interface ParsedGame {
  id: string;
  date: string;
  white: Player;
  black: Player;
  result: Result;
  // The raw PGN `TimeControl` header. Empty when missing.
  timeControl: string;
  eco: string;
  opening: string;
  lichessUrl: string;
  plies: Ply[];
}

// The engine's view of one position, always from White's side.
export interface Evaluation {
  // Centipawns, positive when White is better. Null when the engine sees a forced mate.
  cp: number | null;
  // Moves until mate, positive when White mates. Zero when the side to move is already checkmated, so the side
  // that made the last move won. Null when there is no forced mate.
  mate: number | null;
  // The engine's best move in UCI notation, such as `e2e4`. Null when the game is over in this position.
  best: string | null;
}

// A parsed game with one evaluation per position: the start position first, then the position after each ply.
export interface AnalysedGame extends ParsedGame {
  evals: Evaluation[];
}
