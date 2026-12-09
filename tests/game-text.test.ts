import { describe, expect, it } from "vitest";
import { addGameText } from "../scripts/lib/game-text.ts";
import type { Generate, GenerateRequest } from "../scripts/lib/gemini.ts";
import type { GameText } from "../scripts/lib/types.ts";
import { goodText, loadFixtureSummary } from "./fixtures/summaries.ts";

const summary = loadFixtureSummary("AiVxfFne");

// A stand-in for Gemini that gives the answers in order and keeps every request it gets.
function fakeGemini(answers: GameText[]): { generate: Generate; requests: GenerateRequest[] } {
  const requests: GenerateRequest[] = [];
  const generate: Generate = async (request) => {
    requests.push(request);
    return JSON.stringify(answers[requests.length - 1]);
  };
  return { generate, requests };
}

function inventedMove(): GameText {
  const text = goodText();
  text.sections[3] = { title: "The decisive slip", body: "32.Qh3 loses on the spot." };
  return text;
}

describe("addGameText", () => {
  it("merges the text into the facts and leaves the board facts alone", async () => {
    const { generate, requests } = fakeGemini([goodText()]);
    const game = await addGameText(summary, generate);
    expect(requests).toHaveLength(1);
    expect(game.verdict).toBe(goodText().verdict);
    expect(game.keywords).toEqual([
      { text: "one blunder", tier: game.tier },
      { text: "time trouble", tier: game.tier },
    ]);
    expect(game.sections.map((section) => section.title)).toEqual(goodText().sections.map((section) => section.title));
    expect(game.sections.map((section) => section.fen)).toEqual(summary.game.sections.map((section) => section.fen));
    expect(game.readMinutes).toBe(1);
  });

  it("tries again once with the problems spelled out", async () => {
    const { generate, requests } = fakeGemini([inventedMove(), goodText()]);
    const game = await addGameText(summary, generate);
    expect(requests).toHaveLength(2);
    expect(requests[1]!.prompt).toContain("32.Qh3 is not a move of this game");
    expect(game.sections[3]!.body).toBe(goodText().sections[3]!.body);
  });

  it("gives up when the second try fails as well", async () => {
    const { generate } = fakeGemini([inventedMove(), inventedMove()]);
    await expect(addGameText(summary, generate)).rejects.toThrow("failed its checks twice");
  });

  it("asks for exactly one title and body per section", async () => {
    const { generate, requests } = fakeGemini([goodText()]);
    await addGameText(summary, generate);
    const schema = requests[0]!.schema as { properties: { sections: { minItems: number; maxItems: number } } };
    expect(schema.properties.sections).toMatchObject({ minItems: 5, maxItems: 5 });
  });
});
