// PLAYER NAME
// A player's surname, bold for the winner. The full name is kept as a tooltip.

import type { Player } from "../../shared/types.ts";
import { shortName } from "../../shared/labels.ts";

export function PlayerName({ player, won }: { player: Player; won: boolean }) {
  return (
    <span className={won ? "player winner" : "player"} title={player.name}>
      {shortName(player)}
    </span>
  );
}
