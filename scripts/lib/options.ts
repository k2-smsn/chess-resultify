// COMMAND LINE OPTIONS
// `--no-ai` skips the Gemini writing. `--round <roundId>` processes only that round.

export interface Options {
  ai: boolean;
  roundId: string | null;
}

export function readOptions(args: string[]): Options {
  const options: Options = { ai: true, roundId: null };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--no-ai") options.ai = false;
    else if (arg === "--round") options.roundId = readFlagValue(args, ++index, "--round");
    else throw new Error(`Unknown option ${arg}. Use --no-ai or --round <roundId>.`);
  }
  return options;
}

function readFlagValue(args: string[], index: number, flag: string): string {
  const value = args[index];
  if (!value || value.startsWith("--")) throw new Error(`${flag} needs a value.`);
  return value;
}
