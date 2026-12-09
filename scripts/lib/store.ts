// CONTENT STORE
// Writes the JSON files the site reads to `public/content`.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Game } from "../../shared/types.ts";
import { CONTENT_DIR } from "../config.ts";

const GAMES_DIR = join(CONTENT_DIR, "games");

// Each game lives in `games/{gameId}.json`.
export async function writeGameFile(game: Game): Promise<void> {
  await mkdir(GAMES_DIR, { recursive: true });
  await writeFile(join(GAMES_DIR, `${game.id}.json`), `${JSON.stringify(game, null, 2)}\n`);
}
