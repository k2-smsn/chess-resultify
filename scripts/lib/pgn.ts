// PGN PARSING
// Turns one game of a Lichess round PGN into players, result and plies, using chess.js to replay the moves.

import { Chess, type Move } from "chess.js";
import type { Player, Result } from "../../shared/types.ts";
import { readClocks } from "./clocks.ts";
import type { ParsedGame, Ply } from "./types.ts";

type Headers = Record<string, string>;

export function parseGame(pgn: string): ParsedGame {
  const chess = loadGame(pgn);
  const headers = chess.getHeaders();
  const moves = chess.history({ verbose: true });
  const clocks = readClocks(pgn, moves.length);

  return {
    id: readGameId(headers),
    date: readDate(headers),
    white: readPlayer(headers, "White"),
    black: readPlayer(headers, "Black"),
    result: readResult(headers),
    timeControl: readHeader(headers, "TimeControl"),
    eco: readHeader(headers, "ECO"),
    opening: readHeader(headers, "Opening"),
    lichessUrl: readHeader(headers, "GameURL"),
    plies: toPlies(moves, clocks),
  };
}

// A round PGN holds its games in board order, separated by blank lines before each `[Event` header.
export function splitPgn(text: string): string[] {
  return text
    .split(/\r?\n\s*\r?\n(?=\[Event )/)
    .map((game) => game.trim())
    .filter((game) => game !== "");
}

// A game still in play has the result `*`.
export function isFinished(pgn: string): boolean {
  const match = pgn.match(/^\[Result "([^"]*)"\]/m);
  return match !== null && match[1] !== "*";
}

function loadGame(pgn: string): Chess {
  const chess = new Chess();
  chess.loadPgn(mergeAdjacentComments(pgn));
  return chess;
}

// Lichess can write several comments after one move, such as an eval, an annotation and a clock. chess.js rejects
// two comments in a row, so they are joined into one comment that keeps all their text.
function mergeAdjacentComments(pgn: string): string {
  return pgn.replace(/\}\s*\{/g, " ");
}

function readHeader(headers: Headers, name: string): string {
  return headers[name] ?? "";
}

// The game id is the last part of the `GameURL` header. It names the game on Lichess.
function readGameId(headers: Headers): string {
  const id = readHeader(headers, "GameURL").split("/").pop();
  if (!id) throw new Error("PGN has no GameURL header to take the game id from");
  return id;
}

// `UTCDate` is the date the game was played in UTC, so it does not depend on the venue's time zone.
function readDate(headers: Headers): string {
  return (headers.UTCDate ?? headers.Date ?? "").replaceAll(".", "-");
}

// Rating, title and federation are added only when the PGN has a real value for them.
function readPlayer(headers: Headers, side: "White" | "Black"): Player {
  const player: Player = { name: readHeader(headers, side) };
  const rating = Number(headers[`${side}Elo`]);
  if (rating > 0) player.rating = rating;
  if (headers[`${side}Title`]) player.title = headers[`${side}Title`];
  if (headers[`${side}Fed`]) player.fed = headers[`${side}Fed`];
  return player;
}

function readResult(headers: Headers): Result {
  const result = headers.Result;
  if (result === "1-0" || result === "0-1" || result === "1/2-1/2") return result;
  throw new Error(`Game is not finished, its result is ${result ?? "missing"}`);
}

function toPlies(moves: Move[], clocks: (number | null)[]): Ply[] {
  return moves.map((move, index) => ({
    san: move.san,
    uci: move.lan,
    fen: move.after,
    clock: clocks[index] ?? null,
  }));
}
