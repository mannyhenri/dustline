// The world generator: terrain, water, climate, plants, settlements, trails. Deterministic, no graphics.
export { hashAt, hashText, mix, seedFrom, stream, streamFrom, valueAt } from './random.ts';
export type { Stream, StreamState } from './random.ts';
export { frozenCopy, hasher } from './hash.ts';
export type { Hasher } from './hash.ts';
export { bump, clamp01, fbm, noise, ridged, smoothstep } from './noise.ts';
export { erode, route } from './erosion.ts';
export type { Flow } from './erosion.ts';
export {
  CHUNKS, CHUNK_SAMPLES, CHUNK_SIZE, COARSE_N, COARSE_STEP, LANDFORMS, SAMPLE_STEP, TERRITORY, createTerrain,
  generateChunk, heightAt, landformAt, rockAt, terrainHash,
} from './terrain.ts';
export type { Chunk, Landform, Layout, Stratum, Terrain } from './terrain.ts';
