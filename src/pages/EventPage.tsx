// EVENT
// The results of one event, grouped by stage from the latest to the first, with a link to the broadcast on
// Lichess.

import { useParams } from "react-router-dom";
import { eventTitle } from "../../shared/titles.ts";
import type { EventSummary } from "../../shared/types.ts";
import { ContentView } from "../components/ContentView.tsx";
import { RowGroups } from "../components/RowGroups.tsx";
import { eventPath } from "../lib/content.ts";
import { groupByStage } from "../lib/group-rows.ts";
import { useContent } from "../lib/use-content.ts";
import { useTitle } from "../lib/use-title.ts";

export function EventPage() {
  const { id = "" } = useParams();
  const event = useContent<EventSummary>(eventPath(id));
  return (
    <main className="page">
      <ContentView state={event}>{(data) => <EventView event={data} />}</ContentView>
    </main>
  );
}

function EventView({ event }: { event: EventSummary }) {
  useTitle(eventTitle(event.name));
  return (
    <>
      <h1 className="page-title">{event.name}</h1>
      <RowGroups groups={groupByStage(event.games)} />
      <p className="links">
        <a href={event.url} target="_blank" rel="noreferrer">
          Follow the broadcast on Lichess
        </a>
      </p>
    </>
  );
}
