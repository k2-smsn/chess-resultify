// SECTIONS
// Lays out a game page: the first move out of theory, the most telling moments in game order, then the final move.
// Code fills each section's board facts. Its title and body stay empty here and are written later.

import type { Section } from "../../shared/types.ts";
import { MAX_MOMENTS } from "../config.ts";
import { momentPoints } from "./score.ts";
import type { AnalysedGame, Moment, Opening } from "./types.ts";

export function buildSections(game: AnalysedGame, opening: Opening, moments: Moment[]): Section[] {
  const openingPly = firstPlyOutOfBook(game, opening);
  const finishPly = game.plies.length;
  const momentPlies = pickMomentPlies(moments, [openingPly, finishPly]);
  return [
    ...toSections(game, "opening", [openingPly]),
    ...toSections(game, "moment", momentPlies),
    ...toSections(game, "finish", [finishPly]),
  ];
}

// A game that never left theory shows its last move as the opening section instead.
function firstPlyOutOfBook(game: AnalysedGame, opening: Opening): number {
  return Math.min(opening.bookPlies + 1, game.plies.length);
}

// Moments on the same ply share one section. The plies with the most points are kept, up to `MAX_MOMENTS`, and an
// earlier ply wins a tie. A ply the opening or finish section already shows is left out.
function pickMomentPlies(moments: Moment[], shownPlies: number[]): number[] {
  const points = pointsByPly(moments);
  const plies = [...points.keys()].filter((ply) => !shownPlies.includes(ply));
  const strongest = plies.sort((a, b) => points.get(b)! - points.get(a)! || a - b).slice(0, MAX_MOMENTS);
  return strongest.sort((a, b) => a - b);
}

function pointsByPly(moments: Moment[]): Map<number, number> {
  const points = new Map<number, number>();
  for (const moment of moments) points.set(moment.ply, (points.get(moment.ply) ?? 0) + momentPoints(moment));
  return points;
}

// Ply 0 means a game without moves, which has nothing to show.
function toSections(game: AnalysedGame, kind: Section["kind"], plies: number[]): Section[] {
  return plies.filter((ply) => ply > 0).map((ply) => toSection(game, kind, ply));
}

// The board shows the position after the move, with an arrow for the move itself.
function toSection(game: AnalysedGame, kind: Section["kind"], ply: number): Section {
  const move = game.plies[ply - 1]!;
  return {
    kind,
    title: "",
    body: "",
    ply,
    fen: move.fen,
    move: move.san,
    arrow: [move.uci.slice(0, 2), move.uci.slice(2, 4)],
  };
}
