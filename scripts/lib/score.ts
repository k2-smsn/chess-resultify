// SCORE
// Turns a game's moments into its tier. The moments add their points, a decisive result adds a little, and the
// total is placed against the tier thresholds.

import type { Result, Tier } from "../../shared/types.ts";
import { DECISIVE_RESULT_POINTS, MAX_SCORED_PER_KIND, MOMENT_POINTS, TIER_THRESHOLDS } from "../config.ts";
import type { Moment, MomentKind } from "./types.ts";

export function scoreGame(moments: Moment[], result: Result): Tier {
  return toTier(momentsPoints(moments) + resultPoints(result));
}

export function momentPoints(moment: Moment): number {
  return MOMENT_POINTS[moment.kind];
}

// Each kind adds the points of at most `MAX_SCORED_PER_KIND` of its moments.
function momentsPoints(moments: Moment[]): number {
  const counts = countKinds(moments);
  return [...counts].reduce((sum, [kind, count]) => sum + MOMENT_POINTS[kind] * Math.min(count, MAX_SCORED_PER_KIND), 0);
}

function countKinds(moments: Moment[]): Map<MomentKind, number> {
  const counts = new Map<MomentKind, number>();
  for (const moment of moments) counts.set(moment.kind, (counts.get(moment.kind) ?? 0) + 1);
  return counts;
}

function resultPoints(result: Result): number {
  return result === "1/2-1/2" ? 0 : DECISIVE_RESULT_POINTS;
}

function toTier(points: number): Tier {
  if (points >= TIER_THRESHOLDS.gold) return "gold";
  if (points >= TIER_THRESHOLDS.green) return "green";
  return points >= TIER_THRESHOLDS.blue ? "blue" : "grey";
}
