// GAME
// One game: the same result row as on the board, the verdict, the sections with their boards, then links to the
// full game on Lichess and to the rest of the event. A game file without written text is never listed, so it is
// treated as missing.

import { Link, useParams } from "react-router-dom";
import type { Game } from "../../shared/types.ts";
import { ContentView } from "../components/ContentView.tsx";
import { GameSection } from "../components/GameSection.tsx";
import { ResultRow } from "../components/ResultRow.tsx";
import { Verdict } from "../components/Verdict.tsx";
import { gamePath } from "../lib/content.ts";
import { NotFound } from "./NotFound.tsx";
import { resultLabel, shortName } from "../lib/labels.ts";
import { useContent } from "../lib/use-content.ts";
import { useTitle } from "../lib/use-title.ts";

export function GamePage() {
  const { id = "" } = useParams();
  const game = useContent<Game>(gamePath(id));
  return (
    <main className="page">
      <ContentView state={game}>{(data) => (hasText(data) ? <GameView game={data} /> : <NotFound />)}</ContentView>
    </main>
  );
}

function GameView({ game }: { game: Game }) {
  useTitle(gameTitle(game));
  return (
    <article>
      <ResultRow row={game} asLink={false} />
      <p className="read-time">{game.readMinutes} min read</p>
      <Verdict verdict={game.verdict} keywords={game.keywords} />
      {game.sections.map((section, index) => (
        <GameSection key={index} boardId={`${game.id}-${index}`} section={section} />
      ))}
      <GameLinks game={game} />
    </article>
  );
}

function GameLinks({ game }: { game: Game }) {
  return (
    <p className="links">
      <a href={game.lichessUrl} target="_blank" rel="noreferrer">
        Watch the full game on Lichess
      </a>
      <Link to={`/event/${game.eventId}`}>All games from {game.eventName}</Link>
    </p>
  );
}

function hasText(game: Game): boolean {
  return game.verdict !== "";
}

function gameTitle(game: Game): string {
  return `${resultLabel(game.result)} ${shortName(game.white)} vs ${shortName(game.black)} · Resultify`;
}
