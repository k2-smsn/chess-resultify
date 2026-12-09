// WRITER
// Asks Gemini for the text of one game: the verdict, its keywords, and a title and body per section. The answer
// must follow a JSON schema, so its shape is fixed. Whether its moves are real is checked afterwards.

import { MAX_KEYWORDS } from "../config.ts";
import type { Generate } from "./gemini.ts";
import { buildPrompt, WRITER_INSTRUCTIONS } from "./writer-prompt.ts";
import type { GameSummary, GameText } from "./types.ts";

export async function writeGameText(summary: GameSummary, generate: Generate, problems: string[]): Promise<GameText> {
  const prompt = buildPrompt(summary, problems);
  const schema = textSchema(summary.game.sections.length);
  const answer = await generate({ instructions: WRITER_INSTRUCTIONS, prompt, schema });
  return parseGameText(answer);
}

// The schema asks for exactly one title and body per section.
function textSchema(sectionCount: number): object {
  return {
    type: "object",
    properties: {
      verdict: { type: "string" },
      keywords: { type: "array", items: { type: "string" }, minItems: 1, maxItems: MAX_KEYWORDS },
      sections: {
        type: "array",
        minItems: sectionCount,
        maxItems: sectionCount,
        items: {
          type: "object",
          properties: { title: { type: "string" }, body: { type: "string" } },
          required: ["title", "body"],
        },
      },
    },
    required: ["verdict", "keywords", "sections"],
  };
}

function parseGameText(answer: string): GameText {
  try {
    return JSON.parse(answer) as GameText;
  } catch {
    throw new Error(`Gemini's answer is not valid JSON: ${answer.slice(0, 200)}`);
  }
}
