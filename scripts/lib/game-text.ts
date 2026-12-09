// GAME TEXT
// Writes the text of one game and merges it into its content file. Text that names a move the game never had, or
// leaves a field empty, gets one more try with the problems spelled out. When that fails too, the game throws, so
// no file is written for it and the next game in the ranking takes its place.

import type { Game, Tier } from "../../shared/types.ts";
import { SECONDS_PER_BOARD, WORDS_PER_MINUTE } from "../config.ts";
import type { Generate } from "./gemini.ts";
import { findTextProblems } from "./validate.ts";
import { writeGameText } from "./writer.ts";
import type { GameSummary, GameText } from "./types.ts";

export async function addGameText(summary: GameSummary, generate: Generate): Promise<Game> {
  const first = await writeGameText(summary, generate, []);
  const text = await retryOnProblems(summary, generate, first);
  return mergeText(summary.game, text);
}

async function retryOnProblems(summary: GameSummary, generate: Generate, first: GameText): Promise<GameText> {
  const problems = findTextProblems(first, summary);
  if (problems.length === 0) return first;
  const second = await writeGameText(summary, generate, problems);
  requireNoProblems(findTextProblems(second, summary));
  return second;
}

function requireNoProblems(problems: string[]): void {
  if (problems.length > 0) throw new Error(`the text failed its checks twice: ${problems.join(" ")}`);
}

// Keywords take the game's tier, so the verdict's colour always matches the must-read meter.
function mergeText(game: Game, text: GameText): Game {
  return {
    ...game,
    verdict: text.verdict.trim(),
    keywords: text.keywords.map((keyword) => toKeyword(keyword, game.tier)),
    sections: game.sections.map((section, index) => ({
      ...section,
      title: text.sections[index]!.title.trim(),
      body: text.sections[index]!.body.trim(),
    })),
    readMinutes: readMinutes(text),
  };
}

function toKeyword(text: string, tier: Tier): Game["keywords"][number] {
  return { text: text.trim(), tier };
}

// At least one minute, so a row never promises a read of zero minutes.
function readMinutes(text: GameText): number {
  const words = countWords([text.verdict, ...text.sections.flatMap((section) => [section.title, section.body])]);
  const seconds = (words / WORDS_PER_MINUTE) * 60 + text.sections.length * SECONDS_PER_BOARD;
  return Math.max(1, Math.round(seconds / 60));
}

function countWords(parts: string[]): number {
  return parts.join(" ").split(/\s+/).filter((word) => word !== "").length;
}
