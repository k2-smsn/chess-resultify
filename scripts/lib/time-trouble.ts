// TIME TROUBLE
// A side is in time trouble once its clock falls below `TIME_TROUBLE_SHARE` of the time it started with. Being
// short of time is common, so it only counts as a moment when the side then errs: a blunder or a turning point
// at or after the move where its time ran low. The moment is that first low-clock move.

import { TIME_TROUBLE_SHARE } from "../config.ts";
import { moverOf } from "./chances.ts";
import { listPlies, toMoment } from "./moment.ts";
import type { AnalysedGame, Moment, Side } from "./types.ts";

export function findTimeTrouble(game: AnalysedGame, errors: Moment[]): Moment[] {
  return (["white", "black"] as const)
    .map((side) => findLowClockPly(game, side))
    .filter((ply): ply is number => ply !== null && hasErrorFrom(errors, moverOf(ply), ply))
    .map((ply) => toMoment("time-trouble", game, ply));
}

// The first ply of `side` whose clock is below the threshold. Null when the side never runs low or has no clocks.
function findLowClockPly(game: AnalysedGame, side: Side): number | null {
  const plies = sidePlies(game, side);
  const start = startingClock(game, plies);
  return start === null ? null : firstPlyBelow(game, plies, start * TIME_TROUBLE_SHARE);
}

function sidePlies(game: AnalysedGame, side: Side): number[] {
  return listPlies(game).filter((ply) => moverOf(ply) === side);
}

// The first clock the side shows. Null when none of its moves has one.
function startingClock(game: AnalysedGame, plies: number[]): number | null {
  return plies.map((ply) => game.plies[ply - 1]!.clock).find((clock) => clock !== null) ?? null;
}

function firstPlyBelow(game: AnalysedGame, plies: number[], limit: number): number | null {
  return plies.find((ply) => isBelow(game.plies[ply - 1]!.clock, limit)) ?? null;
}

function isBelow(clock: number | null, limit: number): boolean {
  return clock !== null && clock < limit;
}

function hasErrorFrom(errors: Moment[], side: Side, ply: number): boolean {
  return errors.some((error) => error.side === side && error.ply >= ply);
}
