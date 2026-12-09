// CONTENT TYPES
// The shapes of the JSON files the pipeline writes to `public/content` and the site reads. Code fills every
// factual field. Gemini fills only `verdict`, `keywords`, and each section's `title` and `body`, so the language
// model never decides anything about the board.

export type Tier = "grey" | "blue" | "green" | "gold";

export type Result = "1-0" | "0-1" | "1/2-1/2";

export type TimeControl = "classical" | "rapid" | "blitz" | "armageddon";

export interface Player {
  name: string;
  rating?: number;
  title?: string;
  fed?: string;
}

export interface Keyword {
  text: string;
  tier: Tier;
}

export interface Section {
  kind: "opening" | "moment" | "finish";
  title: string;
  body: string;
  ply: number;
  fen: string;
  move?: string;
  arrow?: [string, string];
}

export interface Game {
  id: string;
  eventId: string;
  eventName: string;
  date: string;
  // The raw Lichess round name, such as "Round 5" or "Semifinal 2".
  round: string;
  // The short label shown on the row, such as "Final, G14", "Semifinal" or "Round 5".
  stage: string;
  white: Player;
  black: Player;
  result: Result;
  timeControl: TimeControl;
  tier: Tier;
  readMinutes: number;
  verdict: string;
  keywords: Keyword[];
  // At most 10 sections: one opening, up to 8 moments and one finish. Ten is a ceiling, not a target.
  sections: Section[];
  lichessUrl: string;
}

// One row of the results board, shared by the Home and Event pages.
export interface GameRow {
  id: string;
  eventId: string;
  eventName: string;
  date: string;
  stage: string;
  white: Player;
  black: Player;
  result: Result;
  timeControl: TimeControl;
  tier: Tier;
  verdict: string;
}

export interface EventSummary {
  id: string;
  name: string;
  url: string;
  games: GameRow[];
}

// The Home results board. It holds every stored game, newest day first: the last week of scheduled runs and the
// last few manual runs.
export interface Index {
  updatedAt: string;
  games: GameRow[];
}
