// Step 1: seeded random numbers in two forms, and the hasher the world hash is built from.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashAt, hasher, seedFrom, stream, streamFrom, valueAt } from '../src/index.ts';

/** A throwaway generator for shuffling inside tests only. */
function testRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('location values are the same asked once or a million times in any order', () => {
  const seed = 1884, side = 100; // 10,000 places, some with negative coordinates
  const place = (i: number): [number, number] => [(i % side) - 37, Math.floor(i / side) * 13 - 500];
  const once = new Float64Array(side * side);
  for (let i = 0; i < once.length; i++) once[i] = valueAt(seed, ...place(i), 3);
  const r = testRng(99);
  let asked = 0, wrong = 0;
  for (let k = 0; k < 1_000_000; k++) {
    const i = Math.floor(r() * once.length);
    if (valueAt(seed, ...place(i), 3) !== once[i]) wrong++;
    asked++;
  }
  // and once more, backwards, after a million unrelated questions
  for (let i = once.length - 1; i >= 0; i--) if (valueAt(seed, ...place(i), 3) !== once[i]) wrong++;
  assert.equal(asked, 1_000_000);
  assert.equal(wrong, 0);
});

test('location values depend on the seed, the place and the channel', () => {
  const differs = (a: number[], b: number[]) => a.filter((v, i) => v !== b[i]).length;
  const row = (seed: number, y: number, ch: number) => Array.from({ length: 1000 }, (_, x) => hashAt(seed, x, y, ch));
  const base = row(7, 0, 0);
  for (const other of [row(8, 0, 0), row(7, 1, 0), row(7, 0, 1), row(7, -1, 0)])
    assert.ok(differs(base, other) >= 999, 'a changed seed, place or channel must change the values');
  assert.notEqual(hashAt(7, 3, 5), hashAt(7, 5, 3), 'x and y are not interchangeable');
  assert.notEqual(hashAt(7, -3, 5), hashAt(7, 3, 5), 'negative coordinates are their own places');
});

test('location values are evenly spread and neighbours are unrelated', () => {
  const n = 400, bins = new Array<number>(20).fill(0);
  let sum = 0, corrX = 0, corrY = 0;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const v = valueAt(42, x, y);
      assert.ok(v >= 0 && v < 1);
      sum += v;
      bins[Math.floor(v * 20)]!++;
      corrX += (v - 0.5) * (valueAt(42, x + 1, y) - 0.5);
      corrY += (v - 0.5) * (valueAt(42, x, y + 1) - 0.5);
    }
  const count = n * n;
  assert.ok(Math.abs(sum / count - 0.5) < 0.005, `mean ${sum / count}`);
  for (const b of bins) assert.ok(Math.abs(b / count - 0.05) < 0.003, `bin share ${b / count}`);
  // correlation of neighbours, as a share of the variance 1/12
  assert.ok(Math.abs((corrX / count) * 12) < 0.01, `x neighbours ${corrX / count * 12}`);
  assert.ok(Math.abs((corrY / count) * 12) < 0.01, `y neighbours ${corrY / count * 12}`);
});

test('a stream replays exactly from its seed and name', () => {
  const a = stream(1884, 'weather'), b = stream(1884, 'weather');
  const run = Array.from({ length: 10_000 }, () => a.next());
  assert.deepEqual(Array.from({ length: 10_000 }, () => b.next()), run);
  assert.ok(run.every((v) => v >= 0 && v < 1));
  assert.ok(Math.abs(run.reduce((s, v) => s + v, 0) / run.length - 0.5) < 0.01);
  assert.equal(new Set(run).size > 9_990, true);
});

test('streams with different seeds or names are independent', () => {
  const take = (seed: number, name: string) => { const s = stream(seed, name); return Array.from({ length: 200 }, () => s.next()); };
  const base = take(1, 'weather');
  for (const other of [take(2, 'weather'), take(1, 'trade'), take(1, 'weathes')])
    assert.equal(base.filter((v, i) => v === other[i]).length, 0);
  // drawing from one stream never moves another
  const w = stream(5, 'weather'), t = stream(5, 'trade');
  const alone = take(5, 'weather');
  assert.deepEqual(Array.from({ length: 200 }, () => { t.next(); t.next(); return w.next(); }), alone);
});

test('a stream can be saved and picked up again', () => {
  const a = stream(3, 'herd');
  for (let i = 0; i < 57; i++) a.next();
  const saved = a.state();
  const rest = Array.from({ length: 100 }, () => a.next());
  assert.deepEqual(Array.from({ length: 100 }, ((b) => () => b.next())(streamFrom(saved))), rest);
  assert.notDeepEqual(a.state(), saved, 'state() is a copy, not a live view');
});

test('stream helpers stay inside their bounds', () => {
  const s = stream(11, 'helpers');
  const seen = new Set<number>();
  for (let i = 0; i < 5000; i++) {
    const k = s.int(6);
    assert.ok(Number.isInteger(k) && k >= 0 && k < 6);
    seen.add(k);
    const v = s.range(-2, 3);
    assert.ok(v >= -2 && v < 3);
    assert.ok(['a', 'b', 'c'].includes(s.pick(['a', 'b', 'c'])));
  }
  assert.equal(seen.size, 6);
  let hits = 0;
  for (let i = 0; i < 20_000; i++) if (s.chance(0.25)) hits++;
  assert.ok(Math.abs(hits / 20_000 - 0.25) < 0.02);
  assert.throws(() => s.pick([]));
  assert.throws(() => s.int(0));
});

test('seedFrom turns text into a stable whole-number seed', () => {
  assert.equal(seedFrom('Dry Fork'), seedFrom('Dry Fork'));
  assert.notEqual(seedFrom('Dry Fork'), seedFrom('Dry fork'));
  assert.equal(seedFrom('1884'), 1884, 'a whole number in text is used as it is');
  for (const t of ['', 'a', 'Dry Fork', '-5', '4294967296', '1.5'])
    assert.ok(Number.isInteger(seedFrom(t)) && seedFrom(t) >= 0 && seedFrom(t) <= 0xffffffff);
});

test('the hasher gives one fingerprint per content, whatever the key order', () => {
  const of = (v: unknown) => hasher().value(v).digest();
  assert.match(of(1), /^[0-9a-f]{32}$/);
  assert.equal(of({ a: 1, b: [1, 2, 'x'], c: null }), of({ c: null, b: [1, 2, 'x'], a: 1 }));
  const distinct = [0, 1, -1, 0.1, 1e300, '', '0', 'a', 'b', 'ab', ['a', 'b'], ['ab'], [], {}, null, true, false,
    { a: 1 }, { a: 2 }, { b: 1 }, [1, [2]], [[1], 2], { a: { b: 1 } }, { a: [1] }];
  assert.equal(new Set(distinct.map(of)).size, distinct.length);
  assert.equal(of(NaN), of(0 / 0));
  assert.notEqual(hasher().u32(1).u32(2).digest(), hasher().u32(2).u32(1).digest(), 'order matters');
  assert.throws(() => of(() => 1), 'only plain data can be hashed');
  assert.throws(() => of(undefined));
  // digest does not disturb the hasher
  const h = hasher().str('a');
  const first = h.digest();
  assert.equal(h.digest(), first);
  assert.notEqual(h.str('b').digest(), first);
});

test('small changes spread across the whole fingerprint', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 20_000; i++) seen.add(hasher().num(i).digest());
  assert.equal(seen.size, 20_000);
  const a = hasher().num(1000).digest(), b = hasher().num(1001).digest();
  let same = 0;
  for (let i = 0; i < 32; i++) if (a[i] === b[i]) same++;
  assert.ok(same < 12, `${same} of 32 digits unchanged`);
});
