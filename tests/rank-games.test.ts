import { describe, expect, it } from "vitest";
import type { Player } from "../shared/types.ts";
import { rankGames } from "../scripts/lib/rank-games.ts";
import type { ParsedGame, RoundRef } from "../scripts/lib/types.ts";
import { loadFixtureGame } from "./fixtures/games.ts";

const fixture = loadFixtureGame("AiVxfFne");

function round(id: string, name: string, eventTier: number): RoundRef {
  return { id, name, url: "", eventId: id, eventName: id, eventTier, fideTimeControl: "standard", finishedAt: 0 };
}

function game(id: string, whiteRating?: number, blackRating?: number): ParsedGame {
  const player = (rating?: number): Player => ({ name: "Player", rating });
  return { ...fixture, id, white: player(whiteRating), black: player(blackRating) };
}

function order(rounds: Parameters<typeof rankGames>[0], stored: string[] = []): string[] {
  return rankGames(rounds, new Set(stored)).map((candidate) => `${candidate.game.id} ${candidate.score}`);
}

describe("rankGames", () => {
  it("blends event tier, stage and players, so an elite pairing can beat a weak round of a bigger event", () => {
    expect(
      order([
        { round: round("open", "Round 9", 3), games: [game("open-top", 2750, 2740)] },
        { round: round("wch", "Game 12", 5), games: [game("wch", 2710, 2782)] },
        { round: round("cup", "Final | Game 2", 4), games: [game("cup-final", 2650, 2600)] },
        { round: round("cup", "Round 3", 4), games: [game("cup-r3", 2650, 2600)] },
      ]),
    ).toEqual(["wch 47", "cup-final 34", "open-top 27", "cup-r3 26"]);
  });

  it("scores a pair of elite players above a lopsided pair with the same average", () => {
    expect(
      order([{ round: round("open", "Round 1", 3), games: [game("lopsided", 2900, 2500), game("elite", 2700, 2700)] }]),
    ).toEqual(["elite 25", "lopsided 20"]);
  });

  it("counts a missing rating as the floor and an unknown tier as nothing", () => {
    expect(order([{ round: round("club", "Round 1", 0), games: [game("unrated")] }])).toEqual(["unrated 0"]);
  });

  it("leaves out engine games", () => {
    const engines = { ...game("tcec", 3779, 3718), white: { name: "LCZero", title: "BOT", rating: 3779 } };
    expect(order([{ round: round("tcec", "Round 1", 3), games: [engines, game("human", 2600, 2600)] }])).toEqual([
      "human 15",
    ]);
  });

  it("leaves out youth events but keeps rating sections", () => {
    const names = [
      "World Youth Championship U16",
      "European Junior Championship 2026",
      "Kazakhstan Girls Under 12",
      "National Scholastic Finals",
      "Asian Cadets U-14 Open",
      "Chicago Open U2000",
      "Tata Steel Masters",
    ];
    const rounds = names.map((name) => ({ round: { ...round(name, "Round 1", 3), eventName: name }, games: [game(name)] }));
    expect(order(rounds)).toEqual(["Chicago Open U2000 10", "Tata Steel Masters 10"]);
  });

  it("leaves out games the site already holds", () => {
    expect(order([{ round: round("open", "Round 1", 3), games: [game("a"), game("b")] }], ["a"])).toEqual(["b 10"]);
  });
});
