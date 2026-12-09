// GAME SECTION
// One part of a game: the move, a short title, one to three sentences and the board after the move.

import { moveLabel } from "../../shared/notation.ts";
import type { Section } from "../../shared/types.ts";
import { Board } from "./Board.tsx";

export function GameSection({ gameId, section }: { gameId: string; section: Section }) {
  return (
    <section className="game-section">
      <div className="game-section-text">
        <h2 className="game-section-title">
          {section.move && <span className="game-section-move">{moveLabel(section.ply, section.move)}</span>}
          {section.title}
        </h2>
        <p>{section.body}</p>
      </div>
      <Board id={`${gameId}-${section.ply}`} fen={section.fen} arrow={section.arrow} />
    </section>
  );
}
