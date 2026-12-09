import { describe, expect, it } from "vitest";
import { readTimeControl } from "../scripts/lib/time-control.ts";
import type { RoundRef } from "../scripts/lib/types.ts";
import { loadFixtureGame } from "./fixtures/games.ts";

function round(name: string, fideTimeControl: string, eventName = "Test Open"): RoundRef {
  return { id: "r", name, url: "", eventId: "e", eventName, eventTier: 3, fideTimeControl, finishedAt: null };
}

describe("readTimeControl", () => {
  const game = loadFixtureGame("AiVxfFne");

  it("maps the FIDE time control of the event", () => {
    expect(readTimeControl(round("Round 5", "standard"), game)).toBe("classical");
    expect(readTimeControl(round("Round 5", "rapid"), game)).toBe("rapid");
    expect(readTimeControl(round("Round 5", "blitz"), game)).toBe("blitz");
  });

  it("lets the round name override the event for tiebreaks", () => {
    expect(readTimeControl(round("Tiebreaks | Rapid | Game 1", "standard"), game)).toBe("rapid");
    expect(readTimeControl(round("Tiebreaks | Blitz | Game 2", "standard"), game)).toBe("blitz");
    expect(readTimeControl(round("Tiebreaks | Armageddon", "standard"), game)).toBe("armageddon");
  });

  it("reads the PGN clock when the event gives no time control", () => {
    expect(readTimeControl(round("Round 1", ""), { ...game, timeControl: "180+2" })).toBe("blitz");
    expect(readTimeControl(round("Round 1", ""), { ...game, timeControl: "900+10" })).toBe("rapid");
    expect(readTimeControl(round("Round 1", ""), { ...game, timeControl: "5400+30" })).toBe("classical");
  });

  it("falls back to classical", () => {
    expect(readTimeControl(round("Round 1", ""), game)).toBe("classical");
  });
});
