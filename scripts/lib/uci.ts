// UCI PROCESS
// One chess engine process spoken to over the UCI protocol: commands go to its stdin, and its answers are read
// from stdout one line at a time.

import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { createInterface } from "node:readline";

// The program to start and its arguments, such as a native Stockfish binary with no arguments.
export interface EngineCommand {
  program: string;
  args: string[];
}

// The lines a command is still waiting for. It ends at the first line that starts with `until`.
interface Waiter {
  until: string;
  lines: string[];
  resolve: (lines: string[]) => void;
  reject: (error: Error) => void;
  timer: NodeJS.Timeout;
}

export class UciProcess {
  private readonly child: ChildProcessWithoutNullStreams;
  private waiter: Waiter | null = null;
  private exited = false;

  constructor(command: EngineCommand, private readonly timeoutMs: number) {
    this.child = spawn(command.program, command.args);
    createInterface({ input: this.child.stdout }).on("line", (line) => this.receive(line));
    this.child.on("error", (error) => this.fail(new Error(`The engine could not start: ${error.message}`)));
    this.child.on("exit", (code) => this.fail(new Error(`The engine stopped with code ${code}.`)));
  }

  get alive(): boolean {
    return !this.exited;
  }

  send(command: string): void {
    this.child.stdin.write(`${command}\n`);
  }

  // Sends a command and gives every line the engine prints up to and including the first one that starts with
  // `until`. A command that takes longer than the timeout ends the process.
  request(command: string, until: string): Promise<string[]> {
    const answer = this.waitFor(until);
    this.send(command);
    return answer;
  }

  close(): void {
    if (this.exited) return;
    this.send("quit");
    this.child.stdin.end();
  }

  private waitFor(until: string): Promise<string[]> {
    if (this.exited) return Promise.reject(new Error("The engine is not running."));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.timeOut(), this.timeoutMs);
      this.waiter = { until, lines: [], resolve, reject, timer };
    });
  }

  private receive(line: string): void {
    const waiter = this.waiter;
    if (!waiter) return;
    waiter.lines.push(line);
    if (!line.startsWith(waiter.until)) return;
    this.settle().resolve(waiter.lines);
  }

  private timeOut(): void {
    this.fail(new Error(`The engine gave no answer within ${this.timeoutMs / 1000} seconds.`));
    this.child.kill();
  }

  // Once the process is gone, a command still waiting can never be answered, so it fails.
  private fail(error: Error): void {
    this.exited = true;
    if (this.waiter) this.settle().reject(error);
  }

  private settle(): Waiter {
    const waiter = this.waiter as Waiter;
    clearTimeout(waiter.timer);
    this.waiter = null;
    return waiter;
  }
}
