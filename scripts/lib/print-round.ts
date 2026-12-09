// ROUND REPORT
// Prints a round and its games to the console, so a run can be checked by eye.

import type { Player } from "../../shared/types.ts";
import type { ParsedGame, RoundRef } from "./types.ts";

export function printRound(round: RoundRef, games: ParsedGame[]): void {
  console.log(formatRoundLine(round));
  console.log(formatGameLines(games));
}

function formatRoundLine(round: RoundRef): string {
  return `\n${round.eventName} · ${round.name} (${round.id})`;
}

function formatGameLines(games: ParsedGame[]): string {
  return games.length === 0 ? "  No finished top-board games." : games.map(formatGameLine).join("\n");
}

// One game reads as its result, players, move count, how many plies carry a clock, and its id.
function formatGameLine(game: ParsedGame): string {
  const result = game.result.padEnd(8);
  const players = `${formatPlayer(game.white)} vs ${formatPlayer(game.black)}`;
  const clocked = game.plies.filter((ply) => ply.clock !== null).length;
  return `  ${result} ${players} · ${game.plies.length} plies, ${clocked} with clocks · ${game.id}`;
}

function formatPlayer(player: Player): string {
  const title = player.title ? `${player.title} ` : "";
  const rating = player.rating ? ` (${player.rating})` : "";
  return `${title}${player.name}${rating}`;
}
