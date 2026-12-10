// GAME CARD
// One game as a card on the Home board. It reads top to bottom in the same order as a result row: the result and
// the must-read meter, the players, the event and stage, the verdict, then the date, so the outcome is clear before any
// text. The whole card is one link to the game.

import { Link } from "react-router-dom";
import type { GameRow } from "../../shared/types.ts";
import { resultLabel } from "../../shared/labels.ts";
import { dayLabel, timeControlTag, winnerOf } from "../lib/labels.ts";
import { MustReadMeter } from "./MustReadMeter.tsx";
import { PlayerName } from "./PlayerName.tsx";

export function GameCard({ row, today }: { row: GameRow; today: Date }) {
  const winner = winnerOf(row.result);
  const tag = timeControlTag(row.timeControl);
  return (
    <Link className={`card tier-${row.tier}`} to={`/game/${row.id}`}>
      <span className="card-top">
        <span className="card-result">{resultLabel(row.result)}</span>
        <MustReadMeter tier={row.tier} />
      </span>
      <span className="card-players">
        <PlayerName player={row.white} won={winner === "white"} />
        <span className="row-vs"> vs </span>
        <PlayerName player={row.black} won={winner === "black"} />
      </span>
      <span className="card-event">
        {row.eventName} · <span className="row-stage">
          {row.stage}
          {tag && <span className="row-tag"> {tag}</span>}
        </span>
      </span>
      <span className="card-verdict">{row.verdict}</span>
      <span className="card-date">{dayLabel(row.date, today)}</span>
    </Link>
  );
}
