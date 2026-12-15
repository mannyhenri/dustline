// Step 2: the shape of the land. A coarse pass over the whole territory, then fine detail for
// any chunk on demand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import {
  CHUNKS, CHUNK_SAMPLES, CHUNK_SIZE, COARSE_N, COARSE_STEP, LANDFORMS, SAMPLE_STEP, TERRITORY, createTerrain,
  generateChunk, heightAt, landformAt, rockAt, terrainHash,
} from '../src/index.ts';
import type { Chunk, Terrain } from '../src/index.ts';

const N = CHUNK_SAMPLES;
const same = (a: ArrayLike<number>, b: ArrayLike<number>) => a.length === b.length && Array.prototype.every.call(a, (v, i) => Object.is(v, b[i]));

test('the grid sizes fit together exactly', () => {
  assert.equal(TERRITORY, 8000);
  assert.equal(CHUNK_SIZE * CHUNKS, TERRITORY);
  assert.equal(COARSE_STEP * (COARSE_N - 1), TERRITORY);
  assert.equal(SAMPLE_STEP * (CHUNK_SAMPLES - 1), CHUNK_SIZE);
  assert.ok(SAMPLE_STEP <= 2, 'fine detail is at most 2 m apart');
});

test('the world generator uses no function whose result can differ between machines', () => {
  const dir = fileURLToPath(new URL('../src/', import.meta.url));
  for (const f of readdirSync(dir))
    assert.doesNotMatch(readFileSync(join(dir, f), 'utf8'), /Math\.(sin|cos|tan|asin|acos|atan2?|exp|expm1|log\w*|pow|cbrt|sinh|cosh|tanh|hypot)\b|(?<!\/)\*\*(?!\/)/, f);
});

test('the coarse pass takes under 10 seconds and always gives the same land', () => {
  let worst = 0;
  const hashes = new Set<string>();
  for (const seed of [1, 2, 3, 1884, 4294967295]) {
    const t0 = performance.now();
    const a = createTerrain(seed);
    worst = Math.max(worst, performance.now() - t0);
    assert.equal(terrainHash(a), terrainHash(createTerrain(seed)), `seed ${seed} replays`);
    assert.match(terrainHash(a), /^[0-9a-f]{32}$/);
    hashes.add(terrainHash(a));
    assert.equal(a.height.length, COARSE_N * COARSE_N);
    assert.ok(a.height.every((h) => Number.isFinite(h) && h > 0 && h < 5000));
  }
  assert.equal(hashes.size, 5, 'different seeds give different land');
  assert.ok(worst < 10_000, `coarse pass took ${worst.toFixed(0)} ms`);
});

test("a chunk's fine detail is identical whichever neighbours were generated first", () => {
  for (const seed of [11, 12, 13]) {
    const alone = generateChunk(createTerrain(seed), 9, 20);
    const around: Array<[number, number]> = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) around.push([9 + dx, 20 + dy]);
    // four different orders of the eight neighbours, then the chunk itself, on fresh terrain each time
    for (let order = 0; order < 4; order++) {
      const t = createTerrain(seed);
      const list = around.map((c, i) => around[(i * [1, 3, 5, 7][order]! + order * 2) % 8]!);
      assert.equal(new Set(list.map(String)).size, 8);
      for (const [cx, cy] of list) generateChunk(t, cx, cy);
      const again = generateChunk(t, 9, 20);
      assert.ok(same(again.height, alone.height), `seed ${seed}, order ${order}: heights differ`);
      assert.ok(same(again.rock, alone.rock), `seed ${seed}, order ${order}: rock differs`);
      // and generating it twice on the same terrain changes nothing either
      assert.ok(same(generateChunk(t, 9, 20).height, alone.height));
    }
  }
});

test('chunk borders match exactly, everywhere', () => {
  const t = createTerrain(21);
  const cache = new Map<string, Chunk>();
  const chunk = (cx: number, cy: number) => {
    const k = `${cx},${cy}`;
    if (!cache.has(k)) cache.set(k, generateChunk(t, cx, cy));
    return cache.get(k)!;
  };
  let edges = 0;
  const check = (cx: number, cy: number) => {
    const c = chunk(cx, cy);
    if (cx + 1 < CHUNKS) {
      const e = chunk(cx + 1, cy);
      for (let j = 0; j < N; j++) {
        assert.ok(Object.is(c.height[j * N + N - 1], e.height[j * N]), `east edge of ${cx},${cy} at row ${j}`);
        assert.equal(c.rock[j * N + N - 1], e.rock[j * N]);
      }
      edges++;
    }
    if (cy + 1 < CHUNKS) {
      const s = chunk(cx, cy + 1);
      for (let i = 0; i < N; i++) {
        assert.ok(Object.is(c.height[(N - 1) * N + i], s.height[i]), `south edge of ${cx},${cy} at column ${i}`);
        assert.equal(c.rock[(N - 1) * N + i], s.rock[i]);
      }
      edges++;
    }
  };
  // a whole strip across the territory, a block, and the far corner
  for (let cx = 0; cx < CHUNKS; cx++) check(cx, 15);
  for (let cy = 4; cy < 9; cy++) for (let cx = 4; cx < 9; cx++) check(cx, cy);
  check(CHUNKS - 1, CHUNKS - 1); check(0, 0); check(CHUNKS - 2, CHUNKS - 1);
  assert.ok(edges > 80, `${edges} edges compared`);
  assert.throws(() => generateChunk(t, CHUNKS, 0));
  assert.throws(() => generateChunk(t, 0, -1));
  assert.throws(() => generateChunk(t, 1.5, 0));
});

test('a chunk holds exactly what heightAt and rockAt say for each of its points', () => {
  const t = createTerrain(31);
  const c = generateChunk(t, 17, 6);
  assert.equal(c.height.length, N * N);
  assert.equal(c.rock.length, N * N);
  for (let k = 0; k < 500; k++) {
    const i = (k * 37) % N, j = (k * 61) % N;
    const x = 17 * CHUNK_SIZE + i * SAMPLE_STEP, y = 6 * CHUNK_SIZE + j * SAMPLE_STEP;
    assert.ok(Object.is(c.height[j * N + i], Math.fround(heightAt(t, x, y))));
    assert.equal(c.rock[j * N + i], rockAt(t, heightAt(t, x, y)));
  }
});

test('the fine land follows the coarse land and has no tears', () => {
  const t = createTerrain(41);
  // at coarse grid points the fine surface stays within one rock layer or so of the coarse one
  let far = 0;
  for (let k = 0; k < 4000; k++) {
    const i = (k * 101) % COARSE_N, j = (k * 211) % COARSE_N;
    if (Math.abs(heightAt(t, i * COARSE_STEP, j * COARSE_STEP) - t.height[j * COARSE_N + i]!) > 45) far++;
  }
  assert.equal(far, 0);
  // neighbouring fine samples never differ by more than a sheer 12 m
  for (const [cx, cy] of [[3, 3], [16, 16], [28, 5], [9, 27]] as const) {
    const c = generateChunk(t, cx, cy);
    for (let j = 0; j < N; j++)
      for (let i = 0; i + 1 < N; i++) {
        assert.ok(Math.abs(c.height[j * N + i]! - c.height[j * N + i + 1]!) < 12);
        assert.ok(Math.abs(c.height[i * N + j]! - c.height[(i + 1) * N + j]!) < 12);
      }
  }
});

test('rock lies in level layers, each with a top above its bottom', () => {
  const t = createTerrain(51);
  assert.ok(t.strata.length >= 6);
  t.strata.forEach((layer, i) => {
    assert.ok(layer.top > layer.bottom);
    if (i) assert.equal(layer.bottom, t.strata[i - 1]!.top, 'layers stack with no gaps');
    assert.equal(typeof layer.hard, 'boolean');
  });
  for (let h = 200; h < 4000; h += 7.3) {
    const k = rockAt(t, h);
    assert.ok(k >= 0 && k < t.strata.length);
    if (h >= t.strata[0]!.bottom && h < t.strata[t.strata.length - 1]!.top)
      assert.ok(h >= t.strata[k]!.bottom && h < t.strata[k]!.top);
  }
});

interface Measured { mountains: number; peakAbovePlains: number; flatPlains: number; canyonCells: number; tops: number;
  cut: number; depth: number; cliffs: number; benches: number; layersOnCliffs: number; topSlope: number; kinds: number }

/** Measures the land itself. Only where to look comes from the layout. */
function measure(t: Terrain): Measured {
  const n = COARSE_N, h = t.height, total = n * n;
  const count: Record<string, number> = {};
  const plainsHeights: number[] = [], canyon: number[] = [];
  let peak = 0, flatPlains = 0, highMountain = 0;
  const kindAt = new Array<string>(total);
  const slopeAt = (i: number, j: number) => {
    const dx = (h[j * n + Math.min(n - 1, i + 1)]! - h[j * n + Math.max(0, i - 1)]!) / (2 * COARSE_STEP);
    const dy = (h[Math.min(n - 1, j + 1) * n + i]! - h[Math.max(0, j - 1) * n + i]!) / (2 * COARSE_STEP);
    return Math.sqrt(dx * dx + dy * dy);
  };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const kind = landformAt(t, i * COARSE_STEP, j * COARSE_STEP), v = h[j * n + i]!;
      kindAt[j * n + i] = kind;
      count[kind] = (count[kind] ?? 0) + 1;
      if (kind === 'plains') { plainsHeights.push(v); if (slopeAt(i, j) < 0.08) flatPlains++; }
      if (kind === 'canyon') canyon.push(v);
      peak = Math.max(peak, v);
    }
  plainsHeights.sort((a, b) => a - b);
  const plainsMedian = plainsHeights[plainsHeights.length >> 1] ?? 0;
  for (let k = 0; k < total; k++) if (kindAt[k] === 'mountains' && h[k]! > plainsMedian + 400) highMountain++;
  const cap = t.layout.cap;
  // fine detail where the canyon walls are steepest
  let best = -1, bestSlope = 0;
  for (let j = 2; j < n - 2; j++) for (let i = 2; i < n - 2; i++)
    if (kindAt[j * n + i] === 'canyon' && slopeAt(i, j) > bestSlope) { bestSlope = slopeAt(i, j); best = j * n + i; }
  let cliffs = 0, benches = 0, inside = 0, topSlopes: number[] = [];
  const layers = new Set<number>();
  if (best >= 0) {
    const cx = Math.min(CHUNKS - 1, Math.floor(((best % n) * COARSE_STEP) / CHUNK_SIZE));
    const cy = Math.min(CHUNKS - 1, Math.floor((Math.floor(best / n) * COARSE_STEP) / CHUNK_SIZE));
    const c = generateChunk(t, cx, cy);
    for (let j = 1; j < N - 1; j++)
      for (let i = 1; i < N - 1; i++) {
        const dx = (c.height[j * N + i + 1]! - c.height[j * N + i - 1]!) / (2 * SAMPLE_STEP);
        const dy = (c.height[(j + 1) * N + i]! - c.height[(j - 1) * N + i]!) / (2 * SAMPLE_STEP);
        const s = Math.sqrt(dx * dx + dy * dy), v = c.height[j * N + i]!;
        if (landformAt(t, cx * CHUNK_SIZE + i * SAMPLE_STEP, cy * CHUNK_SIZE + j * SAMPLE_STEP) !== 'canyon') continue;
        inside++;
        if (s > 1) { cliffs++; layers.add(c.rock[j * N + i]!); }
        if (s < 0.3) benches++;
      }
  }
  // fine detail where the mesa tops are widest: the chunk holding the most coarse points at the cap level
  const topsIn = new Map<number, number>();
  for (let k = 0; k < total; k++)
    if (kindAt[k] === 'canyon' && Math.abs(h[k]! - cap) < 12) {
      const cx = Math.min(CHUNKS - 1, Math.floor(((k % n) * COARSE_STEP) / CHUNK_SIZE));
      const cy = Math.min(CHUNKS - 1, Math.floor((Math.floor(k / n) * COARSE_STEP) / CHUNK_SIZE));
      topsIn.set(cy * CHUNKS + cx, (topsIn.get(cy * CHUNKS + cx) ?? 0) + 1);
    }
  const widest = [...topsIn].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  if (widest) {
    const c = generateChunk(t, widest[0] % CHUNKS, Math.floor(widest[0] / CHUNKS));
    for (let j = 1; j < N - 1; j++)
      for (let i = 1; i < N - 1; i++) {
        const dx = (c.height[j * N + i + 1]! - c.height[j * N + i - 1]!) / (2 * SAMPLE_STEP);
        const dy = (c.height[(j + 1) * N + i]! - c.height[(j - 1) * N + i]!) / (2 * SAMPLE_STEP);
        if (c.height[j * N + i]! > cap - 4) topSlopes.push(Math.sqrt(dx * dx + dy * dy));
      }
  }
  topSlopes.sort((a, b) => a - b);
  return {
    mountains: highMountain / total,
    peakAbovePlains: peak - plainsMedian,
    flatPlains: flatPlains / total,
    canyonCells: canyon.length / total,
    tops: canyon.filter((v) => Math.abs(v - cap) < 12).length / Math.max(1, canyon.length),
    cut: canyon.filter((v) => v < cap - 60).length / Math.max(1, canyon.length),
    depth: cap - Math.min(...canyon, cap),
    cliffs: cliffs / Math.max(1, inside),
    benches: benches / Math.max(1, inside),
    layersOnCliffs: layers.size,
    topSlope: topSlopes.length ? topSlopes[topSlopes.length >> 1]! : NaN,
    kinds: LANDFORMS.filter((k) => (count[k] ?? 0) / total >= 0.005).length,
  };
}

test('200 seeds each contain mountains, canyon country and plains', () => {
  const failures: string[] = [];
  const low: Partial<Measured> = {};
  for (let seed = 1; seed <= 200; seed++) {
    const m = measure(createTerrain(seed));
    const need: Array<[keyof Measured, number]> = [
      ['mountains', 0.03],        // share of the territory that is mountain standing 400 m over the plains
      ['peakAbovePlains', 700],   // metres
      ['flatPlains', 0.15],       // share of the territory that is plains sloping under 8%
      ['canyonCells', 0.03],      // share of the territory that is canyon country
      ['tops', 0.2],              // share of canyon country that is flat top at the cap level
      ['cut', 0.1],               // share of canyon country cut 60 m or more below the tops
      ['depth', 120],             // metres from the tops to the deepest canyon floor
      ['cliffs', 0.03],           // share of the steepest canyon chunk steeper than 45 degrees
      ['benches', 0.2],           // share of it gentler than 17 degrees: tops, steps and floors
      ['layersOnCliffs', 3],      // rock layers showing on its cliffs
      ['kinds', 5],               // mountains, foothills, canyon country, plains and a basin all present
    ];
    for (const [key, min] of need) {
      if (!(m[key] >= min)) failures.push(`seed ${seed}: ${key} ${m[key].toFixed(3)} < ${min}`);
      low[key] = Math.min(low[key] ?? Infinity, m[key]);
    }
    if (!(m.topSlope < 0.05)) failures.push(`seed ${seed}: mesa tops slope ${m.topSlope.toFixed(3)}, not flat`);
  }
  console.log('lowest of 200 seeds:', JSON.stringify(low, (_, v) => (typeof v === 'number' ? Number(v.toFixed(3)) : v)));
  assert.deepEqual(failures.slice(0, 12), [], `${failures.length} failures`);
});
