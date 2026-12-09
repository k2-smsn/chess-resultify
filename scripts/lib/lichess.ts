// LICHESS BROADCAST API
// Reads official broadcasts, their rounds and round PGNs. Requests run one at a time, as Lichess asks of API
// clients. A failed request throws, because without Lichess there is nothing to process.

import { BROADCAST_LIST_SIZE, LICHESS_API } from "../config.ts";
import { requestText } from "./lichess-http.ts";
import type { RoundRef } from "./types.ts";

// Finished rounds of official broadcasts that ended within the last `lookbackDays`, oldest first.
export async function fetchRecentRounds(lookbackDays: number, now: number): Promise<RoundRef[]> {
  const text = await requestText(`${LICHESS_API}/broadcast?nb=${BROADCAST_LIST_SIZE}`, "application/x-ndjson");
  const broadcasts = parseNdjson(text) as BroadcastJson[];
  const rounds = finishedRounds(broadcasts);
  const cutoff = lookbackCutoff(lookbackDays, now);
  return sortOldestFirst(keepEndedAfter(rounds, cutoff));
}

export async function fetchRound(roundId: string): Promise<RoundRef> {
  // Lichess ignores the tour and round slugs in this route, so `-` stands in for both.
  const text = await requestText(`${LICHESS_API}/broadcast/-/-/${roundId}`, "application/json");
  const json = JSON.parse(text) as RoundPageJson;
  return toRoundRef(json.tour, json.round);
}

export function fetchRoundPgn(roundId: string): Promise<string> {
  return requestText(`${LICHESS_API}/broadcast/round/${roundId}.pgn`, "application/x-chess-pgn");
}

// JSON SHAPES
// Only the fields the pipeline reads.
interface TourJson {
  id: string;
  name: string;
  info?: { fideTC?: string };
}

interface RoundJson {
  id: string;
  name: string;
  url: string;
  finished?: boolean;
  finishedAt?: number;
}

interface BroadcastJson {
  tour: TourJson;
  rounds: RoundJson[];
}

interface RoundPageJson {
  tour: TourJson;
  round: RoundJson;
}

function parseNdjson(text: string): unknown[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line));
}

// Unfinished rounds are left out. They are picked up by a later run once they end.
function finishedRounds(broadcasts: BroadcastJson[]): RoundRef[] {
  return broadcasts.flatMap((broadcast) =>
    broadcast.rounds.filter((round) => round.finished).map((round) => toRoundRef(broadcast.tour, round)),
  );
}

function toRoundRef(tour: TourJson, round: RoundJson): RoundRef {
  return {
    id: round.id,
    name: round.name,
    url: round.url,
    eventId: tour.id,
    eventName: tour.name,
    fideTimeControl: tour.info?.fideTC ?? "",
    finishedAt: round.finishedAt ?? null,
  };
}

function lookbackCutoff(lookbackDays: number, now: number): number {
  return now - lookbackDays * 24 * 60 * 60 * 1000;
}

// A round with no finish time cannot be placed in the window, so it is left out.
function keepEndedAfter(rounds: RoundRef[], cutoff: number): RoundRef[] {
  return rounds.filter((round) => round.finishedAt !== null && round.finishedAt >= cutoff);
}

function sortOldestFirst(rounds: RoundRef[]): RoundRef[] {
  return [...rounds].sort((a, b) => (a.finishedAt ?? 0) - (b.finishedAt ?? 0));
}
