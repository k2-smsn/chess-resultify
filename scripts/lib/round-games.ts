// ROUND GAMES
// Downloads one round and gives the finished games among its top boards, parsed.

import { TOP_BOARDS } from "../config.ts";
import { fetchRoundPgn } from "./lichess.ts";
import { isFinished, parseGame, splitPgn } from "./pgn.ts";
import type { ParsedGame, RoundRef } from "./types.ts";

export async function loadRoundGames(round: RoundRef): Promise<ParsedGame[]> {
  const pgn = await fetchRoundPgn(round.id);
  const boards = topBoards(splitPgn(pgn));
  return parseEach(keepFinished(boards));
}

function topBoards(games: string[]): string[] {
  return games.slice(0, TOP_BOARDS);
}

// A top board still in play is left out, and a later run picks it up once it ends. The board below it does not
// take its place, so the summaries always show the round's real top boards.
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
