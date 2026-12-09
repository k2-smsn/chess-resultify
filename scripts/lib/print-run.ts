// RUN REPORT
// Prints the games a run summarised to the console, with the facts found in each, so a run can be checked by eye.

import type { Player } from "../../shared/types.ts";
import { moveLabel } from "../../shared/notation.ts";
import { formatEval } from "./notation.ts";
import type { AnalysedGame, Evaluation, GameSummary, Moment } from "./types.ts";

// A forced mate counts as this many centipawns when swings are compared.
const MATE_CP = 10_000;

export function printRun(summaries: GameSummary[], candidateCount: number): void {
  console.log(`\nSummarised ${summaries.length} of ${candidateCount} new games.`);
  for (const summary of summaries) console.log(formatSummary(summary));
}

function formatSummary(summary: GameSummary): string {
  return `${formatRoundLine(summary)}\n${formatGameLine(summary.analysed)}\n           ${formatFactsLine(summary)}\n${formatMoments(summary)}${formatText(summary)}`;
}

function formatRoundLine(summary: GameSummary): string {
  return `\n${summary.round.eventName} · ${summary.round.name} (${summary.round.id})`;
}

// The stage, time control, tier and opening, with the number of plies the game stayed in theory.
function formatFactsLine(summary: GameSummary): string {
  const { game, opening } = summary;
  const theory = `${opening.bookPlies} plies in theory`;
  return `${game.stage} · ${game.timeControl} · ${game.tier} · ${opening.name || "unnamed opening"}, ${theory}`;
}

// The verdict and section titles, once they are written.
function formatText(summary: GameSummary): string {
  const { verdict, sections } = summary.game;
  if (verdict === "") return "";
  const titles = sections.map((section) => `           ${moveLabel(section.ply, section.move ?? "")} ${section.title}`);
  return `\n           ${verdict}\n${titles.join("\n")}`;
}

function formatMoments(summary: GameSummary): string {
  if (summary.moments.length === 0) return "           no moments";
  return summary.moments.map((moment) => `           ${formatMoment(summary.analysed, moment)}`).join("\n");
}

function formatMoment(game: AnalysedGame, moment: Moment): string {
  const clock = moment.clock === null ? "" : `, ${Math.round(moment.clock / 60)} min left`;
  return `${moment.kind} ${formatSwing(game, moment.ply)}${clock}`;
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
  const move = moveLabel(ply, game.plies[ply - 1]!.san);
  return `${move} (${formatEval(game.evals[ply - 1]!)} to ${formatEval(game.evals[ply]!)})`;
}

// A checkmated position, `mate` 0, was reached by the winning move, and White plays the odd plies.
function toCentipawns(evaluation: Evaluation, ply: number): number {
  if (evaluation.mate === null) return evaluation.cp ?? 0;
  const whiteWins = evaluation.mate === 0 ? ply % 2 === 1 : evaluation.mate > 0;
  return whiteWins ? MATE_CP : -MATE_CP;
}

function formatPlayer(player: Player): string {
  const title = player.title ? `${player.title} ` : "";
  const rating = player.rating ? ` (${player.rating})` : "";
  return `${title}${player.name}${rating}`;
}
