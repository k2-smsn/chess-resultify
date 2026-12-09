// SECOND-BEST EVALUATIONS
// For each only-move candidate, searches the position again with the move played left out. The gap between the
// two searches tells whether the move was the only good one. Results are cached in
// `data/evals/{gameId}.second.json`, keyed by ply, so later runs search only candidates they have not seen.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ENGINE_DEPTH, EVALS_DIR } from "../config.ts";
import type { Engine } from "./engine.ts";
import { listOnlyMoveCandidates, otherMoves } from "./only-move-candidates.ts";
import { positionAfter } from "./moment.ts";
import type { AnalysedGame, Evaluation, SecondBest } from "./types.ts";

// The cached file. `depth` records the search depth, so a change of `ENGINE_DEPTH` leads to fresh searches.
interface SecondBestFile {
  depth: number;
  evals: SecondBest;
}

export async function loadSecondBest(game: AnalysedGame, bookPlies: number, engine: Engine): Promise<SecondBest> {
  const candidates = listOnlyMoveCandidates(game, bookPlies);
  const cached = await readCache(game.id);
  const fresh = await searchMissing(game, candidates, cached, engine);
  await writeCacheWhenNew(game.id, { ...cached, ...fresh }, fresh);
  return pickPlies({ ...cached, ...fresh }, candidates);
}

async function searchMissing(
  game: AnalysedGame,
  candidates: number[],
  cached: SecondBest,
  engine: Engine,
): Promise<SecondBest> {
  const missing = candidates.filter((ply) => cached[ply] === undefined);
  if (missing.length > 0) console.log(`  Checking ${missing.length} possible only moves of ${game.id}.`);
  const fresh: SecondBest = {};
  for (const ply of missing) fresh[ply] = await searchWithout(game, ply, engine);
  return fresh;
}

function searchWithout(game: AnalysedGame, ply: number, engine: Engine): Promise<Evaluation> {
  return engine.evaluate(positionAfter(game, ply - 1), otherMoves(game, ply));
}

function pickPlies(evals: SecondBest, plies: number[]): SecondBest {
  return Object.fromEntries(plies.map((ply) => [ply, evals[ply]!]));
}

function cachePath(gameId: string): string {
  return join(EVALS_DIR, `${gameId}.second.json`);
}

// A missing file, or one made at another depth, counts as an empty cache.
async function readCache(gameId: string): Promise<SecondBest> {
  try {
    const file = JSON.parse(await readFile(cachePath(gameId), "utf8")) as SecondBestFile;
    return file.depth === ENGINE_DEPTH ? file.evals : {};
  } catch {
    return {};
  }
}

// One evaluation per line keeps the committed files easy to read and to compare.
async function writeCacheWhenNew(gameId: string, evals: SecondBest, fresh: SecondBest): Promise<void> {
  if (Object.keys(fresh).length === 0) return;
  await mkdir(EVALS_DIR, { recursive: true });
  const lines = Object.entries(evals).map(([ply, evaluation]) => `    "${ply}": ${JSON.stringify(evaluation)}`);
  await writeFile(cachePath(gameId), `{\n  "depth": ${ENGINE_DEPTH},\n  "evals": {\n${lines.join(",\n")}\n  }\n}\n`);
}
