// ROUND GAMES
// Downloads one round and gives its finished games, parsed. Every board is kept, because the ranking decides which
// games are worth summarising.

import { fetchRoundPgn } from "./lichess.ts";
import { isFinished, parseGame, splitPgn } from "./pgn.ts";
import type { ParsedGame, RoundRef } from "./types.ts";

export async function loadRoundGames(round: RoundRef): Promise<ParsedGame[]> {
  const pgn = await fetchRoundPgn(round.id);
  return parseEach(keepFinished(splitPgn(pgn)));
}

// A game still in play is left out. A round counts as finished on Lichess once its games end, so this only drops
// a game that never got a result.
function keepFinished(games: string[]): string[] {
  return games.filter(isFinished);
}

// One game that fails to parse is reported and skipped, so it never stops the rest of the run.
function parseEach(games: string[]): ParsedGame[] {
  return games.flatMap((pgn) => {
    try {
      return [parseGame(pgn)];
    } catch (error) {
      console.warn(`Skipped a game that could not be parsed: ${(error as Error).message}`);
      return [];
    }
  });
}
