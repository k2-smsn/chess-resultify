// CHESS ENGINE
// Evaluates positions with Stockfish. One engine process serves every position of the run. It starts on the first
// position, so a run that finds every game already cached never starts it, and a process that died is replaced on
// the next position.

import { ENGINE_DEPTH, ENGINE_HASH_MB, ENGINE_THREADS, ENGINE_TIMEOUT_MS } from "../config.ts";
import { readEvaluation } from "./uci-evaluation.ts";
import { UciProcess, type EngineCommand } from "./uci.ts";
import type { Evaluation } from "./types.ts";

export class Engine {
  private process: UciProcess | null = null;

  // With `searchMoves`, given in UCI notation, the engine considers only those moves of the position.
  async evaluate(fen: string, searchMoves: string[] = []): Promise<Evaluation> {
    const engine = await this.running();
    engine.send(`position fen ${fen}`);
    const lines = await engine.request(goCommand(searchMoves), "bestmove");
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

function goCommand(searchMoves: string[]): string {
  const limit = searchMoves.length > 0 ? ` searchmoves ${searchMoves.join(" ")}` : "";
  return `go depth ${ENGINE_DEPTH}${limit}`;
}

async function startEngine(): Promise<UciProcess> {
  const engine = new UciProcess(engineCommand(), ENGINE_TIMEOUT_MS);
  await engine.request("uci", "uciok");
  engine.send(`setoption name Threads value ${ENGINE_THREADS}`);
  engine.send(`setoption name Hash value ${ENGINE_HASH_MB}`);
  await engine.request("isready", "readyok");
  return engine;
}

// `STOCKFISH_PATH` names a native Stockfish binary, such as the one installed on the build server.
function engineCommand(): EngineCommand {
  const path = process.env.STOCKFISH_PATH;
  if (!path) throw new Error("STOCKFISH_PATH is not set. Point it to a Stockfish binary.");
  return { program: path, args: [] };
}
