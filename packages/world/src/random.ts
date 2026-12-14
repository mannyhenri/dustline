// Seeded random numbers in two forms. Location values depend only on the seed and the place, so
// the same place always gets the same numbers whatever was generated before it. Streams give a
// sequence for the simulation; each is named, so adding a new stream never disturbs the others.

/** Scrambles a 32-bit whole number; every input gives a different output. */
export function mix(h: number): number {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** A 32-bit whole number for a piece of text. */
export function hashText(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return mix(h ^ text.length);
}

/** A seed (a whole number from 0 to 2^32 - 1) from text. A whole number written out is used as it is. */
export function seedFrom(text: string): number {
  if (/^\d{1,10}$/.test(text) && Number(text) <= 0xffffffff) return Number(text);
  return hashText(text);
}

/**
 * The 32-bit whole number that belongs to a place. `x` and `y` are whole-number grid coordinates
 * (negative ones too); `channel` separates unrelated uses of the same place.
 */
export function hashAt(seed: number, x: number, y: number, channel = 0): number {
  let h = mix((seed ^ 0x9e3779b9) >>> 0);
  h = mix(h ^ (x | 0));
  h = mix(Math.imul(h, 0x9e3779b1) ^ (y | 0));
  return mix(Math.imul(h, 0x9e3779b1) ^ (channel | 0));
}

/** The value in [0, 1) that belongs to a place. */
export function valueAt(seed: number, x: number, y: number, channel = 0): number {
  return hashAt(seed, x, y, channel) / 4294967296;
}

export interface Stream {
  /** The next value in [0, 1). */
  next(): number;
  /** A whole number from 0 to n - 1. */
  int(n: number): number;
  /** A value in [min, max). */
  range(min: number, max: number): number;
  /** True with probability p. */
  chance(p: number): boolean;
  /** One item of a list. */
  pick<T>(items: readonly T[]): T;
  /** A copy of the four numbers that say where the stream has got to. */
  state(): StreamState;
}
export type StreamState = readonly [number, number, number, number];

/** Picks a stream up from a saved state. */
export function streamFrom(saved: StreamState): Stream {
  let [a, b, c, d] = saved;
  const next = () => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  const int = (n: number) => {
    if (!Number.isInteger(n) || n < 1) throw new Error(`int(${n}): need a whole number of at least 1`);
    return Math.floor(next() * n);
  };
  return {
    next,
    int,
    range: (min, max) => min + next() * (max - min),
    chance: (p) => next() < p,
    pick: (items) => {
      if (items.length === 0) throw new Error('pick: the list is empty');
      return items[int(items.length)]!;
    },
    state: () => [a >>> 0, b >>> 0, c >>> 0, d >>> 0],
  };
}

/** The stream that belongs to a seed and a name. */
export function stream(seed: number, name: string): Stream {
  const k = hashText(name);
  const s = streamFrom([mix(seed >>> 0), k, mix((seed ^ Math.imul(k, 0x9e3779b1)) >>> 0), 1]);
  for (let i = 0; i < 15; i++) s.next();
  return s;
}
