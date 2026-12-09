// BATCHES
// Keeps track of which games the site holds. Every run that stores games adds one batch. Scheduled runs and manual
// runs fill separate queues of `DAILY_BATCHES` and `MANUAL_BATCHES`, and once a queue is full its oldest batch
// falls out and its games expire.

import { DAILY_BATCHES, FIRST_RUN_LOOKBACK_HOURS, MANUAL_BATCHES } from "../config.ts";

export type RunKind = "daily" | "manual";

export interface Batch {
  ranAt: string;
  gameIds: string[];
}

export interface Batches {
  // When the last run that looked at new rounds started, as an ISO time. Null before the first run.
  lastRunAt: string | null;
  // Oldest batch first.
  daily: Batch[];
  manual: Batch[];
}

export const NO_BATCHES: Batches = { lastRunAt: null, daily: [], manual: [] };

const QUEUE_SIZES: Record<RunKind, number> = { daily: DAILY_BATCHES, manual: MANUAL_BATCHES };

// Gives the new batches and the ids of the games that fell out. A run that stored nothing adds no batch.
export function addBatch(batches: Batches, kind: RunKind, batch: Batch): { batches: Batches; expired: string[] } {
  if (batch.gameIds.length === 0) return { batches, expired: [] };
  const queue = [...batches[kind], batch];
  const dropped = queue.slice(0, Math.max(0, queue.length - QUEUE_SIZES[kind]));
  return {
    batches: { ...batches, [kind]: queue.slice(dropped.length) },
    expired: dropped.flatMap((old) => old.gameIds),
  };
}

export function storedIds(batches: Batches): Set<string> {
  return new Set([...batches.daily, ...batches.manual].flatMap((batch) => batch.gameIds));
}

// Rounds that finished after this time are new to the run, in milliseconds since the epoch.
export function newRoundsSince(batches: Batches, now: number): number {
  if (batches.lastRunAt !== null) return Date.parse(batches.lastRunAt);
  return now - FIRST_RUN_LOOKBACK_HOURS * 60 * 60 * 1000;
}
