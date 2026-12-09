// RESULT LABELS
// The result and player names as a reader sees them. The site and the prerender script share them, so a page
// title reads the same in the page source and in the browser tab.

import type { Player, Result } from "./types.ts";

const RESULT_LABELS: Record<Result, string> = { "1-0": "1–0", "0-1": "0–1", "1/2-1/2": "½–½" };

export function resultLabel(result: Result): string {
  return RESULT_LABELS[result];
}

// Broadcasts often write "Surname, Given name". The surname alone keeps a row short.
export function shortName(player: Player): string {
  return player.name.split(",")[0]!.trim();
}
