// ROW GROUPS
// A results board: headed groups of result rows, such as one group per day or per stage.

import type { RowGroup } from "../lib/group-rows.ts";
import { ResultRow } from "./ResultRow.tsx";

export function RowGroups({ groups }: { groups: RowGroup[] }) {
  return (
    <>
      {groups.map((group) => (
        <section key={group.label} className="group">
          <h2 className="group-label">{group.label}</h2>
          <ul className="rows">
            {group.rows.map((row) => (
              <li key={row.id}>
                <ResultRow row={row} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
