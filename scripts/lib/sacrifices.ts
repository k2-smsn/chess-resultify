// SACRIFICES
// A sacrifice is a sound move after which the mover is down material. The opponent's reply must capture, and the
// material must still be missing after the mover's next move and after the one after it, so an exchange that is
// recaptured, or material won straight back, is not one.

import { SACRIFICE_MAX_DROP, SACRIFICE_MIN_PAWNS } from "../config.ts";
import { moveCost, moverOf } from "./chances.ts";
import { listPlies, positionAfter, toMoment } from "./moment.ts";
import type { AnalysedGame, Moment, Side } from "./types.ts";

export function findSacrifices(game: AnalysedGame): Moment[] {
  return listPlies(game)
    .filter((ply) => isAnswered(game, ply) && isSound(game, ply) && materialGivenUp(game, ply) >= SACRIFICE_MIN_PAWNS)
    .map((ply) => toMoment("sacrifice", game, ply));
}

const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// The opponent took something with the very next move.
function isAnswered(game: AnalysedGame, ply: number): boolean {
  const reply = game.plies[ply];
  return reply !== undefined && reply.san.includes("x");
}

function isSound(game: AnalysedGame, ply: number): boolean {
  return moveCost(game.evals, ply) < SACRIFICE_MAX_DROP;
}

// The smaller of the two losses: after the mover's next move and after the one after it.
function materialGivenUp(game: AnalysedGame, ply: number): number {
  return Math.min(materialLostBy(game, ply, ply + 2), materialLostBy(game, ply, ply + 4));
}

// The mover's material balance before the move at `ply`, less the balance after `later`. When the game ends
// sooner, its last position is used.
function materialLostBy(game: AnalysedGame, ply: number, later: number): number {
  const side = moverOf(ply);
  const end = Math.min(later, game.plies.length);
  return materialBalance(side, positionAfter(game, ply - 1)) - materialBalance(side, positionAfter(game, end));
}

// The side's material less the opponent's, in pawns. White pieces are upper case in a FEN.
function materialBalance(side: Side, fen: string): number {
  const board = fen.split(" ")[0]!;
  let balance = 0;
  for (const piece of board) {
    const value = PIECE_VALUES[piece.toLowerCase()];
    if (value === undefined) continue;
    const isWhite = piece === piece.toUpperCase();
    balance += isWhite === (side === "white") ? value : -value;
  }
  return balance;
}
