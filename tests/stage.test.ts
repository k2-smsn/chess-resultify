import { describe, expect, it } from "vitest";
import { toStage } from "../scripts/lib/stage.ts";

// Round names as real Lichess broadcasts write them.
describe("toStage", () => {
  it.each([
    ["Round 5", "Round 5"],
    ["Round 12", "Round 12"],
    ["Game 12", "Game 12"],
    ["Round 1 | Game 2", "Round 1, G2"],
    ["Round 1 | Tiebreaks", "Round 1, Tiebreaks"],
    ["Round of 16 | Game 1", "Round of 16, G1"],
    ["Quarterfinals | Game 2", "Quarterfinal, G2"],
    ["Semifinals | Tiebreaks", "Semifinal, Tiebreaks"],
    ["Finals | Game 1", "Final, G1"],
    ["Tiebreaks | Rapid | Game 1", "Tiebreaks, Rapid, G1"],
    ["Tiebreaks | Armageddon", "Tiebreaks, Armageddon"],
    ["Ottavi Round 1", "Round of 16, G1"],
    ["Quarti Spareggi", "Quarterfinal, Tiebreaks"],
    ["Semifinale Round 2", "Semifinal, G2"],
    ["Finale Round 1", "Final, G1"],
    ["Final", "Final"],
    ["Semifinal 2", "Semifinal 2"],
  ])("labels %s as %s", (name, stage) => {
    expect(toStage(name)).toBe(stage);
  });

  it.each(["Day 3", "Group A | Round 2", "7", ""])("shows the unrecognised name %j as it is", (name) => {
    expect(toStage(name)).toBe(name);
  });
});
