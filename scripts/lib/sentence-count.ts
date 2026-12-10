// SENTENCE COUNT
// Checks that every section body is long enough to explain its move. Moves and evaluations hold dots of their own,
// such as 32.Qg2, 32. Qg2 or +1.50, so those dots are dropped before the text is split into sentences.

import { MIN_SECTION_SENTENCES } from "../config.ts";
import type { GameText } from "./types.ts";

// A move number with its dots, or the dot inside a decimal number.
const NUMBER_DOTS = /\d+\s*(?:\.\.\.|…|\.)\s*(?=[KQRBN][a-h1-8x]|[a-h][1-8x]|[O0]-)|(?<=\d)\.(?=\d)/g;

// A sentence ends at a full stop, question mark or exclamation mark followed by a space or the end of the text.
const SENTENCE_END = /[.!?]+(?=\s|$)/;

// Empty when every body is long enough. An empty body is left to the shape check.
export function checkSentenceCounts(text: GameText): string[] {
  return (text.sections ?? []).flatMap((section, index) => checkBody(section.body ?? "", index));
}

function checkBody(body: string, index: number): string[] {
  if (!body.trim()) return [];
  if (countSentences(body) >= MIN_SECTION_SENTENCES) return [];
  return [`Section ${index + 1} is too short. Write at least ${MIN_SECTION_SENTENCES} sentences in every body.`];
}

export function countSentences(body: string): number {
  return body
    .replace(NUMBER_DOTS, "")
    .split(SENTENCE_END)
    .filter((piece) => piece.trim().length > 0).length;
}
