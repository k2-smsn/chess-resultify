// ROUND REPORT
// Prints a round and its games to the console, so a run can be checked by eye.

import type { Player } from "../../shared/types.ts";
import type { AnalysedGame, Evaluation, RoundRef } from "./types.ts";

// A forced mate counts as this many centipawns when swings are compared.
const MATE_CP = 10_000;

export function printRound(round: RoundRef, games: AnalysedGame[]): void {
  console.log(formatRoundLine(round));
  console.log(formatGameLines(games));
}

function formatRoundLine(round: RoundRef): string {
  return `\n${round.eventName} · ${round.name} (${round.id})`;
}

function formatGameLines(games: AnalysedGame[]): string {
  return games.length === 0 ? "  No finished top-board games." : games.map(formatGameLine).join("\n");
}

// One game reads as its result, players, move count, how many plies carry a clock, and its id.
// Below it, the engine line gives the final evaluation and the largest swing between two positions.
function formatGameLine(game: AnalysedGame): string {
  const result = game.result.padEnd(8);
  const players = `${formatPlayer(game.white)} vs ${formatPlayer(game.black)}`;
  const clocked = game.plies.filter((ply) => ply.clock !== null).length;
  const summary = `  ${result} ${players} · ${game.plies.length} plies, ${clocked} with clocks · ${game.id}`;
  return `${summary}\n           ${formatEngineLine(game)}`;
}

function formatEngineLine(game: AnalysedGame): string {
  const final = game.evals.at(-1);
  const swing = findLargestSwing(game.evals);
  const finalText = final ? formatEval(final) : "none";
  const swingText = swing === null ? "none" : formatSwing(game, swing);
  return `final eval ${finalText} · largest swing ${swingText}`;
}

// Gives the ply whose move changed the evaluation the most, counted from 1. Null for a game without moves.
function findLargestSwing(evals: Evaluation[]): number | null {
  let largest: number | null = null;
  let largestSize = -1;
  for (let ply = 1; ply < evals.length; ply++) {
    const size = Math.abs(toCentipawns(evals[ply]!, ply) - toCentipawns(evals[ply - 1]!, ply - 1));
    if (size > largestSize) [largest, largestSize] = [ply, size];
  }
  return largest;
}

function formatSwing(game: AnalysedGame, ply: number): string {
  const move = `${Math.ceil(ply / 2)}${ply % 2 === 1 ? "." : "..."}${game.plies[ply - 1]!.san}`;
  return `${move} (${formatEval(game.evals[ply - 1]!)} to ${formatEval(game.evals[ply]!)})`;
}

// A checkmated position, `mate` 0, was reached by the winning move, and White plays the odd plies.
function toCentipawns(evaluation: Evaluation, ply: number): number {
  if (evaluation.mate === null) return evaluation.cp ?? 0;
  const whiteWins = evaluation.mate === 0 ? ply % 2 === 1 : evaluation.mate > 0;
  return whiteWins ? MATE_CP : -MATE_CP;
}

// Pawns with a sign, such as +0.35, or a mate count such as #3 and #-2. A checkmated position reads as #0.
function formatEval(evaluation: Evaluation): string {
  if (evaluation.mate !== null) return `#${evaluation.mate}`;
  const pawns = (evaluation.cp ?? 0) / 100;
  return `${pawns >= 0 ? "+" : ""}${pawns.toFixed(2)}`;
}

function formatPlayer(player: Player): string {
  const title = player.title ? `${player.title} ` : "";
  const rating = player.rating ? ` (${player.rating})` : "";
  return `${title}${player.name}${rating}`;
}
