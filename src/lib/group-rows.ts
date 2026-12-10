// GROUP ROWS
// Splits a list of result rows into the headed groups an event page shows, one per stage.

import type { GameRow } from "../../shared/types.ts";
import { sortByStage, stageFamily } from "./stage-order.ts";

export interface RowGroup {
  label: string;
  rows: GameRow[];
}

export function groupByStage(rows: GameRow[]): RowGroup[] {
  return groupConsecutive(sortByStage(rows), stageFamily);
}

function groupConsecutive(rows: GameRow[], labelOf: (row: GameRow) => string): RowGroup[] {
  const groups: RowGroup[] = [];
  for (const row of rows) {
    const label = labelOf(row);
    const last = groups.at(-1);
    if (last?.label === label) last.rows.push(row);
    else groups.push({ label, rows: [row] });
  }
  return groups;
}
