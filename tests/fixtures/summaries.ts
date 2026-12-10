// TEST SUMMARIES
// Builds the facts-only summary of a fixture game, as the pipeline has it before the text is written. The opening
// is fixed at 14 plies of theory, so World Championship 2026 Game 12 leaves theory with 8.Qd5.

import { buildGame } from "../../scripts/lib/game-record.ts";
import { findMoments } from "../../scripts/lib/moments.ts";
import type { GameSummary, GameText, RoundRef } from "../../scripts/lib/types.ts";
import { loadFixtureGame } from "./games.ts";

const ROUND: RoundRef = {
  id: "vRbnvNEi",
  name: "Game 12",
  url: "https://lichess.org/broadcast/-/-/vRbnvNEi",
  eventId: "wch2026",
  eventName: "FIDE World Championship 2026",
  eventTier: 5,
  fideTimeControl: "standard",
  finishedAt: 0,
};

export function loadFixtureSummary(id: string): GameSummary {
  const analysed = loadFixtureGame(id);
  const opening = { name: "Petrov Defence", eco: "C42", bookPlies: 14 };
  const moments = findMoments(analysed, {});
  return { round: ROUND, analysed, opening, moments, game: buildGame(ROUND, analysed, opening, moments) };
}

// Text for World Championship 2026 Game 12 that passes every check. Its sections show `8.Qd5`, `27.c3`,
// `27...Bf4+`, `32.Qg2` and `33...Qe2+`, and the engine preferred `27.Kc1`, `27...hxg4` and `32.b4`.
export function goodText(): GameText {
  return {
    verdict: "A tense title game decided by one blunder in time trouble, worth every minute.",
    keywords: ["one blunder", "time trouble"],
    sections: [
      { title: "Out of the book", body: "8.Qd5 leaves theory early after 7.Be3 and Black's 7...Bf5. The position stays level." },
      { title: "The king walks", body: "27.c3 hands Black the edge; 27.Kc1 was safer. The knight on d5 is long gone." },
      { title: "Check and back", body: "27...Bf4+ lets White back in, where 27...hxg4 kept the pressure. Black's edge shrinks to +0.80." },
      { title: "The decisive slip", body: "With the clock low, 32.Qg2 loses; 32.b4 was needed. Then Qe2+ follows." },
      { title: "Resignation", body: "After 33...Qe2+ White resigns. 0-0-0 was long forgotten, as O-O-O was played." },
    ],
  };
}
