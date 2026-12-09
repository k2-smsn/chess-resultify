// CONTENT STORE
// Reads and writes the files the site reads in `public/content`: one file per game in `games/{gameId}.json`, one
// per event in `events/{eventId}.json`, and the Home board in `index.json`. The batch record in `data/batches.json`
// decides which games the site holds. A game that expires loses its content file and its engine caches.

import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Game } from "../../shared/types.ts";
import { BATCHES_FILE, CONTENT_DIR, EVALS_DIR } from "../config.ts";
import { addBatch, NO_BATCHES, storedIds, type Batch, type Batches, type RunKind } from "./batches.ts";
import { buildListings } from "./listings.ts";

const GAMES_DIR = join(CONTENT_DIR, "games");
const EVENTS_DIR = join(CONTENT_DIR, "events");

// What a run stores: its games, whether it was scheduled or manual, when it started, and whether it looked at all
// the new rounds. Only a run that did moves the start of the next run's window.
export interface RunRecord {
  kind: RunKind;
  ranAt: Date;
  games: Game[];
  movesWindow: boolean;
}

export async function readBatches(): Promise<Batches> {
  const text = await readFile(BATCHES_FILE, "utf8").catch(() => null);
  return text === null ? NO_BATCHES : (JSON.parse(text) as Batches);
}

export async function storeRun(batches: Batches, run: RunRecord): Promise<void> {
  for (const game of run.games) await writeGameFile(game);
  const added = addBatch(batches, run.kind, toBatch(run));
  const next = moveWindow(added.batches, run);
  await deleteGames(added.expired);
  await writeListings(next, run.ranAt);
  await writeJson(BATCHES_FILE, next);
}

function toBatch(run: RunRecord): Batch {
  return { ranAt: run.ranAt.toISOString(), gameIds: run.games.map((game) => game.id) };
}

function moveWindow(batches: Batches, run: RunRecord): Batches {
  return run.movesWindow ? { ...batches, lastRunAt: run.ranAt.toISOString() } : batches;
}

// A run with `--no-ai` writes facts-only game files and leaves the batches and listings alone.
export async function writeGameFile(game: Game): Promise<void> {
  await writeJson(join(GAMES_DIR, `${game.id}.json`), game);
}

async function deleteGames(gameIds: string[]): Promise<void> {
  for (const id of gameIds) {
    await rm(join(GAMES_DIR, `${id}.json`), { force: true });
    await rm(join(EVALS_DIR, `${id}.json`), { force: true });
    await rm(join(EVALS_DIR, `${id}.second.json`), { force: true });
  }
}

// Rebuilds every event file and the index from the stored games, and deletes event files with no games left.
async function writeListings(batches: Batches, now: Date): Promise<void> {
  const { events, index } = buildListings(await readGames(storedIds(batches)), now);
  await deleteEventFiles();
  for (const event of events) await writeJson(join(EVENTS_DIR, `${event.id}.json`), event);
  await writeJson(join(CONTENT_DIR, "index.json"), index);
}

async function readGames(ids: Set<string>): Promise<Game[]> {
  const files = [...ids].map((id) => join(GAMES_DIR, `${id}.json`));
  return Promise.all(files.map(async (path) => JSON.parse(await readFile(path, "utf8")) as Game));
}

async function deleteEventFiles(): Promise<void> {
  const names = await readdir(EVENTS_DIR).catch(() => []);
  for (const name of names) await rm(join(EVENTS_DIR, name), { force: true });
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await mkdir(join(path, ".."), { recursive: true });
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}
