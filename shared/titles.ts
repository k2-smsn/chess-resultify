// PAGE TITLES
// The browser tab title of each page. The site sets it while a page is shown, and the prerender script writes the
// same text into each page's source, so links shared elsewhere show it too.

import { resultLabel, shortName } from "./labels.ts";
import type { GameRow } from "./types.ts";

export const SITE_TITLE = "Resultify: chess results you can read in two minutes";
const SITE_NAME = "Resultify";

// A game reads "0–1 Gukesh D vs Sindarov · Resultify".
export function gameTitle(game: Pick<GameRow, "result" | "white" | "black">): string {
  return pageTitle(`${resultLabel(game.result)} ${shortName(game.white)} vs ${shortName(game.black)}`);
}

export function eventTitle(eventName: string): string {
  return pageTitle(eventName);
}

export function pageTitle(name: string): string {
  return `${name} · ${SITE_NAME}`;
}
