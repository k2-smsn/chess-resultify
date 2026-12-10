// CARD GROUPS
// The Home board as cards: one headed group per day, its games laid out in a grid.

import type { RowGroup } from "../lib/group-rows.ts";
import { GameCard } from "./GameCard.tsx";

export function CardGroups({ groups }: { groups: RowGroup[] }) {
  return (
    <>
      {groups.map((group) => (
        <section key={group.label} className="group">
          <h2 className="group-label">{group.label}</h2>
          <ul className="cards">
            {group.rows.map((row) => (
              <li key={row.id}>
                <GameCard row={row} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
