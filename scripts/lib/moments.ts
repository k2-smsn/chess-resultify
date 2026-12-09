// MOMENTS
// Finds the moves worth reading about in an analysed game: blunders, turning points, only moves, sacrifices and
// the start of time trouble. Each finder reads the engine evaluations, and time trouble also reads the clocks.

import { ADVANTAGE_CHANCES, BLUNDER_DROP, ONLY_MOVE_GAP, TURNING_POINT_DROP } from "../config.ts";
import { chancesFor, moveCost, moverOf } from "./chances.ts";
import { listPlies, toMoment } from "./moment.ts";
import { findSacrifices } from "./sacrifices.ts";
import { findTimeTrouble } from "./time-trouble.ts";
import type { AnalysedGame, Moment, SecondBest } from "./types.ts";

export function findMoments(game: AnalysedGame, secondBest: SecondBest): Moment[] {
  const blunders = findBlunders(game);
  const turningPoints = findTurningPoints(game);
  const onlyMoves = findOnlyMoves(game, secondBest);
  const sacrifices = findSacrifices(game);
  const timeTrouble = findTimeTrouble(game, [...blunders, ...turningPoints]);
  return sortByPly([...blunders, ...turningPoints, ...onlyMoves, ...sacrifices, ...timeTrouble]);
}

function findBlunders(game: AnalysedGame): Moment[] {
  return listPlies(game)
    .filter((ply) => moveCost(game.evals, ply) >= BLUNDER_DROP)
    .map((ply) => toMoment("blunder", game, ply));
}

// A turning point hands the advantage over or gives it up, at a cost too small to be a blunder. A cost below
// `TURNING_POINT_DROP` is engine noise around the advantage line, so it is left out.
function findTurningPoints(game: AnalysedGame): Moment[] {
  return listPlies(game)
    .filter((ply) => isBetweenDrops(moveCost(game.evals, ply)) && changesAdvantage(game, ply))
    .map((ply) => toMoment("turning-point", game, ply));
}

function isBetweenDrops(cost: number): boolean {
  return cost >= TURNING_POINT_DROP && cost < BLUNDER_DROP;
}

function changesAdvantage(game: AnalysedGame, ply: number): boolean {
  return advantage(game, ply - 1) !== advantage(game, ply);
}

// 1 when White has the advantage after `ply`, -1 when Black has it, 0 when neither does.
function advantage(game: AnalysedGame, ply: number): number {
  const chances = chancesFor("white", game.evals[ply]!, ply);
  if (chances > ADVANTAGE_CHANCES) return 1;
  return chances < -ADVANTAGE_CHANCES ? -1 : 0;
}

// The move played was the engine's best, and the best other move would have cost at least `ONLY_MOVE_GAP`.
// Only the plies the second-best search covered are checked.
function findOnlyMoves(game: AnalysedGame, secondBest: SecondBest): Moment[] {
  return listPlies(game)
    .filter((ply) => secondBest[ply] !== undefined && onlyMoveGap(game, secondBest, ply) >= ONLY_MOVE_GAP)
    .map((ply) => toMoment("only-move", game, ply));
}

function onlyMoveGap(game: AnalysedGame, secondBest: SecondBest, ply: number): number {
  const side = moverOf(ply);
  return chancesFor(side, game.evals[ply - 1]!, ply - 1) - chancesFor(side, secondBest[ply]!, ply - 1);
}

function sortByPly(moments: Moment[]): Moment[] {
  return [...moments].sort((a, b) => a.ply - b.ply);
}
