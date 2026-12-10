// CARD GRID
// The Home board as one grid of game cards, newest first. The grid is not broken up by day, so every row fills up
// before the next one starts, and each card carries its own date instead.

import type { GameRow } from "../../shared/types.ts";
import { GameCard } from "./GameCard.tsx";

export function CardGrid({ rows }: { rows: GameRow[] }) {
  const today = new Date();
  return (
    <ul className="cards">
      {rows.map((row) => (
        <li key={row.id}>
          <GameCard row={row} today={today} />
        </li>
      ))}
    </ul>
  );
}
