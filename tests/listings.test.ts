import { describe, expect, it } from "vitest";
import type { Game } from "../shared/types.ts";
import { buildListings } from "../scripts/lib/listings.ts";
import { loadFixtureSummary } from "./fixtures/summaries.ts";

const base = loadFixtureSummary("AiVxfFne").game;

function game(id: string, eventId: string, date: string, stage: string, verdict = "A real fight."): Game {
  return { ...base, id, eventId, eventName: `Event ${eventId}`, date, stage, verdict };
}

const NOW = new Date("2026-12-09T06:00:00Z");

describe("buildListings", () => {
  it("lists games with text newest first, grouped by event and in stage order within a day", () => {
    const { index } = buildListings(
      [
        game("a", "x", "2026-12-07", "Round 10"),
        game("b", "x", "2026-12-07", "Round 2"),
        game("c", "y", "2026-12-08", "Final"),
        game("d", "x", "2026-12-08", "Round 11", ""),
      ],
      NOW,
    );
    expect(index.games.map((row) => row.id)).toEqual(["c", "b", "a"]);
    expect(index.updatedAt).toBe("2026-12-09T06:00:00.000Z");
  });

  it("groups the rows of each event under it", () => {
    const { events } = buildListings([game("new", "x", "2026-11-09", "Round 2"), game("old", "x", "2026-11-08", "Round 1")], NOW);
    expect(events).toEqual([
      expect.objectContaining({ id: "x", name: "Event x", url: "https://lichess.org/broadcast/-/x" }),
    ]);
    expect(events[0]!.games.map((row) => row.id)).toEqual(["new", "old"]);
  });
});
