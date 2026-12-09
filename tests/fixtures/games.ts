// TEST GAMES
// Loads analysed games for the tests from saved PGNs and engine evaluations, so the tests never run the engine.
// AiVxfFne is World Championship 2026 Game 12, won by Black after White's blunder 32.Qg2 in time trouble.
// RIDEDjI0 is a Kazakhstan Chess Cup draw where both sides blundered on move 34, Black with a minute left.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseGame } from "../../scripts/lib/pgn.ts";
import type { AnalysedGame, Evaluation } from "../../scripts/lib/types.ts";

export function loadFixtureGame(id: string): AnalysedGame {
  const pgn = readFileSync(join(import.meta.dirname, `${id}.pgn`), "utf8");
  const file = JSON.parse(readFileSync(join(import.meta.dirname, `${id}.evals.json`), "utf8")) as { evals: Evaluation[] };
  return { ...parseGame(pgn), evals: file.evals };
}

// Builds a game from moves and hand-made evaluations, one per position including the start position.
export function buildGame(moves: string, result: string, evals: Evaluation[]): AnalysedGame {
  const pgn = `[Result "${result}"]\n[GameURL "https://lichess.org/test/game"]\n\n${moves} ${result}\n`;
  return { ...parseGame(pgn), evals };
}

// A position the engine rates at `cp` centipawns for White, with no best move recorded.
export function cp(value: number): Evaluation {
  return { cp: value, mate: null, best: null };
}

export function mate(value: number): Evaluation {
  return { cp: null, mate: value, best: null };
}
