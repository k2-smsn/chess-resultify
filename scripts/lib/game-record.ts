// GAME RECORD
// Builds the content file of one game from the facts code can establish: players, event, stage, time control, tier
// and the section boards. The verdict, keywords and section text stay empty until they are written.

import type { Game, Section } from "../../shared/types.ts";
import { SECONDS_PER_SECTION, VERDICT_SECONDS } from "../config.ts";
import { scoreGame } from "./score.ts";
import { buildSections } from "./sections.ts";
import { toStage } from "./stage.ts";
import { readTimeControl } from "./time-control.ts";
import type { AnalysedGame, Moment, Opening, RoundRef } from "./types.ts";

export function buildGame(round: RoundRef, game: AnalysedGame, opening: Opening, moments: Moment[]): Game {
  const sections = buildSections(game, opening, moments);
  return {
    id: game.id,
    eventId: round.eventId,
    eventName: round.eventName,
    date: game.date,
    round: round.name,
    stage: toStage(round.name),
    white: game.white,
    black: game.black,
    result: game.result,
    timeControl: readTimeControl(round, game),
    tier: scoreGame(moments, game.result),
    readMinutes: estimateReadMinutes(sections),
    verdict: "",
    keywords: [],
    sections,
    lichessUrl: game.lichessUrl,
  };
}

// At least one minute, so a row never promises a read of zero minutes.
function estimateReadMinutes(sections: Section[]): number {
  const seconds = VERDICT_SECONDS + sections.length * SECONDS_PER_SECTION;
  return Math.max(1, Math.round(seconds / 60));
}
