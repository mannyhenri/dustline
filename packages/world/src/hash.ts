// The fingerprint the world hash is built from: 128 bits over plain data, the same on every machine.

export interface Hasher {
  /** Adds a 32-bit whole number. */
  u32(v: number): Hasher;
  /** Adds any number, by its exact bits. */
  num(v: number): Hasher;
  str(v: string): Hasher;
  /** Adds plain data: null, true or false, numbers, text, lists and objects (key order does not matter). */
  value(v: unknown): Hasher;
  /** The fingerprint so far, as 32 hex digits. The hasher can go on being used. */
  digest(): string;
}

const bits = new DataView(new ArrayBuffer(8));

function isPlainObject(v: object): v is Record<string, unknown> {
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

export function hasher(): Hasher {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762, count = 0;
  const u32 = (k: number) => {
    k |= 0;
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    count++;
    return self;
  };
  const num = (v: number) => {
    if (v !== v) return u32(0x7ff80000), u32(0); // every NaN counts as the same one
    bits.setFloat64(0, v, true);
    return u32(bits.getUint32(4, true)), u32(bits.getUint32(0, true));
  };
  const str = (v: string) => {
    u32(v.length);
    for (let i = 0; i < v.length; i++) u32(v.charCodeAt(i));
    return self;
  };
  const value = (v: unknown): Hasher => {
    if (v === null) return u32(0);
    if (v === false) return u32(1);
    if (v === true) return u32(2);
    if (typeof v === 'number') return u32(3), num(v);
    if (typeof v === 'string') return u32(4), str(v);
    if (Array.isArray(v)) {
      u32(5), u32(v.length);
      for (const item of v) value(item);
      return self;
    }
    if (typeof v === 'object' && isPlainObject(v)) {
      const keys = Object.keys(v).sort();
      u32(6), u32(keys.length);
      for (const k of keys) str(k), value(v[k]);
      return self;
    }
    throw new Error(`only plain data can be hashed, not ${typeof v}`);
  };
  const fmix = (h: number) => {
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const digest = () => {
    let a = Math.imul(h3 ^ (h1 >>> 18) ^ count, 597399067);
    let b = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    let c = Math.imul(a ^ (h3 >>> 17), 951274213);
    let d = Math.imul(b ^ (h4 >>> 19), 2716044179);
    a ^= b ^ c ^ d, b ^= a, c ^= a, d ^= a;
    a = fmix(a), b = fmix(b ^ a), c = fmix(c ^ b), d = fmix(d ^ c);
    return [a, b, c, d].map((x) => x.toString(16).padStart(8, '0')).join('');
  };
  const self: Hasher = { u32, num, str, value, digest };
  return self;
}

/** A deep, frozen copy of plain data. Throws for anything that is not plain data. */
export function frozenCopy<T>(v: T): T {
  if (v === null || typeof v === 'boolean' || typeof v === 'number' || typeof v === 'string') return v;
  if (Array.isArray(v)) return Object.freeze(v.map((item) => frozenCopy(item))) as T;
  if (typeof v === 'object' && isPlainObject(v)) {
    const copy: Record<string, unknown> = {};
    for (const k of Object.keys(v)) copy[k] = frozenCopy(v[k]);
    return Object.freeze(copy) as T;
  }
  throw new Error(`only plain data can be kept, not ${typeof v}`);
}
