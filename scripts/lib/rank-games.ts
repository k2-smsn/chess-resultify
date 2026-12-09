// GAME RANKING
// Orders the finished games of a run by how much readers are likely to care, before any of them is analysed. A
// game scores points for its event tier, its stage and the strength of its players, and the highest score comes
// first. Games already stored are left out, and so are engine games, where Lichess titles a player BOT, because
// their ratings near 3700 would push every human game off the list. Youth events are left out as well.

import type { Player } from "../../shared/types.ts";
import {
  ELITE_PAIR_POINTS,
  ELITE_RATING,
  EVENT_TIER_POINTS,
  RATING_FLOOR,
  RATING_STEP,
  STAGE_POINTS,
  YOUTH_EVENT_PATTERN,
} from "../config.ts";
import { toStage } from "./stage.ts";
import type { Candidate, ParsedGame, RoundRef } from "./types.ts";

export interface RoundGames {
  round: RoundRef;
  games: ParsedGame[];
}

export function rankGames(rounds: RoundGames[], storedIds: Set<string>): Candidate[] {
  const candidates = rounds
    .filter(({ round }) => !isYouthEvent(round))
    .flatMap(({ round, games }) =>
      games.filter((game) => !storedIds.has(game.id) && !isEngineGame(game)).map((game) => toCandidate(round, game)),
    );
  return sortBestFirst(candidates);
}

function isYouthEvent(round: RoundRef): boolean {
  return YOUTH_EVENT_PATTERN.test(round.eventName);
}

function isEngineGame(game: ParsedGame): boolean {
  return game.white.title === "BOT" || game.black.title === "BOT";
}

function toCandidate(round: RoundRef, game: ParsedGame): Candidate {
  return { round, game, score: eventPoints(round) + stagePoints(round) + playerPoints(game.white, game.black) };
}

function eventPoints(round: RoundRef): number {
  return EVENT_TIER_POINTS[round.eventTier] ?? 0;
}

// The strongest stage word in the label counts, such as Final in "Final, G2".
function stagePoints(round: RoundRef): number {
  const words = toStage(round.name).split(/[\s,]+/);
  return Math.max(0, ...words.map((word) => STAGE_POINTS[word] ?? 0));
}

function playerPoints(white: Player, black: Player): number {
  const [a, b] = [white.rating ?? RATING_FLOOR, black.rating ?? RATING_FLOOR];
  const strength = Math.max(0, Math.floor(((a + b) / 2 - RATING_FLOOR) / RATING_STEP));
  const elite = a >= ELITE_RATING && b >= ELITE_RATING ? ELITE_PAIR_POINTS : 0;
  return strength + elite;
}

// A tie keeps the newest round first, as the rounds arrive.
function sortBestFirst(candidates: Candidate[]): Candidate[] {
  return [...candidates].sort((a, b) => b.score - a.score);
}
