// GAME EVALUATIONS
// Gives the engine's evaluation of every position of a game: the start position, then the position after each ply.
// Results are cached in `data/evals/{gameId}.json`, so a game is analysed once and later runs read the file.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DEFAULT_POSITION } from "chess.js";
import { ENGINE_DEPTH, EVALS_DIR } from "../config.ts";
import type { Engine } from "./engine.ts";
import type { Evaluation, ParsedGame } from "./types.ts";

// The cached file. `depth` records the search depth, so a change of `ENGINE_DEPTH` leads to a fresh analysis.
interface EvalsFile {
  depth: number;
  evals: Evaluation[];
}

export async function loadEvaluations(game: ParsedGame, engine: Engine): Promise<Evaluation[]> {
  const positions = listPositions(game);
  const cached = await readCache(game.id, positions.length);
  return cached ?? analyseAndCache(game.id, positions, engine);
}

async function analyseAndCache(gameId: string, positions: string[], engine: Engine): Promise<Evaluation[]> {
  console.log(`  Analysing ${gameId}: ${positions.length} positions at depth ${ENGINE_DEPTH}.`);
  const evals = await analysePositions(positions, engine);
  await writeCache(gameId, evals);
  return evals;
}

function listPositions(game: ParsedGame): string[] {
  return [DEFAULT_POSITION, ...game.plies.map((ply) => ply.fen)];
}

// Positions are analysed one after another, because the engine searches one position at a time.
async function analysePositions(positions: string[], engine: Engine): Promise<Evaluation[]> {
  const evals: Evaluation[] = [];
  for (const fen of positions) evals.push(await engine.evaluate(fen));
  return evals;
}

function cachePath(gameId: string): string {
  return join(EVALS_DIR, `${gameId}.json`);
}

// A missing file, or one made at another depth or for a different number of positions, counts as no cache.
async function readCache(gameId: string, positionCount: number): Promise<Evaluation[] | null> {
  const file = await readCacheFile(gameId);
  const fits = file !== null && file.depth === ENGINE_DEPTH && file.evals.length === positionCount;
  return fits ? file.evals : null;
}

async function readCacheFile(gameId: string): Promise<EvalsFile | null> {
  try {
    return JSON.parse(await readFile(cachePath(gameId), "utf8")) as EvalsFile;
  } catch {
    return null;
  }
}

// One evaluation per line keeps the committed files easy to read and to compare.
async function writeCache(gameId: string, evals: Evaluation[]): Promise<void> {
  await mkdir(EVALS_DIR, { recursive: true });
  const lines = evals.map((evaluation) => `    ${JSON.stringify(evaluation)}`).join(",\n");
  await writeFile(cachePath(gameId), `{\n  "depth": ${ENGINE_DEPTH},\n  "evals": [\n${lines}\n  ]\n}\n`);
}
