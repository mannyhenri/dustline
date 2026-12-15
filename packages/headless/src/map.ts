// A shaded map of a territory as an SVG picture: height tints, rock layers in canyon country, and
// light from the north-west. `map.ts <seed...>` writes out/maps/territory-<seed>.svg and .png.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { TERRITORY, createTerrain, heightAt, landformAt, rockAt, seedFrom } from '@dustline/world';
import type { Terrain } from '@dustline/world';
import { chromePath, shoot } from './shot.ts';

type Rgb = [number, number, number];
const LOW: Rgb[] = [[133, 143, 104], [171, 164, 118], [201, 178, 128], [176, 140, 104], [140, 118, 104], [168, 160, 156], [236, 234, 230]];
const ROCK: Rgb[] = [[168, 84, 58], [204, 122, 76], [226, 170, 116], [150, 66, 52], [214, 142, 96]];

function ramp(stops: Rgb[], t: number): Rgb {
  const p = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1), i = Math.floor(p), f = p - i;
  const a = stops[i]!, b = stops[i + 1]!;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** The map, `cells` squares on a side, each drawn `px` pixels wide. */
export function mapSvg(terrain: Terrain, cells = 320, px = 3): string {
  const step = TERRITORY / cells;
  const h = new Float64Array((cells + 1) * (cells + 1));
  let lo = Infinity, hi = -Infinity;
  for (let j = 0; j <= cells; j++)
    for (let i = 0; i <= cells; i++) {
      const v = heightAt(terrain, i * step, j * step);
      h[j * (cells + 1) + i] = v;
      lo = Math.min(lo, v), hi = Math.max(hi, v);
    }
  const out: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${cells * px}" height="${cells * px}" viewBox="0 0 ${cells * px} ${cells * px}" shape-rendering="crispEdges">`];
  for (let j = 0; j < cells; j++) {
    let run = '', start = 0;
    const flush = (i: number) => { if (run) out.push(`<rect x="${start * px}" y="${j * px}" width="${(i - start) * px}" height="${px}" fill="${run}"/>`); };
    for (let i = 0; i < cells; i++) {
      const a = h[j * (cells + 1) + i]!, b = h[j * (cells + 1) + i + 1]!, c = h[(j + 1) * (cells + 1) + i]!, d = h[(j + 1) * (cells + 1) + i + 1]!;
      const mid = (a + b + c + d) / 4, dx = (b + d - a - c) / (2 * step), dy = (c + d - a - b) / (2 * step);
      // light from the north-west, half way up the sky
      const lit = (0.5 * dx + 0.5 * dy + 0.7071) / Math.sqrt(dx * dx + dy * dy + 1);
      const shade = 0.42 + 0.8 * Math.round(Math.max(0, Math.min(1, lit * 1.05)) * 12) / 12;
      const x = (i + 0.5) * step, y = (j + 0.5) * step;
      const tint = landformAt(terrain, x, y) === 'canyon'
        ? ROCK[terrain.strata[rockAt(terrain, mid)]!.tone]!
        : ramp(LOW, (Math.round(((mid - lo) / (hi - lo)) * 24) / 24));
      const fill = '#' + tint.map((v) => Math.max(0, Math.min(255, Math.round(v * shade))).toString(16).padStart(2, '0')).join('');
      if (fill !== run) { flush(i); run = fill; start = i; }
    }
    flush(cells);
  }
  out.push('</svg>');
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(fileURLToPath(new URL('../../..', import.meta.url)), 'out', 'maps');
  mkdirSync(dir, { recursive: true });
  for (const text of process.argv.slice(2).length ? process.argv.slice(2) : ['1884']) {
    const seed = seedFrom(text), t0 = performance.now();
    const terrain = createTerrain(seed), coarse = performance.now() - t0;
    const svg = mapSvg(terrain), file = join(dir, `territory-${seed}`);
    writeFileSync(`${file}.svg`, svg);
    if (chromePath()) shoot(svg, `${file}.png`, 960, 960);
    console.log(`seed ${seed}: coarse pass ${coarse.toFixed(0)} ms, out/maps/territory-${seed}.svg (${svg.length} bytes)`);
  }
}
