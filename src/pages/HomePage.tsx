// HOME
// The results board: every stored game as a card, grouped by day, newest first. A single chip narrows it to must-read games.
// The chip lives in the URL, so a filtered board can be bookmarked or shared. Before the first content run there is
// no index file, and the board is simply empty.

import { useSearchParams } from "react-router-dom";
import type { GameRow, Index } from "../../shared/types.ts";
import { ContentView } from "../components/ContentView.tsx";
import { CardGroups } from "../components/CardGroups.tsx";
import { indexPath } from "../lib/content.ts";
import { groupByDay } from "../lib/group-rows.ts";
import { useContent } from "../lib/use-content.ts";
import { SITE_TITLE } from "../../shared/titles.ts";
import { useTitle } from "../lib/use-title.ts";

const FILTER_PARAM = "must";

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const mustReadOnly = params.get(FILTER_PARAM) === "1";
  const index = useContent<Index>(indexPath());
  useTitle(SITE_TITLE);
  return (
    <main className="page">
      <h1 className="visually-hidden">Latest results</h1>
      <FilterChip active={mustReadOnly} onToggle={() => setParams(toggledParams(mustReadOnly), { replace: true })} />
      <ContentView state={index} missing={<ResultsBoard rows={[]} />}>
        {(data) => <ResultsBoard rows={filterRows(data.games, mustReadOnly)} />}
      </ContentView>
    </main>
  );
}

function FilterChip({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <div className="filters">
      <button type="button" className="chip" aria-pressed={active} onClick={onToggle}>
        Must read only
      </button>
    </div>
  );
}

function ResultsBoard({ rows }: { rows: GameRow[] }) {
  if (rows.length === 0) return <p className="notice">No games to show yet. New results arrive every morning.</p>;
  return <CardGroups groups={groupByDay(rows, new Date())} />;
}

function toggledParams(active: boolean): Record<string, string> {
  return active ? {} : { [FILTER_PARAM]: "1" };
}

function filterRows(rows: GameRow[], mustReadOnly: boolean): GameRow[] {
  return mustReadOnly ? rows.filter((row) => row.tier === "gold") : rows;
}
