// The shape of the land. A coarse pass lays out the large landforms over the whole territory and
// wears them down with water, once per world. A fine pass then gives the height of any point from
// the coarse data and location values alone, so any chunk can be made on demand, in any order.
import { hasher } from './hash.ts';
import { stream } from './random.ts';
import { bump, clamp01, fbm, noise, ridged, smoothstep } from './noise.ts';
import { erode } from './erosion.ts';

/** The territory is a square this many metres on a side. */
export const TERRITORY = 8000;
/** Points along one side of the coarse grid, and the metres between them. */
export const COARSE_N = 257;
export const COARSE_STEP = TERRITORY / (COARSE_N - 1);
/** Chunks along one side of the territory, and the metres along one side of a chunk. */
export const CHUNKS = 32;
export const CHUNK_SIZE = TERRITORY / CHUNKS;
/** Fine samples along one side of a chunk (the last is shared with the next chunk), and the metres between them. */
export const CHUNK_SAMPLES = 129;
export const SAMPLE_STEP = CHUNK_SIZE / (CHUNK_SAMPLES - 1);

export const LANDFORMS = ['mountains', 'foothills', 'canyon', 'plains', 'basin'] as const;
export type Landform = (typeof LANDFORMS)[number];

/** Where the large landforms lie. Positions are in territory widths from the centre: `s` towards the mountains, `t` along them. */
export interface Layout {
  /** The unit direction from the centre towards the mountain range. */
  nx: number; ny: number;
  /** How far the crest of the range is from the centre, and the half-width of the range. */
  crest: number; rangeWidth: number;
  /** Height of the plains at the centre, and how much they rise towards the mountains across the territory, in metres. */
  plains: number; tilt: number;
  /** How high the range stands, in metres. */
  rangeHeight: number;
  /** Canyon country: its centre, its radius, and the level of its flat tops in metres. */
  canyonS: number; canyonT: number; canyonRadius: number; cap: number;
  /** The basin: its centre, radius and depth in metres. */
  basinS: number; basinT: number; basinRadius: number; basinDepth: number;
}

export interface Stratum {
  bottom: number;
  top: number;
  /** Hard layers stand as cliffs; soft ones wear back into slopes. */
  hard: boolean;
  /** Which of the rock colours the layer has, from 0. */
  tone: number;
}

export interface Terrain {
  readonly seed: number;
  readonly layout: Readonly<Layout>;
  /** Level rock layers, lowest first. */
  readonly strata: readonly Readonly<Stratum>[];
  /** The coarse land: COARSE_N x COARSE_N heights in metres, row by row from the north-west corner. */
  readonly height: Float64Array;
  /** The worn-down land before its rock layers are stepped; the fine pass builds on this. */
  readonly base: Float64Array;
  /** The steepness of the coarse land at each coarse point, as rise over run. */
  readonly slope: Float64Array;
}

export interface Chunk {
  readonly cx: number;
  readonly cy: number;
  /** CHUNK_SAMPLES x CHUNK_SAMPLES heights in metres, row by row. */
  readonly height: Float32Array;
  /** The rock layer at the surface of each sample: an index into the terrain's strata. */
  readonly rock: Uint8Array;
}

const TOP_SHELF = 1; // the mesa tops sit this far above a layer boundary, which keeps them flat

function makeLayout(seed: number): Layout {
  const r = stream(seed, 'terrain.layout');
  let nx = 0, ny = 0, len = 0;
  do { nx = r.range(-1, 1), ny = r.range(-1, 1), len = Math.sqrt(nx * nx + ny * ny); } while (len < 0.3 || len > 1);
  const side = r.chance(0.5) ? 1 : -1;
  const plains = r.range(1050, 1350);
  return {
    nx: nx / len, ny: ny / len,
    crest: r.range(0.27, 0.34), rangeWidth: r.range(0.13, 0.17),
    plains, tilt: r.range(170, 250),
    rangeHeight: r.range(1150, 1550),
    canyonS: r.range(-0.3, -0.14), canyonT: side * r.range(0.12, 0.26), canyonRadius: r.range(0.2, 0.25),
    cap: Math.round(plains + r.range(170, 240)),
    basinS: r.range(-0.3, -0.1), basinT: -side * r.range(0.22, 0.3), basinRadius: r.range(0.1, 0.13),
    basinDepth: r.range(45, 75),
  };
}

function makeStrata(seed: number, cap: number): Stratum[] {
  const r = stream(seed, 'terrain.strata');
  const below: Stratum[] = [];
  let top = cap - TOP_SHELF, hard = true, tone = r.int(5);
  while (top > cap - 520) {
    const thick = Math.round(hard ? r.range(24, 52) : r.range(16, 34));
    tone = (tone + 1 + r.int(3)) % 5;
    below.push({ bottom: top - thick, top, hard, tone });
    top -= thick, hard = !hard;
  }
  below.reverse();
  below[0]!.bottom = 0;
  return [...below, { bottom: cap - TOP_SHELF, top: cap - TOP_SHELF + 36, hard: false, tone: (tone + 2) % 5 },
    { bottom: cap - TOP_SHELF + 36, top: 9000, hard: true, tone: (tone + 4) % 5 }];
}

interface Masks { mountains: number; foothills: number; canyon: number; basin: number; s: number; t: number }

/** How strongly each landform is present at a point, 0 to 1. `u` and `v` are in territory widths. */
function masksAt(seed: number, L: Layout, u: number, v: number): Masks {
  const du = u - 0.5, dv = v - 0.5;
  const t = dv * L.nx - du * L.ny;
  const s = du * L.nx + dv * L.ny + 0.05 * noise(seed, u * 2.5, v * 2.5, 11);
  const cs = s - L.canyonS, ct = t - L.canyonT;
  const reach = L.canyonRadius - Math.sqrt(cs * cs + ct * ct);
  const canyon = reach < -0.06 ? 0 : reach > 0.1 ? 1 : smoothstep(0, 0.035, reach + 0.045 * fbm(seed, u * 7, v * 7, 23, 3));
  const bs = s - L.basinS, bt = t - L.basinT;
  return {
    mountains: bump((s - L.crest) / L.rangeWidth),
    foothills: bump((s - L.crest) / (L.rangeWidth * 2.3)),
    canyon,
    basin: bump(Math.sqrt(bs * bs + bt * bt) / L.basinRadius),
    s, t,
  };
}

/** The land as first laid out, before any water has run over it. */
function laidOut(seed: number, L: Layout, u: number, v: number): number {
  const m = masksAt(seed, L, u, v);
  let h = L.plains + L.tilt * m.s + 28 * fbm(seed, u * 3, v * 3, 31, 3) + 6 * fbm(seed, u * 14, v * 14, 37, 2);
  h += 240 * m.foothills * (0.55 + 0.45 * fbm(seed, u * 9, v * 9, 41, 4));
  const along = 0.75 + 0.25 * noise(seed, m.t * 5 + 40, 0.5, 43);
  // the ridges are bent and the slopes broken up, so that water gathers into branching valleys
  const wu = u + 0.035 * noise(seed, u * 4, v * 4, 63), wv = v + 0.035 * noise(seed, u * 4, v * 4, 65);
  h += L.rangeHeight * along * m.mountains * (0.3 + 0.7 * ridged(seed, wu * 6, wv * 6, 47, 5));
  h += 75 * m.foothills * fbm(seed, u * 24, v * 24, 67, 3);
  h -= L.basinDepth * m.basin;
  if (m.canyon > 0) {
    // a first valley through the high ground, for water from upstream to find and deepen
    const wander = m.t - L.canyonT - 0.06 * noise(seed, m.s * 5, 0.5, 53) - 0.02 * noise(seed, m.s * 17, 0.5, 59);
    const through = smoothstep(0.006, 0.03, Math.abs(wander));
    const top = L.cap + 5 + 3 * fbm(seed, u * 40, v * 40, 61, 2);
    h += (Math.max(h, top) - h) * m.canyon * through;
  }
  return h;
}

/** Steps a height into benches and cliffs along the rock layers. */
function stepped(strata: readonly Stratum[], h: number): number {
  const layer = strata[layerAt(strata, h)]!;
  if (layer.top - layer.bottom > 1000) return h;
  const thick = layer.top - layer.bottom, t = (h - layer.bottom) / thick;
  const start = layer.hard ? 0.76 : 0.45; // hard rock: a wide bench under a sheer face; soft rock: a slope
  const s = t < start ? (t / start) * 0.08 : 0.08 + ((t - start) / (1 - start)) * 0.92;
  return layer.bottom + thick * s;
}

function layerAt(strata: readonly Stratum[], h: number): number {
  let lo = 0, hi = strata.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (h < strata[mid]!.top) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

/** The coarse pass: lays out the whole territory and wears it down. Done once when a world is created. */
export function createTerrain(seed: number): Terrain {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw new Error(`createTerrain(${seed}): a seed is a whole number from 0 to 4294967295`);
  const n = COARSE_N, layout = makeLayout(seed), strata = makeStrata(seed, layout.cap);
  const base = new Float64Array(n * n), strength = new Float64Array(n * n), canyon = new Float64Array(n * n);
  const creep = new Float64Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), v = j / (n - 1), c = j * n + i;
      base[c] = laidOut(seed, layout, u, v);
      const m = masksAt(seed, layout, u, v);
      canyon[c] = m.canyon;
      // bedded rock is cut into canyons; the open plains are worn gently and slump smooth
      strength[c] = 0.004 + 0.008 * Math.max(m.foothills, m.mountains) + 0.027 * m.canyon;
      creep[c] = (1 - m.canyon) * (1 - 0.7 * m.mountains);
    }
  erode(base, n, strength, creep, 24);
  const height = new Float64Array(n * n), slope = new Float64Array(n * n);
  for (let c = 0; c < n * n; c++) height[c] = base[c]! + (stepped(strata, base[c]!) - base[c]!) * canyon[c]!;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const dx = (base[j * n + Math.min(n - 1, i + 1)]! - base[j * n + Math.max(0, i - 1)]!) / (2 * COARSE_STEP);
      const dy = (base[Math.min(n - 1, j + 1) * n + i]! - base[Math.max(0, j - 1) * n + i]!) / (2 * COARSE_STEP);
      slope[j * n + i] = Math.sqrt(dx * dx + dy * dy);
    }
  return { seed, layout: Object.freeze(layout), strata: Object.freeze(strata.map((s) => Object.freeze(s))), height, base, slope };
}

/** A smooth surface through the coarse points (Catmull-Rom). */
function smooth(grid: Float64Array, gx: number, gy: number): number {
  const n = COARSE_N;
  const ix = Math.min(n - 2, Math.floor(gx)), iy = Math.min(n - 2, Math.floor(gy));
  const fx = gx - ix, fy = gy - iy;
  let sum = 0;
  for (let b = -1; b <= 2; b++) {
    const row = Math.min(n - 1, Math.max(0, iy + b)) * n;
    const wy = weight(b, fy);
    let line = 0;
    for (let a = -1; a <= 2; a++) line += weight(a, fx) * grid[row + Math.min(n - 1, Math.max(0, ix + a))]!;
    sum += wy * line;
  }
  return sum;
}
function weight(k: number, f: number): number {
  if (k === -1) return (((-f + 2) * f - 1) * f) / 2;
  if (k === 0) return ((3 * f - 5) * f * f + 2) / 2;
  if (k === 1) return (((-3 * f + 4) * f + 1) * f) / 2;
  return ((f - 1) * f * f) / 2;
}
function between(grid: Float64Array, gx: number, gy: number): number {
  const n = COARSE_N;
  const ix = Math.min(n - 2, Math.floor(gx)), iy = Math.min(n - 2, Math.floor(gy));
  const fx = gx - ix, fy = gy - iy, c = iy * n + ix;
  const top = grid[c]! + (grid[c + 1]! - grid[c]!) * fx, bottom = grid[c + n]! + (grid[c + n + 1]! - grid[c + n]!) * fx;
  return top + (bottom - top) * fy;
}

/** The fine pass: the height in metres at any point of the territory. */
export function heightAt(terrain: Terrain, x: number, y: number): number {
  x = x < 0 ? 0 : x > TERRITORY ? TERRITORY : x;
  y = y < 0 ? 0 : y > TERRITORY ? TERRITORY : y;
  const gx = x / COARSE_STEP, gy = y / COARSE_STEP;
  // small-scale roughness: little on level ground, more on steep ground
  const rough = 0.12 + Math.min(2.2, between(terrain.slope, gx, gy) * 3.5);
  let h = smooth(terrain.base, gx, gy) + rough * fbm(terrain.seed, x / 18, y / 18, 71, 3);
  // the roughness goes on before the rock layers are stepped, so benches stay level and cliffs ragged
  const canyon = masksAt(terrain.seed, terrain.layout, x / TERRITORY, y / TERRITORY).canyon;
  if (canyon > 0) h += (stepped(terrain.strata, h) - h) * canyon;
  return h;
}

/** The rock layer found at a height: an index into the terrain's strata. */
export function rockAt(terrain: Terrain, height: number): number {
  return layerAt(terrain.strata, height);
}

/** The large landform a point belongs to. */
export function landformAt(terrain: Terrain, x: number, y: number): Landform {
  const m = masksAt(terrain.seed, terrain.layout, clamp01(x / TERRITORY), clamp01(y / TERRITORY));
  if (m.mountains > 0.3) return 'mountains';
  if (m.canyon > 0.5) return 'canyon';
  if (m.basin > 0.3) return 'basin';
  if (m.foothills > 0.3) return 'foothills';
  return 'plains';
}

/** The fine detail of one chunk. Depends only on the terrain and the chunk's position. */
export function generateChunk(terrain: Terrain, cx: number, cy: number): Chunk {
  if (!Number.isInteger(cx) || !Number.isInteger(cy) || cx < 0 || cy < 0 || cx >= CHUNKS || cy >= CHUNKS)
    throw new Error(`generateChunk(${cx}, ${cy}): chunks run from 0 to ${CHUNKS - 1}`);
  const n = CHUNK_SAMPLES, height = new Float32Array(n * n), rock = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) {
    const y = (cy * (n - 1) + j) * SAMPLE_STEP;
    for (let i = 0; i < n; i++) {
      const h = heightAt(terrain, (cx * (n - 1) + i) * SAMPLE_STEP, y);
      height[j * n + i] = h;
      rock[j * n + i] = layerAt(terrain.strata, h);
    }
  }
  return { cx, cy, height, rock };
}

/** A fingerprint of the coarse land, from which all fine detail follows. */
export function terrainHash(terrain: Terrain): string {
  const h = hasher().str('dustline-terrain-1').u32(terrain.seed).value(terrain.layout).value(terrain.strata);
  for (let c = 0; c < terrain.base.length; c++) h.num(terrain.base[c]!);
  return h.digest();
}
