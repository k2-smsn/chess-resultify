// PRERENDER
// Runs after `vite build`. Writes `dist/game/{id}.html` and `dist/event/{id}.html` for every game on the board and
// every event, each a copy of the built `index.html` with its own title and description. The host serves such a
// file at `/game/{id}` before it falls back to `index.html`, so a shared link shows the game's result and verdict.
// The app then starts as usual on top of the page. A file named after the id, not a folder with its own
// `index.html`, is what both hosts serve at a path without a trailing slash: `vite preview` tries `{path}.html`,
// and Vercel does with `cleanUrls`.

import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { eventTitle, gameTitle } from "../shared/titles.ts";
import type { EventSummary, GameRow, Index } from "../shared/types.ts";
import { withHead, type PageHead } from "./lib/page-head.ts";

const DIST_DIR = "dist";
const CONTENT_DIR = join(DIST_DIR, "content");

// A page to write: its file under `dist` and its head.
interface Page {
  file: string;
  head: PageHead;
}

async function prerender(): Promise<void> {
  const template = await readFile(join(DIST_DIR, "index.html"), "utf8");
  const games = gamePages(await readIndex());
  const events = eventPages(await readEvents());
  for (const page of [...games, ...events]) await writePage(page, template);
  console.log(`Prerendered ${games.length} game pages and ${events.length} event pages.`);
}

// Before the first content run there is no index yet, and the site has no game pages to write.
async function readIndex(): Promise<GameRow[]> {
  const text = await readFile(join(CONTENT_DIR, "index.json"), "utf8").catch(() => null);
  return text === null ? [] : (JSON.parse(text) as Index).games;
}

async function readEvents(): Promise<EventSummary[]> {
  const dir = join(CONTENT_DIR, "events");
  const names = await readdir(dir).catch(() => []);
  const files = names.filter((name) => name.endsWith(".json")).map((name) => join(dir, name));
  return Promise.all(files.map(async (path) => JSON.parse(await readFile(path, "utf8")) as EventSummary));
}

function gamePages(games: GameRow[]): Page[] {
  return games.map((game) => ({
    file: pageFile("game", game.id),
    head: { title: gameTitle(game), description: game.verdict },
  }));
}

function eventPages(events: EventSummary[]): Page[] {
  return events.map((event) => ({
    file: pageFile("event", event.id),
    head: {
      title: eventTitle(event.name),
      description: `Results from ${event.name}, each game with a short summary and a must-read score.`,
    },
  }));
}

// Lichess ids are letters and digits. Anything else could write outside the page's folder, so it stops the build.
function pageFile(kind: string, id: string): string {
  if (!/^[A-Za-z0-9]+$/.test(id)) throw new Error(`Unexpected ${kind} id: ${id}`);
  return join(DIST_DIR, kind, `${id}.html`);
}

async function writePage(page: Page, template: string): Promise<void> {
  await mkdir(dirname(page.file), { recursive: true });
  await writeFile(page.file, withHead(template, page.head));
}

await prerender();
