// TIME CONTROL
// Decides whether a game was classical, rapid, blitz or armageddon. The round name comes first, because a classical
// event can hold rapid and blitz tiebreaks and an armageddon. Then the event's FIDE time control, then the clock
// the PGN gives. A game nothing says otherwise about is classical.

import type { TimeControl } from "../../shared/types.ts";
import type { ParsedGame, RoundRef } from "./types.ts";

// FIDE limits, in seconds of thinking time for a 60 move game: up to 10 minutes is blitz, up to 60 is rapid.
const BLITZ_MAX_SECONDS = 600;
const RAPID_MAX_SECONDS = 3600;
const MOVES_PER_GAME = 60;

const FIDE_TIME_CONTROLS: Record<string, TimeControl> = { standard: "classical", rapid: "rapid", blitz: "blitz" };

export function readTimeControl(round: RoundRef, game: ParsedGame): TimeControl {
  return fromNames(round) ?? FIDE_TIME_CONTROLS[round.fideTimeControl] ?? fromClock(game.timeControl) ?? "classical";
}

// Armageddon can be named by the round or by the event. Rapid and blitz count only in the round name, because an
// event named "Rapid and Blitz" holds both.
function fromNames(round: RoundRef): TimeControl | null {
  if (/armageddon/i.test(`${round.name} ${round.eventName}`)) return "armageddon";
  if (/blitz/i.test(round.name)) return "blitz";
  return /rapid/i.test(round.name) ? "rapid" : null;
}

// Reads a PGN `TimeControl` such as `900+10`, a base time and an increment in seconds. Null for any other form.
function fromClock(header: string): TimeControl | null {
  const match = header.match(/^(\d+)\+(\d+)$/);
  if (!match) return null;
  const total = Number(match[1]) + Number(match[2]) * MOVES_PER_GAME;
  if (total <= BLITZ_MAX_SECONDS) return "blitz";
  return total <= RAPID_MAX_SECONDS ? "rapid" : "classical";
}
