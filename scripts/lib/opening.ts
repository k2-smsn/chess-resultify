// OPENING
// Names a game's opening and finds how long it stayed in theory. Theory is what the Lichess masters database holds:
// the game is in theory while master games have reached its position, and the move after that is the first one out.

import { OPENING_MAX_PLIES } from "../config.ts";
import { fetchMasterPosition } from "./lichess.ts";
import type { MasterPosition, Opening, ParsedGame } from "./types.ts";

// Looks up a position by the moves that reach it. Tests pass their own lookup, so they never call Lichess.
export type PositionLookup = (moves: string[]) => Promise<MasterPosition>;

interface Book {
  plies: number;
  name: string | null;
}

export async function findOpening(game: ParsedGame, lookup: PositionLookup = fetchMasterPosition): Promise<Opening> {
  const moves = game.plies.map((ply) => ply.uci);
  const book = await findBookEnd(moves, lookup);
  return { name: chooseName(game.opening, book.name), eco: game.eco, bookPlies: book.plies };
}

// Searches by halving, so a game costs about six lookups instead of one per move. It treats the masters count as
// falling along the game, which holds apart from rare transpositions back into theory.
async function findBookEnd(moves: string[], lookup: PositionLookup): Promise<Book> {
  let known: Book = { plies: 0, name: null };
  let unknownFrom = Math.min(moves.length, OPENING_MAX_PLIES) + 1;
  while (unknownFrom - known.plies > 1) {
    const plies = Math.floor((known.plies + unknownFrom) / 2);
    const position = await lookup(moves.slice(0, plies));
    if (position.games > 0) known = { plies, name: position.name ?? known.name };
    else unknownFrom = plies;
  }
  return known;
}

// The PGN's own opening header comes first. Lichess fills it from the same opening list as the database names.
function chooseName(header: string, bookName: string | null): string {
  return header || bookName || "";
}
