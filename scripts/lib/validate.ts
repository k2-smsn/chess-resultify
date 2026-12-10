// TEXT VALIDATOR
// Checks the writer's text against the game before it is stored. Every move the text names must be real: a move
// with a number, such as 32.Qg2, must be the move played at that point or the engine's alternative there, and a
// piece move or capture without a number must be one of those somewhere in the game. A bare square such as d5
// is read as a square, not a move, because prose names squares all the time. The text must also fill every
// section with a body of at least two sentences, and each keyword must appear in the verdict.

import { MAX_KEYWORDS } from "../config.ts";
import { engineAlternatives } from "./engine-best.ts";
import { checkSentenceCounts } from "./sentence-count.ts";
import type { GameSummary, GameText } from "./types.ts";

// A move number with its dots, then a SAN move with an optional check or mate sign. The lookarounds keep it from
// matching inside a word or a longer token, and castling may be written with zeros.
const MOVE_PATTERN =
  /(?<![\w.])(?:(\d+)\s*(\.\.\.|…|\.)\s*)?([KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN])?|[O0]-[O0]-[O0]|[O0]-[O0])[+#]?(?![\w-])/g;

interface MoveToken {
  text: string;
  // Null when the move is written without a number.
  ply: number | null;
  san: string;
}

// Empty when the text passes. Otherwise each problem is a sentence the writer is shown on its second try.
export function findTextProblems(text: GameText, summary: GameSummary): string[] {
  const allowed = allowedMoves(summary);
  return [
    ...checkShape(text, summary.game.sections.length),
    ...checkSentenceCounts(text),
    ...checkKeywords(text),
    ...textParts(text).flatMap((part) => checkMoves(part, allowed)),
  ];
}

// The moves the text may name, keyed by ply.
function allowedMoves(summary: GameSummary): Map<number, Set<string>> {
  const alternatives = engineAlternatives(summary);
  const allowed = new Map<number, Set<string>>();
  summary.analysed.plies.forEach((move, index) => {
    const ply = index + 1;
    const moves = [move.san, alternatives.get(ply)].filter((san) => san !== undefined);
    allowed.set(ply, new Set(moves.map(normaliseSan)));
  });
  return allowed;
}

function checkShape(text: GameText, sectionCount: number): string[] {
  const problems: string[] = [];
  if (!text.verdict?.trim()) problems.push("The verdict is empty.");
  if (text.sections?.length !== sectionCount) problems.push(`Write exactly ${sectionCount} sections.`);
  text.sections?.forEach((section, index) => {
    if (!section.title?.trim() || !section.body?.trim()) problems.push(`Section ${index + 1} needs a title and a body.`);
  });
  return problems;
}

function checkKeywords(text: GameText): string[] {
  const keywords = text.keywords ?? [];
  const verdict = (text.verdict ?? "").toLowerCase();
  const problems: string[] = [];
  if (keywords.length < 1 || keywords.length > MAX_KEYWORDS) problems.push(`Give 1 to ${MAX_KEYWORDS} keywords.`);
  for (const keyword of keywords) {
    if (!keyword.trim() || !verdict.includes(keyword.toLowerCase())) {
      problems.push(`The keyword "${keyword}" must be copied word for word from the verdict.`);
    }
  }
  return problems;
}

function textParts(text: GameText): string[] {
  return [text.verdict ?? "", ...(text.sections ?? []).flatMap((section) => [section.title ?? "", section.body ?? ""])];
}

function checkMoves(part: string, allowed: Map<number, Set<string>>): string[] {
  return findMoveTokens(part)
    .filter((token) => !isAllowed(token, allowed))
    .map((token) => `${token.text} is not a move of this game. Name only the moves given in the facts.`);
}

function findMoveTokens(part: string): MoveToken[] {
  return [...part.matchAll(MOVE_PATTERN)].map((match) => ({
    text: match[0],
    ply: match[1] === undefined ? null : toPly(Number(match[1]), match[2]!),
    san: normaliseSan(match[3]!),
  }));
}

// White's move takes one dot and Black's takes three.
function toPly(moveNumber: number, dots: string): number {
  return dots === "." ? moveNumber * 2 - 1 : moveNumber * 2;
}

// A numbered move must match its ply. An unnumbered pawn move is a square, so it is not judged.
function isAllowed(token: MoveToken, allowed: Map<number, Set<string>>): boolean {
  if (token.ply !== null) return allowed.get(token.ply)?.has(token.san) ?? false;
  if (/^[a-h][1-8]/.test(token.san)) return true;
  return [...allowed.values()].some((moves) => moves.has(token.san));
}

// Check and mate signs are dropped, and castling with zeros reads as castling with the letter O.
function normaliseSan(san: string): string {
  return san.replace(/[+#]/g, "").replace(/0/g, "O");
}
