// BOARD
// A read-only board for one position, with an arrow for the move that reached it. Pieces cannot be dragged and
// arrows cannot be drawn, so a tap on the board does nothing.

import { Chessboard, type Arrow } from "react-chessboard";

// The arrow is drawn in the gold tier colour, so it matches the site's palette.
const ARROW_COLOR = "rgba(214, 160, 23, 0.85)";

interface BoardProps {
  id: string;
  fen: string;
  arrow?: [string, string];
}

export function Board({ id, fen, arrow }: BoardProps) {
  return (
    <div className="board">
      <Chessboard
        options={{
          id,
          position: fen,
          arrows: toArrows(arrow),
          allowDragging: false,
          allowDrawingArrows: false,
          showAnimations: false,
        }}
      />
    </div>
  );
}

function toArrows(arrow: [string, string] | undefined): Arrow[] {
  return arrow ? [{ startSquare: arrow[0], endSquare: arrow[1], color: ARROW_COLOR }] : [];
}
