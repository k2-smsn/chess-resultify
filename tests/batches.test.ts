import { describe, expect, it } from "vitest";
import { addBatch, NO_BATCHES, newRoundsSince, storedIds, type Batches } from "../scripts/lib/batches.ts";

function batch(day: number, ...gameIds: string[]) {
  return { ranAt: `2026-12-0${day}T06:00:00.000Z`, gameIds };
}

describe("addBatch", () => {
  it("keeps the last 7 daily batches and expires the games of the oldest", () => {
    let batches: Batches = NO_BATCHES;
    for (let day = 1; day <= 7; day++) batches = addBatch(batches, "daily", batch(day, `d${day}`)).batches;
    const added = addBatch(batches, "daily", batch(8, "d8"));
    expect(added.expired).toEqual(["d1"]);
    expect(added.batches.daily.map((kept) => kept.gameIds[0])).toEqual(["d2", "d3", "d4", "d5", "d6", "d7", "d8"]);
  });

  it("keeps manual batches in their own queue of 3", () => {
    let batches = addBatch(NO_BATCHES, "daily", batch(1, "d1")).batches;
    for (let day = 1; day <= 3; day++) batches = addBatch(batches, "manual", batch(day, `m${day}`)).batches;
    const added = addBatch(batches, "manual", batch(4, "m4", "m5"));
    expect(added.expired).toEqual(["m1"]);
    expect([...storedIds(added.batches)]).toEqual(["d1", "m2", "m3", "m4", "m5"]);
  });

  it("adds no batch for a run that stored nothing", () => {
    expect(addBatch(NO_BATCHES, "daily", batch(1))).toEqual({ batches: NO_BATCHES, expired: [] });
  });
});

describe("newRoundsSince", () => {
  it("starts at the last run, or 24 hours back before the first run", () => {
    const now = Date.parse("2026-12-09T06:00:00Z");
    expect(newRoundsSince({ ...NO_BATCHES, lastRunAt: "2026-12-08T06:00:00.000Z" }, now)).toBe(now - 86_400_000);
    expect(newRoundsSince(NO_BATCHES, now)).toBe(now - 86_400_000);
  });
});
