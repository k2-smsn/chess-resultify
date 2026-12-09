import { describe, expect, it } from "vitest";
import { scoreGame } from "../scripts/lib/score.ts";
import type { Moment, MomentKind } from "../scripts/lib/types.ts";

function moments(...kinds: MomentKind[]): Moment[] {
  const evaluation = { cp: 0, mate: null, best: null };
  return kinds.map((kind, index) => ({
    kind,
    ply: index + 1,
    side: "white",
    san: "e4",
    uci: "e2e4",
    before: evaluation,
    after: evaluation,
    clock: null,
  }));
}

describe("scoreGame", () => {
  it("leaves a quiet draw grey", () => {
    expect(scoreGame([], "1/2-1/2")).toBe("grey");
  });

  it("raises a decisive game with one blunder to blue", () => {
    expect(scoreGame(moments("blunder"), "1-0")).toBe("blue");
  });

  it("gives a draw with a blunder on each side and time trouble green", () => {
    expect(scoreGame(moments("time-trouble", "blunder", "blunder"), "1/2-1/2")).toBe("green");
  });

  it("gives a decisive fight with turning points, a blunder and time trouble gold", () => {
    expect(scoreGame(moments("turning-point", "turning-point", "blunder", "time-trouble"), "0-1")).toBe("gold");
  });

  it("counts at most two moments of one kind", () => {
    expect(scoreGame(moments("only-move", "only-move", "only-move", "only-move", "only-move"), "1/2-1/2")).toBe("blue");
  });
});
