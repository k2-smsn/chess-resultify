// STAGE ORDER
// Orders an event's games from its latest stage to its first. The final comes first, then tiebreaks and playoffs,
// then the earlier knockout stages, then numbered rounds from the highest down. Stage names that are not
// recognised come last.

import type { GameRow } from "../../shared/types.ts";

// Lower ranks come first. Rounds and games share a rank and are ordered by their number.
const FAMILY_RANKS: Record<string, number> = {
  Final: 0,
  Tiebreaks: 1,
  Playoff: 1,
  Armageddon: 1,
  Semifinal: 2,
  Quarterfinal: 3,
  "Round of 16": 4,
  "Round of 32": 5,
  Round: 6,
  Game: 6,
};

const UNKNOWN_RANK = 7;

const TRAILING_NUMBER = /\s*(\d+(?:\.\d+)?)$/;

export function sortByStage(rows: GameRow[]): GameRow[] {
  return [...rows].sort(compareStages);
}

// The stage a game is grouped under: the first part of its label, so "Final, G1" and "Final, G2" share "Final".
export function stageFamily(row: GameRow): string {
  return row.stage.split(",")[0]!.trim();
}

// Within one family the later game comes first, such as G2 before G1.
function compareStages(a: GameRow, b: GameRow): number {
  const familyA = stageFamily(a);
  const familyB = stageFamily(b);
  return (
    familyRank(familyA) - familyRank(familyB) ||
    familyNumber(familyB) - familyNumber(familyA) ||
    familyA.localeCompare(familyB) ||
    b.date.localeCompare(a.date) ||
    b.stage.localeCompare(a.stage, "en", { numeric: true })
  );
}

// A family is looked up whole first, because "Round of 16" ends in a number of its own.
function familyRank(family: string): number {
  return FAMILY_RANKS[family] ?? FAMILY_RANKS[family.replace(TRAILING_NUMBER, "")] ?? UNKNOWN_RANK;
}

// Zero when the family has no number, such as "Final".
function familyNumber(family: string): number {
  const match = family.match(TRAILING_NUMBER);
  return match ? Number(match[1]) : 0;
}
