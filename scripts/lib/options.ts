// COMMAND LINE OPTIONS
// `--no-ai` skips the Gemini writing. `--manual` marks a run started by hand, which fills the manual batches
// instead of the daily ones. `--round <roundId>` processes only that round, and counts as a manual run.

import type { RunKind } from "./batches.ts";

export interface Options {
  ai: boolean;
  kind: RunKind;
  roundId: string | null;
}

export function readOptions(args: string[]): Options {
  const options: Options = { ai: true, kind: "daily", roundId: null };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--no-ai") options.ai = false;
    else if (arg === "--manual") options.kind = "manual";
    else if (arg === "--round") Object.assign(options, { kind: "manual", roundId: readFlagValue(args, ++index, "--round") });
    else throw new Error(`Unknown option ${arg}. Use --no-ai, --manual or --round <roundId>.`);
  }
  return options;
}

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index];
  if (!value || value.startsWith("--")) throw new Error(`${flag} needs a value.`);
  return value;
}
