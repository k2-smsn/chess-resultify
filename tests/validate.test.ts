import { describe, expect, it } from "vitest";
import { findTextProblems } from "../scripts/lib/validate.ts";
import type { GameText } from "../scripts/lib/types.ts";
import { goodText, loadFixtureSummary } from "./fixtures/summaries.ts";

const summary = loadFixtureSummary("AiVxfFne");

// The good text with one section's body replaced.
function withBody(index: number, body: string): GameText {
  const text = goodText();
  text.sections[index] = { ...text.sections[index]!, body };
  return text;
}

describe("findTextProblems", () => {
  it("passes text that names only real moves, engine alternatives and squares", () => {
    expect(findTextProblems(goodText(), summary)).toEqual([]);
  });

  it("accepts the move number forms readers use", () => {
    const text = withBody(3, "32. Qg2 loses, 32...c5 follows, and 33.Bf2 Qe2+ ends it; 32… c5 again.");
    expect(findTextProblems(text, summary)).toEqual([]);
  });

  it("rejects a numbered move played at another point of the game", () => {
    expect(findTextProblems(withBody(3, "Here 31.Qg2 loses."), summary)).toEqual([
      "31.Qg2 is not a move of this game. Name only the moves given in the facts.",
    ]);
  });

  it("rejects a numbered pawn move that was not played", () => {
    expect(findTextProblems(withBody(1, "27.c4 hands Black the edge."), summary)).toHaveLength(1);
  });

  it("rejects an engine alternative named at the wrong move", () => {
    expect(findTextProblems(withBody(3, "33.b4 was needed."), summary)).toHaveLength(1);
  });

  it("rejects an invented piece move without a number", () => {
    expect(findTextProblems(withBody(3, "Nf7 would have saved White."), summary)).toEqual([
      "Nf7 is not a move of this game. Name only the moves given in the facts.",
    ]);
  });

  it("rejects an invented capture and a castle the game never had at that point", () => {
    expect(findTextProblems(withBody(4, "Then hxg5 and 20.O-O."), summary)).toHaveLength(2);
  });

  it("checks the verdict and titles as well as the bodies", () => {
    const text = goodText();
    text.verdict = "Black won after Rxe1, a quiet game.";
    text.keywords = ["quiet game"];
    text.sections[0] = { title: "After Kh8", body: "Fine." };
    expect(findTextProblems(text, summary)).toHaveLength(2);
  });

  it("asks for every section and keywords taken from the verdict", () => {
    const text = goodText();
    text.sections = text.sections.slice(0, 4);
    text.keywords = ["brilliant attack"];
    expect(findTextProblems(text, summary)).toEqual([
      "Write exactly 5 sections.",
      'The keyword "brilliant attack" must be copied word for word from the verdict.',
    ]);
  });

  it("asks for a title and body in every section", () => {
    expect(findTextProblems(withBody(2, " "), summary)).toEqual(["Section 3 needs a title and a body."]);
  });
});
