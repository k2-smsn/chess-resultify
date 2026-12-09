// RESULT ROW
// One game in one glance, read left to right: result, players, event and stage, then the must-read meter. On the
// results boards the whole row is one link to the game. The game page shows the same row as its header, without
// the link.

import { Link } from "react-router-dom";
import type { GameRow, Player } from "../../shared/types.ts";
import { resultLabel, shortName } from "../../shared/labels.ts";
import { timeControlTag, winnerOf } from "../lib/labels.ts";
import { MustReadMeter } from "./MustReadMeter.tsx";

interface ResultRowProps {
  row: GameRow;
  asLink?: boolean;
}

export function ResultRow({ row, asLink = true }: ResultRowProps) {
  const content = <RowContent row={row} />;
  if (!asLink) return <div className="row">{content}</div>;
  return (
    <Link className="row row-link" to={`/game/${row.id}`}>
      {content}
    </Link>
  );
}

function RowContent({ row }: { row: GameRow }) {
  const winner = winnerOf(row.result);
  const tag = timeControlTag(row.timeControl);
  return (
    <>
      <span className="row-result">{resultLabel(row.result)}</span>
      <span className="row-players">
        <PlayerName player={row.white} won={winner === "white"} />
        <span className="row-vs"> vs </span>
        <PlayerName player={row.black} won={winner === "black"} />
      </span>
      <span className="row-event">
        {row.eventName} · <span className="row-stage">
          {row.stage}
          {tag && <span className="row-tag"> {tag}</span>}
        </span>
      </span>
      <MustReadMeter tier={row.tier} />
    </>
  );
}

// The full name is kept as a tooltip, because the row shows only the surname.
function PlayerName({ player, won }: { player: Player; won: boolean }) {
  return (
    <span className={won ? "player winner" : "player"} title={player.name}>
      {shortName(player)}
    </span>
  );
}
