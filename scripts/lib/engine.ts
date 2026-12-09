// CHESS ENGINE
// Evaluates positions with Stockfish. One engine process serves every position of the run. It starts on the first
// position, so a run that finds every game already cached never starts it, and a process that died is replaced on
// the next position.

import { createRequire } from "node:module";
import { ENGINE_DEPTH, ENGINE_HASH_MB, ENGINE_THREADS, ENGINE_TIMEOUT_MS } from "../config.ts";
import { readEvaluation } from "./uci-evaluation.ts";
import { UciProcess, type EngineCommand } from "./uci.ts";
import type { Evaluation } from "./types.ts";

export class Engine {
  private process: UciProcess | null = null;

  async evaluate(fen: string): Promise<Evaluation> {
    const engine = await this.running();
    engine.send(`position fen ${fen}`);
    const lines = await engine.request(`go depth ${ENGINE_DEPTH}`, "bestmove");
    return readEvaluation(lines, fen);
  }

  close(): void {
    this.process?.close();
    this.process = null;
  }

  private async running(): Promise<UciProcess> {
    if (!this.process?.alive) this.process = await startEngine();
    return this.process;
  }
}

async function startEngine(): Promise<UciProcess> {
  const engine = new UciProcess(engineCommand(), ENGINE_TIMEOUT_MS);
  await engine.request("uci", "uciok");
  engine.send(`setoption name Threads value ${ENGINE_THREADS}`);
  engine.send(`setoption name Hash value ${ENGINE_HASH_MB}`);
  await engine.request("isready", "readyok");
  return engine;
}

// `STOCKFISH_PATH` names a native Stockfish binary, as installed on the build server. Without it the run falls
// back to the Stockfish package from npm.
function engineCommand(): EngineCommand {
  const path = process.env.STOCKFISH_PATH;
  return path ? { program: path, args: [] } : npmStockfishCommand();
}

// NPM STOCKFISH
// The WebAssembly build of Stockfish from the `stockfish` package, run by Node itself. It needs no download besides
// `npm install`, but it is slower than a native binary and makes the install heavy.
function npmStockfishCommand(): EngineCommand {
  const require = createRequire(import.meta.url);
  return { program: process.execPath, args: [require.resolve("stockfish/bin/stockfish-19.js")] };
}
