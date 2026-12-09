// HIGHLIGHT
// Splits the verdict into plain text and keyword pieces, so each keyword can be coloured by its tier. Keywords are
// matched without regard to case, and the earliest match is taken first.

import type { Keyword, Tier } from "../../shared/types.ts";

export interface VerdictPiece {
  text: string;
  // Null for plain text.
  tier: Tier | null;
}

interface Match {
  start: number;
  keyword: Keyword;
}

export function splitVerdict(verdict: string, keywords: Keyword[]): VerdictPiece[] {
  const match = firstMatch(verdict, keywords);
  if (match === null) return plainPieces(verdict);
  const end = match.start + match.keyword.text.length;
  return [
    ...plainPieces(verdict.slice(0, match.start)),
    { text: verdict.slice(match.start, end), tier: match.keyword.tier },
    ...splitVerdict(verdict.slice(end), keywords),
  ];
}

function firstMatch(verdict: string, keywords: Keyword[]): Match | null {
  const lower = verdict.toLowerCase();
  return keywords
    .filter((keyword) => keyword.text !== "")
    .map((keyword) => ({ start: lower.indexOf(keyword.text.toLowerCase()), keyword }))
    .filter((match) => match.start >= 0)
    .reduce<Match | null>((first, match) => (first === null || match.start < first.start ? match : first), null);
}

function plainPieces(text: string): VerdictPiece[] {
  return text === "" ? [] : [{ text, tier: null }];
}
