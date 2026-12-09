import { describe, expect, it } from "vitest";
import type { GameRow } from "../shared/types.ts";
import { groupByDay, groupByStage } from "../src/lib/group-rows.ts";
import { resultLabel, shortName } from "../shared/labels.ts";
import { dayLabel, timeControlTag, winnerOf } from "../src/lib/labels.ts";

function row(id: string, date: string, stage: string): GameRow {
  return {
    id,
    eventId: "e",
    eventName: "Event",
    date,
    stage,
    white: { name: "White" },
    black: { name: "Black" },
    result: "1-0",
    timeControl: "classical",
    tier: "blue",
    verdict: "A game.",
  };
}

const TODAY = new Date("2026-12-09T06:00:00Z");

describe("groupByDay", () => {
  it("groups rows by day in the order they come", () => {
    const groups = groupByDay([row("a", "2026-12-08", "Round 2"), row("b", "2026-12-08", "Round 1"), row("c", "2026-12-07", "Round 1")], TODAY);
    expect(groups.map((group) => [group.label, group.rows.map((r) => r.id)])).toEqual([
      ["Tue 8 Dec", ["a", "b"]],
      ["Mon 7 Dec", ["c"]],
    ]);
  });
});

describe("groupByStage", () => {
  it("puts the final first, then tiebreaks, the knockout stages and rounds from the highest down", () => {
    const groups = groupByStage([
      row("r2", "2026-12-01", "Round 2"),
      row("qf", "2026-12-03", "Quarterfinal, G1"),
      row("r10", "2026-12-02", "Round 10"),
      row("f1", "2026-12-05", "Final, G1"),
      row("tb", "2026-12-04", "Tiebreaks"),
      row("f2", "2026-12-06", "Final, G2"),
      row("sf", "2026-12-04", "Semifinal 2"),
      row("odd", "2026-12-01", "Day 3"),
    ]);
    expect(groups.map((group) => [group.label, group.rows.map((r) => r.id)])).toEqual([
      ["Final", ["f2", "f1"]],
      ["Tiebreaks", ["tb"]],
      ["Semifinal 2", ["sf"]],
      ["Quarterfinal", ["qf"]],
      ["Round 10", ["r10"]],
      ["Round 2", ["r2"]],
      ["Day 3", ["odd"]],
    ]);
  });
});

describe("labels", () => {
  it("writes results with real dashes and a half for a draw", () => {
    expect([resultLabel("1-0"), resultLabel("0-1"), resultLabel("1/2-1/2")]).toEqual(["1–0", "0–1", "½–½"]);
  });

  it("finds the winner", () => {
    expect([winnerOf("1-0"), winnerOf("0-1"), winnerOf("1/2-1/2")]).toEqual(["white", "black", null]);
  });

  it("keeps the surname of a comma name", () => {
    expect(shortName({ name: "Sindarov, Javokhir" })).toBe("Sindarov");
    expect(shortName({ name: "Gukesh D" })).toBe("Gukesh D");
  });

  it("tags only games that are not classical", () => {
    expect(timeControlTag("classical")).toBeNull();
    expect(timeControlTag("armageddon")).toBe("(armageddon)");
  });

  it("adds the year only for another year", () => {
    expect(dayLabel("2026-11-11", TODAY)).toBe("Wed 11 Nov");
    expect(dayLabel("2025-12-31", TODAY)).toBe("Wed 31 Dec 2025");
  });
});
