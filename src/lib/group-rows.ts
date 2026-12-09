// GROUP ROWS
// Splits a list of result rows into the headed groups a page shows: by day on Home, by stage on an event page.

import type { GameRow } from "../../shared/types.ts";
import { dayLabel } from "./labels.ts";
import { sortByStage, stageFamily } from "./stage-order.ts";

export interface RowGroup {
  label: string;
  rows: GameRow[];
}

// The rows come newest day first from the index, so days are grouped in the order they appear.
export function groupByDay(rows: GameRow[], today: Date): RowGroup[] {
  return groupConsecutive(rows, (row) => dayLabel(row.date, today));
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
