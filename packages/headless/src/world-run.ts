// Builds a world from a seed and plays it for a number of days, with no graphics.
import { DAY, advance, createWorld, formatDate, worldHash } from '@dustline/sim';

export interface WorldRun {
  seed: number;
  days: number;
  /** Steps played. */
  ticks: number;
  /** Entries in the event log. */
  events: number;
  /** The date reached. */
  date: string;
  hash: string;
}

export function runWorld(seed: number, days: number): WorldRun {
  const world = createWorld(seed);
  advance(world, days * DAY);
  return { seed, days, ticks: world.tick, events: world.log.length, date: formatDate(world.tick), hash: worldHash(world) };
}
