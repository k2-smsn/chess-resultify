// WRITER PROMPT
// Turns the facts of one game into the request Gemini answers. Every fact comes from code: the players, the moves,
// the engine's evaluations and the moments. Gemini only turns them into readable text.

import type { Player, Section, Tier } from "../../shared/types.ts";
import { MAX_KEYWORDS, MAX_SECTION_SENTENCES, MIN_SECTION_SENTENCES } from "../config.ts";
import { engineAlternatives } from "./engine-best.ts";
import { moveLabel } from "../../shared/notation.ts";
import { formatEval } from "./notation.ts";
import type { GameSummary, Moment } from "./types.ts";

export const WRITER_INSTRUCTIONS = `You write short summaries of chess games for a site whose readers want to know in under two minutes what happened in a game and whether it is worth their time.

You get the facts of one game as JSON. Write:
- "verdict": one sentence of at most 25 words that says what decided the game and why it is or is not worth reading. Match its tone to "worth": Skip, Solid, Interesting or Must read.
- "keywords": 1 to ${MAX_KEYWORDS} short phrases copied exactly, word for word, from the verdict, that carry its point.
- "sections": exactly one entry per section in the facts, in the same order. Each has a "title" of at most 6 words and a "body" of ${MIN_SECTION_SENTENCES} to ${MAX_SECTION_SENTENCES} sentences that analyse that section's move: what the move does, how the evaluation changes and what that means for each side, and, when "engineBest" is given, what the better move would have kept. Never answer with a single sentence.

Rules:
- Use only the facts given. Never invent moves, variations, plans, evaluations, clock times or history.
- Always write a move with its number, exactly as the facts give it, such as 32.Qg2 or 32...Bf4+.
- The only moves you may name are the game's moves and the "engineBest" moves.
- Evaluations are in pawns from White's side: +1.00 means White is a pawn better, #3 means White mates in 3, #-2 means Black mates in 2. Say what they mean in words, such as "White is winning", and quote a number only when it helps.
- Moment kinds: a blunder throws away a large part of the mover's chances; a turning point hands over or loses the advantage; an only move is the single move that holds the position; a sacrifice gives up material for play; time trouble means the mover was low on the clock.
- Mention the clock only for time trouble.
- Plain English for club players. No hype, no exclamation marks, no emoji.`;

const TIER_WORDS: Record<Tier, string> = {
  grey: "Skip",
  blue: "Solid",
  green: "Interesting",
  gold: "Must read",
};

const RESULT_WORDS = {
  "1-0": "1-0, White won",
  "0-1": "0-1, Black won",
  "1/2-1/2": "1/2-1/2, a draw",
};

const MOMENT_WORDS: Record<Moment["kind"], string> = {
  blunder: "blunder",
  "turning-point": "turning point",
  "only-move": "only move",
  sacrifice: "sacrifice",
  "time-trouble": "time trouble",
};

// `problems` lists what was wrong with an earlier answer, so the second try can avoid it.
export function buildPrompt(summary: GameSummary, problems: string[]): string {
  const facts = JSON.stringify(gameFacts(summary), null, 2);
  return problems.length === 0 ? facts : `${facts}\n\n${retryNote(problems)}`;
}

function gameFacts(summary: GameSummary) {
  const { game, opening, analysed } = summary;
  const alternatives = engineAlternatives(summary);
  return {
    white: formatPlayer(game.white),
    black: formatPlayer(game.black),
    result: RESULT_WORDS[game.result],
    event: game.eventName,
    stage: game.stage,
    timeControl: game.timeControl,
    worth: TIER_WORDS[game.tier],
    opening: opening.name || "unnamed",
    pliesInTheory: opening.bookPlies,
    moves: formatMoves(analysed.plies.map((ply) => ply.san)),
    sections: game.sections.map((section, index) => sectionFacts(summary, section, index, alternatives)),
  };
}

function sectionFacts(summary: GameSummary, section: Section, index: number, alternatives: Map<number, string>) {
  const { analysed, moments } = summary;
  const here = moments.filter((moment) => moment.ply === section.ply);
  const alternative = alternatives.get(section.ply);
  return {
    section: index + 1,
    kind: section.kind === "opening" ? "first move out of theory" : section.kind,
    move: moveLabel(section.ply, section.move ?? ""),
    by: section.ply % 2 === 1 ? "White" : "Black",
    evalBefore: formatEval(analysed.evals[section.ply - 1]!),
    evalAfter: formatEval(analysed.evals[section.ply]!),
    ...(here.length > 0 && { moments: here.map((moment) => MOMENT_WORDS[moment.kind]) }),
    ...(alternative && { engineBest: moveLabel(section.ply, alternative) }),
    ...(here.some((moment) => moment.kind === "time-trouble") && { clock: formatClock(here[0]!.clock) }),
  };
}

// The whole game in the usual form, such as `1.e4 e5 2.Nf3 Nf6`, with a number before each of White's moves.
function formatMoves(sans: string[]): string {
  return sans.map((san, index) => (index % 2 === 0 ? moveLabel(index + 1, san) : san)).join(" ");
}

function formatPlayer(player: Player): string {
  const title = player.title ? `${player.title} ` : "";
  const rating = player.rating ? ` (${player.rating})` : "";
  return `${title}${player.name}${rating}`;
}

// Minutes and seconds left, such as 2:05.
function formatClock(seconds: number | null): string {
  if (seconds === null) return "unknown";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function retryNote(problems: string[]): string {
  return `Your previous answer was rejected:\n${problems.map((problem) => `- ${problem}`).join("\n")}\nWrite it again and fix this.`;
}
