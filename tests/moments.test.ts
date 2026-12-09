import { describe, expect, it } from "vitest";
import { findMoments } from "../scripts/lib/moments.ts";
import type { Moment } from "../scripts/lib/types.ts";
import { buildGame, cp, loadFixtureGame, mate } from "./fixtures/games.ts";

// Each moment as its kind and ply, such as "blunder 63", which keeps the expectations short.
function summarise(moments: Moment[]): string[] {
  return moments.map((moment) => `${moment.kind} ${moment.ply}`);
}

describe("findMoments", () => {
  it("finds the decisive errors of World Championship 2026 Game 12", () => {
    const moments = findMoments(loadFixtureGame("AiVxfFne"), {});
    expect(summarise(moments)).toEqual([
      "turning-point 53",
      "turning-point 54",
      "blunder 63",
      "time-trouble 63",
    ]);
    expect(moments.find((moment) => moment.kind === "blunder")).toMatchObject({ san: "Qg2", side: "white" });
  });

  it("finds both blunders of a drawn game and the time trouble that came before them", () => {
    const moments = findMoments(loadFixtureGame("RIDEDjI0"), {});
    expect(summarise(moments)).toEqual(["time-trouble 52", "blunder 67", "blunder 68"]);
    expect(moments.map((moment) => moment.san)).toEqual(["Bxf3", "b4", "a2"]);
  });

  it("finds a queen sacrifice and the blunder of taking it", () => {
    const game = buildGame(
      "1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5#",
      "1-0",
      [cp(30), cp(30), cp(30), cp(30), cp(40), cp(40), cp(50), cp(60), cp(150), cp(150), mate(2), mate(1), mate(1), mate(0)],
    );
    expect(summarise(findMoments(game, {}))).toEqual(["sacrifice 9", "blunder 10"]);
  });

  it("finds an only move when every other move loses, and not when another move holds", () => {
    const moments = findMoments(loadFixtureGame("AiVxfFne"), { 41: cp(-600), 43: cp(-50) });
    expect(summarise(moments.filter((moment) => moment.kind === "only-move"))).toEqual(["only-move 41"]);
  });

  it("finds nothing in a quiet game", () => {
    const game = buildGame("1. e4 e5 2. Nf3 Nc6", "1/2-1/2", [cp(30), cp(30), cp(25), cp(30), cp(28)]);
    expect(findMoments(game, {})).toEqual([]);
  });
});
