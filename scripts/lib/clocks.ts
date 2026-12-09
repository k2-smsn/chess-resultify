// PGN CLOCKS
// chess.js keeps comments keyed by position, so a repeated position loses one of them. Clocks are read here
// straight from the movetext instead, one per move, in move order.

// One entry per move: the seconds in that move's `[%clk]`, or null when it has none. When the moves counted here
// do not match `plyCount`, the clocks cannot be lined up with the moves, so every entry is null.
export function readClocks(pgn: string, plyCount: number): (number | null)[] {
  const movetext = stripVariations(movetextOf(pgn));
  const clocks = clocksPerMove(tokenize(movetext));
  return lineUpWithMoves(clocks, plyCount);
}

// The movetext starts after the last header line.
function movetextOf(pgn: string): string {
  return pgn.replace(/^\s*(\[[^\]]*\]\s*)*/, "");
}

// Side lines in parentheses are not part of the game. Inner lines go first, so nested lines are removed too.
function stripVariations(movetext: string): string {
  let text = movetext;
  let previous = "";
  while (text !== previous) {
    previous = text;
    text = text.replace(/\([^()]*\)/g, " ");
  }
  return text;
}

// A token is either a whole `{ }` comment or one run of text without spaces.
function tokenize(movetext: string): string[] {
  return movetext.match(/\{[^}]*\}|[^\s{}]+/g) ?? [];
}

// A comment's clock belongs to the move before it. Move numbers, annotation glyphs and the result are skipped.
function clocksPerMove(tokens: string[]): (number | null)[] {
  const clocks: (number | null)[] = [];
  for (const token of tokens) {
    if (token.startsWith("{")) {
      const clock = parseClock(token);
      if (clock !== null && clocks.length > 0) clocks[clocks.length - 1] = clock;
    } else if (isMove(token)) {
      clocks.push(null);
    }
  }
  return clocks;
}

function isMove(token: string): boolean {
  return !/^(\d+\.+|\$\d+|1-0|0-1|1\/2-1\/2|\*)$/.test(token);
}

// `[%clk 1:59:50]` gives 7190 seconds. Fractions of a second are dropped.
function parseClock(comment: string): number | null {
  const match = comment.match(/\[%clk (\d+):(\d{2}):(\d{2})(?:\.\d+)?\]/);
  if (!match) return null;
  const [, hours, minutes, seconds] = match;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}

function lineUpWithMoves(clocks: (number | null)[], plyCount: number): (number | null)[] {
  return clocks.length === plyCount ? clocks : Array.from({ length: plyCount }, () => null);
}
