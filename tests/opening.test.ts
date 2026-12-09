import { describe, expect, it } from "vitest";
import { findOpening, type PositionLookup } from "../scripts/lib/opening.ts";
import { loadFixtureGame } from "./fixtures/games.ts";

// A masters database that knows the first `depth` plies of every game, and names each position by its ply count.
function bookOf(depth: number, lookups: number[] = []): PositionLookup {
  return async (moves) => {
    lookups.push(moves.length);
    return { games: moves.length <= depth ? 10 : 0, name: `Line ${moves.length}` };
  };
}

describe("findOpening", () => {
  it("finds how many plies stayed in theory with few lookups", async () => {
    const lookups: number[] = [];
    const opening = await findOpening(loadFixtureGame("AiVxfFne"), bookOf(14, lookups));
    expect(opening).toEqual({ name: "Petrov's Defense: Nimzowitsch Attack", eco: "C42", bookPlies: 14 });
    expect(lookups.length).toBeLessThanOrEqual(6);
  });

  it("uses the database name when the PGN has no opening header", async () => {
    const game = { ...loadFixtureGame("AiVxfFne"), opening: "" };
    expect((await findOpening(game, bookOf(9))).name).toBe("Line 9");
  });

  it("gives zero plies when the first move is not in theory", async () => {
    expect((await findOpening(loadFixtureGame("AiVxfFne"), bookOf(0))).bookPlies).toBe(0);
  });

  it("looks no deeper than the theory limit", async () => {
    const game = loadFixtureGame("AiVxfFne");
    expect((await findOpening(game, bookOf(500))).bookPlies).toBe(40);
  });
});
