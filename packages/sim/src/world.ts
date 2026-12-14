// A running world: the seed, the tick, the event log, the scheduler and the random streams, moved
// forward one fixed step at a time, and the world hash that fingerprints all of it.
import { hasher, stream } from '@dustline/world';
import type { Stream } from '@dustline/world';
import { createLog } from './log.ts';
import type { EventLog, LogEntry } from './log.ts';
import { createScheduler } from './scheduler.ts';
import type { Scheduler } from './scheduler.ts';
import { DAY, START, dateAt, tickOf } from './time.ts';

export type Handler = (world: World, data: unknown) => void;
export type System = (world: World) => void;

export interface World {
  readonly seed: number;
  /** The number of steps played so far. */
  readonly tick: number;
  readonly log: EventLog;
  readonly scheduler: Scheduler;
  /** The world's random stream of that name; the same one every time it is asked for. */
  stream(name: string): Stream;
  /** Sets what happens when an event of a type comes due. One handler per type. */
  on(type: string, handler: Handler): void;
  /** Adds a rule that runs on every step, after the step's events, in the order added. */
  system(name: string, run: System): void;
  /** Writes an entry in the event log at the present tick. */
  record(type: string, data: unknown): LogEntry;
  /** Schedules an event for a later tick; returns its id. */
  at(tick: number, type: string, data: unknown): number;
  /** Schedules an event `delay` ticks from now. A handler may use 0 for "later in this same step". */
  after(delay: number, type: string, data: unknown): number;
  cancel(id: number): boolean;
}

interface Internals {
  tick: number;
  firing: boolean;
  handlers: Map<string, Handler>;
  systems: Array<{ name: string; run: System }>;
  streams: Map<string, Stream>;
}
const internals = new WeakMap<World, Internals>();
const inside = (world: World): Internals => {
  const s = internals.get(world);
  if (!s) throw new Error('not a world made by createWorld');
  return s;
};

export function createWorld(seed: number): World {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw new Error(`createWorld(${seed}): a seed is a whole number from 0 to 4294967295`);
  const s: Internals = { tick: 0, firing: false, handlers: new Map(), systems: [], streams: new Map() };
  const log = createLog(), scheduler = createScheduler();
  const world: World = {
    seed,
    get tick() { return s.tick; },
    log,
    scheduler,
    stream(name) {
      let found = s.streams.get(name);
      if (!found) s.streams.set(name, (found = stream(seed, name)));
      return found;
    },
    on(type, handler) {
      if (s.handlers.has(type)) throw new Error(`on: '${type}' already has a handler`);
      s.handlers.set(type, handler);
    },
    system(name, run) {
      if (s.systems.some((x) => x.name === name)) throw new Error(`system: '${name}' is already added`);
      s.systems.push({ name, run });
    },
    record: (type, data) => log.append(s.tick, type, data),
    at(tick, type, data) {
      if (!Number.isInteger(tick) || tick < s.tick || (tick === s.tick && !s.firing))
        throw new Error(`at(${tick}): tick ${s.tick} has already been played`);
      return scheduler.schedule(tick, type, data);
    },
    after: (delay, type, data) => world.at(s.tick + delay, type, data),
    cancel: (id) => scheduler.cancel(id),
  };
  internals.set(world, s);

  world.record('world.created', { seed });
  world.on('clock.day', (w) => {
    const { year, month, day, weekday } = dateAt(w.tick);
    w.record('clock.day', { year, month, day, weekday });
    w.after(DAY, 'clock.day', null);
  });
  world.at(tickOf({ ...START, hour: 0 }) + DAY, 'clock.day', null);
  return world;
}

/** Plays one fixed step: the tick moves on, events due on it fire in order, then every system runs. */
export function step(world: World): void {
  const s = inside(world);
  s.tick++;
  s.firing = true;
  try {
    for (let e = world.scheduler.take(s.tick); e; e = world.scheduler.take(s.tick)) {
      const handler = s.handlers.get(e.type);
      if (!handler) throw new Error(`step: no handler for event '${e.type}'`);
      handler(world, e.data);
    }
  } finally {
    s.firing = false;
  }
  for (const system of s.systems) system.run(world);
}

/** Plays a number of steps. */
export function advance(world: World, ticks: number): void {
  if (!Number.isInteger(ticks) || ticks < 0) throw new Error(`advance(${ticks}): need a whole number from 0 up`);
  for (let i = 0; i < ticks; i++) step(world);
}

/** The fingerprint of the whole world: seed, time, log, waiting events and random streams. */
export function worldHash(world: World): string {
  const s = inside(world);
  const h = hasher().str('dustline-world-1').u32(world.seed).num(s.tick).num(world.log.length).str(world.log.hash());
  const pending = world.scheduler.pending();
  h.u32(pending.length);
  for (const e of pending) h.num(e.id).num(e.at).str(e.type).value(e.data);
  const names = [...s.streams.keys()].sort();
  h.u32(names.length);
  for (const name of names) {
    h.str(name);
    for (const part of s.streams.get(name)!.state()) h.u32(part);
  }
  return h.digest();
}
