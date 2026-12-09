// LABELS
// The words and marks a result row shows for the facts in the content files.

import type { Player, Result, Tier, TimeControl } from "../../shared/types.ts";

// The meter's word and its number of lit bars, from one to four. The word carries the meaning, so colour is never
// the only signal.
export const TIER_WORDS: Record<Tier, string> = {
  grey: "Skip",
  blue: "Solid",
  green: "Interesting",
  gold: "Must read",
};

export const TIER_BARS: Record<Tier, number> = { grey: 1, blue: 2, green: 3, gold: 4 };

const RESULT_LABELS: Record<Result, string> = { "1-0": "1–0", "0-1": "0–1", "1/2-1/2": "½–½" };

export function resultLabel(result: Result): string {
  return RESULT_LABELS[result];
}

// The side that won, or null for a draw.
export function winnerOf(result: Result): "white" | "black" | null {
  if (result === "1-0") return "white";
  if (result === "0-1") return "black";
  return null;
}

// Broadcasts often write "Surname, Given name". The surname alone keeps a row short.
export function shortName(player: Player): string {
  return player.name.split(",")[0]!.trim();
}

// Classical is the default and gets no tag, so only rapid, blitz and armageddon games are marked.
export function timeControlTag(timeControl: TimeControl): string | null {
  return timeControl === "classical" ? null : `(${timeControl})`;
}

// A game date such as `2026-11-11` reads "Wed 11 Nov", with the year added when it is not the current year. Dates
// are UTC days, as the pipeline writes them. The label is joined from its parts, because browsers punctuate a full
// date differently.
export function dayLabel(date: string, today: Date): string {
  const day = new Date(`${date}T00:00:00Z`);
  const sameYear = day.getUTCFullYear() === today.getUTCFullYear();
  return DAY_FORMAT.formatToParts(day)
    .filter((part) => part.type !== "literal" && (part.type !== "year" || !sameYear))
    .map((part) => part.value)
    .join(" ");
}

const DAY_FORMAT = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
