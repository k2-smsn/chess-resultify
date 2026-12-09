// PIPELINE TYPES
// Shapes that move between the pipeline steps. They never reach the browser.

import type { Game, Player, Result } from "../../shared/types.ts";

// One finished round of an official Lichess broadcast.
export interface RoundRef {
  id: string;
  name: string;
  url: string;
  eventId: string;
  eventName: string;
  // How Lichess rates the event, from 3 for a normal official broadcast to 5 for the very top events. Zero when
  // Lichess gives none.
  eventTier: number;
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

export type Side = "white" | "black";

export type MomentKind = "blunder" | "turning-point" | "only-move" | "sacrifice" | "time-trouble";

// One notable move of a game. `before` and `after` are the evaluations of the positions on either side of it.
export interface Moment {
  kind: MomentKind;
  // The move, counted in plies from 1. White plays the odd plies.
  ply: number;
  side: Side;
  san: string;
  uci: string;
  before: Evaluation;
  after: Evaluation;
  // Seconds left on the mover's clock after the move. Null when the PGN has no clock for it.
  clock: number | null;
}

export interface Opening {
  name: string;
  eco: string;
  // How many plies of the game appear in master games. The ply after them is the first move out of theory.
  bookPlies: number;
}

// How many master games reached a position, and its opening name. The name is null for an unnamed position.
export interface MasterPosition {
  games: number;
  name: string | null;
}

// The second-best evaluation of the position before a move, keyed by that move's ply. It is the best the engine
// finds when the move actually played is not allowed.
export type SecondBest = Record<number, Evaluation>;

// A finished game of a round, ranked by how much readers are likely to care before it is analysed.
export interface Candidate {
  round: RoundRef;
  game: ParsedGame;
  score: number;
}

// Everything the pipeline knows about one game: the moves and evaluations, the facts found in them, and the
// content file they become.
export interface GameSummary {
  round: RoundRef;
  analysed: AnalysedGame;
  opening: Opening;
  moments: Moment[];
  game: Game;
}

// The text the writer adds to a game: a verdict, the verdict's keywords, and a title and body for each section in
// the same order as the game's sections.
export interface GameText {
  verdict: string;
  keywords: string[];
  sections: { title: string; body: string }[];
}
