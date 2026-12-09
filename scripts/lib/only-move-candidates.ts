// ONLY MOVE CANDIDATES
// Picks the moves worth a second engine search to learn whether they were the only good move. A candidate was
// played after the game left theory, matched the engine's best move, came from a position that was neither lost
// nor easily won, and had other legal moves. Captures are left out, because winning back material is nearly always
// the only good move and tells the reader nothing.

import { Chess } from "chess.js";
import { ONLY_MOVE_RANGE } from "../config.ts";
import { chancesFor, moverOf } from "./chances.ts";
import { listPlies, positionAfter } from "./moment.ts";
import type { AnalysedGame } from "./types.ts";

export function listOnlyMoveCandidates(game: AnalysedGame, bookPlies: number): number[] {
  return listPlies(game).filter(
    (ply) =>
      ply > bookPlies &&
      playedBest(game, ply) &&
      isOpenPosition(game, ply) &&
      !isCapture(game, ply) &&
      otherMoves(game, ply).length > 0,
  );
}

// Every legal move of the position before `ply` except the one played, in UCI notation.
export function otherMoves(game: AnalysedGame, ply: number): string[] {
  const played = game.plies[ply - 1]!.uci;
  const moves = new Chess(positionAfter(game, ply - 1)).moves({ verbose: true });
  return moves.map((move) => move.lan).filter((move) => move !== played);
}

function playedBest(game: AnalysedGame, ply: number): boolean {
  return game.plies[ply - 1]!.uci === game.evals[ply - 1]!.best;
}

function isOpenPosition(game: AnalysedGame, ply: number): boolean {
  const chances = chancesFor(moverOf(ply), game.evals[ply - 1]!, ply - 1);
  return chances >= ONLY_MOVE_RANGE[0] && chances <= ONLY_MOVE_RANGE[1];
}

function isCapture(game: AnalysedGame, ply: number): boolean {
  return game.plies[ply - 1]!.san.includes("x");
}
