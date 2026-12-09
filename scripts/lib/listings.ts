// LISTINGS
// Builds the event files and the Home index from the stored games. They are rebuilt in full on each run, so they
// always agree with the stored batches. Only games with written text are listed, because a row shows its verdict.

import type { EventSummary, Game, GameRow, Index } from "../../shared/types.ts";

export interface Listings {
  events: EventSummary[];
  index: Index;
}

export function buildListings(games: Game[], now: Date): Listings {
  const rows = sortNewestFirst(games.filter(hasText).map(toRow));
  return {
    events: groupByEvent(rows),
    index: { updatedAt: now.toISOString(), games: rows },
  };
}

function hasText(game: Game): boolean {
  return game.verdict !== "";
}

function toRow(game: Game): GameRow {
  return {
    id: game.id,
    eventId: game.eventId,
    eventName: game.eventName,
    date: game.date,
    stage: game.stage,
    white: game.white,
    black: game.black,
    result: game.result,
    timeControl: game.timeControl,
    tier: game.tier,
    verdict: game.verdict,
  };
}

// Newest day first. Within a day, games of one event stay together, in stage order such as Round 2 before Round 10.
function sortNewestFirst(rows: GameRow[]): GameRow[] {
  return [...rows].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      a.eventName.localeCompare(b.eventName) ||
      a.stage.localeCompare(b.stage, "en", { numeric: true }),
  );
}

// Lichess ignores the slug in a broadcast link, so `-` stands in for it.
function groupByEvent(rows: GameRow[]): EventSummary[] {
  const events = new Map<string, EventSummary>();
  for (const row of rows) {
    const event = events.get(row.eventId) ?? {
      id: row.eventId,
      name: row.eventName,
      url: `https://lichess.org/broadcast/-/${row.eventId}`,
      games: [],
    };
    events.set(row.eventId, { ...event, games: [...event.games, row] });
  }
  return [...events.values()];
}

