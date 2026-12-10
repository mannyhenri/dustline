// Scenery drawn from flat shapes: banded skies, clouds, mesas, plants, and the rider seen from behind.
// Positions are in canvas pixels unless a function says otherwise.
import { circle, dPoly, dSmooth, ellipse, g, n, path, poly, rect, rng } from './svg.ts';
import { INK } from './style.ts';
import type { SkyPalette } from './style.ts';

/** Flat horizontal sky bands. `edges` are the y positions where each band ends. */
export function skyBands(p: SkyPalette, edges: number[] = [86, 206, 312, 382, 470, 700]): string {
  let out = '';
  let top = 0;
  p.sky.forEach((fill, i) => {
    const bottom = edges[i] ?? 1131;
    out += rect(0, top, 2000, bottom - top + 1, { fill });
    top = bottom;
  });
  return out;
}

// Cloud outlines drawn by hand after the designs, in fractions of the cloud's width (x, from the left
// end of the base) and height (y, upward from the base). `top` runs left to right along the lit edge,
// `bottom` returns right to left under it; `shade` is the flat shadow below, `over` the shaded flanks
// drawn on top of the lit part, and `wisps` the lit streaks lying on the shadow.
interface CloudShape { top: number[]; bottom: number[]; shade: number[][]; over: number[][]; wisps: number[][] }
const CLOUD_HEAP: CloudShape = {
  top: [0.0, 0.0, 0.042, 0.063, 0.089, 0.089, 0.119, 0.142, 0.136, 0.232, 0.166, 0.274, 0.196, 0.379, 0.243, 0.442, 0.281, 0.511, 0.308, 0.458, 0.362, 0.537, 0.38, 0.626, 0.427, 0.653, 0.48, 0.668, 0.492, 0.789, 0.518, 0.916, 0.563, 0.968, 0.587, 1.037, 0.635, 1.089, 0.676, 1.079, 0.708, 0.958, 0.73, 0.853, 0.753, 0.684, 0.789, 0.774, 0.83, 0.758, 0.848, 0.642, 0.884, 0.6, 0.902, 0.526, 0.931, 0.589, 0.979, 0.6, 0.996, 0.537, 1.0, 0.442],
  bottom: [0.907, 0.442, 0.89, 0.526, 0.854, 0.547, 0.819, 0.537, 0.801, 0.432, 0.753, 0.368, 0.694, 0.405, 0.652, 0.432, 0.611, 0.421, 0.593, 0.3, 0.552, 0.274, 0.492, 0.326, 0.433, 0.316, 0.421, 0.221, 0.326, 0.211, 0.291, 0.168, 0.225, 0.116, 0.172, 0.063, 0.113, 0.074, 0.089, 0.0],
  shade: [[0.297, 0.189, 0.421, 0.232, 0.593, 0.326, 0.617, 0.484, 0.801, 0.484, 0.919, 0.563, 1.0, 0.537, 1.014, 0.484, 1.032, 0.353, 1.079, 0.326, 1.112, 0.263, 0.979, 0.232, 0.86, 0.211, 0.86, 0.179, 0.67, 0.116, 0.688, 0.053, 0.563, 0.037, 0.457, 0.032, 0.451, 0.0, 0.326, -0.032, 0.255, -0.021, 0.261, -0.042, 0.053, -0.021, 0.113, 0.021, 0.178, 0.053, 0.225, 0.089]],
  over: [[0.703, 0.979, 0.73, 0.853, 0.753, 0.684, 0.73, 0.668, 0.694, 0.6, 0.656, 0.632, 0.688, 0.695, 0.696, 0.811], [0.998, 0.547, 1.014, 0.484, 1.032, 0.353, 0.991, 0.432]],
  wisps: [[0.427, 0.205, 0.469, 0.216, 0.492, 0.189, 0.445, 0.179]],
};
const CLOUD_BANK: CloudShape = {
  top: [0.0, 0.0, 0.044, 0.113, 0.1, 0.133, 0.15, 0.113, 0.167, 0.233, 0.222, 0.333, 0.261, 0.42, 0.317, 0.447, 0.333, 0.7, 0.383, 0.867, 0.444, 1.0, 0.489, 1.08, 0.533, 0.98, 0.544, 0.833, 0.556, 0.7, 0.606, 0.767, 0.656, 0.72, 0.68, 0.567, 0.683, 0.447, 0.756, 0.4, 0.778, 0.333, 0.844, 0.38, 0.906, 0.333, 0.944, 0.247, 1.0, 0.167],
  bottom: [0.889, 0.2, 0.778, 0.233, 0.667, 0.267, 0.567, 0.3, 0.544, 0.267, 0.511, 0.353, 0.378, 0.3, 0.267, 0.167, 0.222, 0.153, 0.211, 0.1, 0.111, 0.047, 0.067, -0.02],
  shade: [[0.211, 0.133, 0.378, 0.333, 0.511, 0.38, 0.567, 0.333, 1.0, 0.167, 0.778, 0.113, 0.567, 0.067, 0.561, -0.033, 0.356, -0.033, 0.367, 0.033, 0.278, 0.0, 0.267, -0.047, 0.078, -0.02, 0.211, 0.067]],
  over: [[0.531, 0.993, 0.544, 0.833, 0.556, 0.7, 0.538, 0.753], [0.673, 0.62, 0.684, 0.447, 0.667, 0.487]],
  wisps: [],
};
const CLOUD_WISP: CloudShape = {
  top: [0.0, 0.0, 0.195, 0.571, 0.341, 0.429, 0.537, 0.286, 0.732, 0.786, 0.878, 0.357, 1.0, 0.0],
  bottom: [0.732, 0.071, 0.293, 0.143],
  shade: [[0.293, 0.214, 1.0, 0.0, 0.537, -0.357, 0.049, -0.143]],
  over: [],
  wisps: [],
};

/**
 * A cumulus cloud: an uneven heap of lit lobes over a flat shadow that trails off in thin points.
 * `x,y` is the left end of its base. Tall clouds are heaps, lower ones banks, very flat ones wisps.
 */
export function cloud(x: number, y: number, w: number, h: number, p: SkyPalette, seed = 1): string {
  const r = rng(seed * 131 + 7);
  const shape = h / w >= 0.195 ? CLOUD_HEAP : h / w >= 0.14 ? CLOUD_BANK : CLOUD_WISP;
  const jx = shape === CLOUD_WISP ? 0.02 : 0.008, jy = shape === CLOUD_WISP ? 0.1 : 0.025;
  const at = (q: number[], fixedEnds: boolean): number[] => {
    const out: number[] = [];
    for (let i = 0; i < q.length; i += 2) {
      const end = fixedEnds && (i === 0 || i === q.length - 2);
      out.push(x + w * (q[i]! + (end ? 0 : (r() - 0.5) * jx)), y - h * (q[i + 1]! + (end ? 0 : (r() - 0.5) * jy)));
    }
    return out;
  };
  // the lit edge: every stretch of the outline swells outward in one or more small scallops
  const top = at(shape.top, true);
  let lit = `M${n(top[0]!)} ${n(top[1]!)}`;
  const scallop = Math.max(h * 0.2, w * 0.03);
  for (let i = 2; i < top.length; i += 2) {
    const x0 = top[i - 2]!, y0 = top[i - 1]!, dx = top[i]! - x0, dy = top[i + 1]! - y0;
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.max(1, Math.round(len / scallop));
    for (let m = 1; m <= k; m++) {
      const bulge = (len / k) * (0.14 + r() * 0.14);
      const mx = x0 + (dx * (m - 0.5)) / k + (dy / len) * bulge, my = y0 + (dy * (m - 0.5)) / k - (dx / len) * bulge;
      lit += `Q${n(mx)} ${n(my)} ${n(x0 + (dx * m) / k)} ${n(y0 + (dy * m) / k)}`;
    }
  }
  lit += dPoly(at(shape.bottom, false), false).replace('M', 'L') + 'Z';
  let out = '';
  for (const q of shape.shade) out += path(dPoly(at(q, false)), { fill: p.cloudShade });
  out += path(lit, { fill: p.cloudLit });
  for (const q of shape.over) out += path(dPoly(at(q, false)), { fill: p.cloudShade });
  for (const q of shape.wisps) out += path(dPoly(at(q, false)), { fill: p.cloudLit });
  return out;
}

/** A jagged skyline filled down to `baseY`. `peaks` are x,y pairs from left to right. */
export function ridge(peaks: number[], baseY: number, fill: string, a: Record<string, string | number> = {}): string {
  const p = [peaks[0]!, baseY, ...peaks, peaks[peaks.length - 2]!, baseY];
  return poly(p, { fill, ...a });
}

/** A rolling line of hills made from a seed. */
export function hills(x0: number, x1: number, y: number, amp: number, baseY: number, fill: string, seed = 1, step = 60): string {
  const r = rng(seed * 977 + 3);
  const p: number[] = [x0, baseY, x0, y];
  let yy = y;
  for (let x = x0 + step; x < x1; x += step) {
    yy = y + (r() - 0.5) * 2 * amp;
    p.push(x, yy);
  }
  p.push(x1, y, x1, baseY);
  return path(dSmooth(p.slice(2, -2)) + `L${n(x1)} ${n(baseY)}L${n(x0)} ${n(baseY)}Z`, { fill });
}

/** A pine: stacked dark tiers with a lit side. `x,y` is the foot. */
export function pine(x: number, y: number, h: number, p: SkyPalette): string {
  const w = h * 0.42;
  let dark = '', lit = '';
  for (let i = 0; i < 4; i++) {
    const top = y - h + (h * 0.8 * i) / 4;
    const bot = y - h + (h * 0.8 * (i + 1.5)) / 4;
    const hw = (w / 2) * ((i + 1.2) / 4.2);
    dark += `M${n(x)} ${n(top)}L${n(x + hw)} ${n(bot)}L${n(x - hw)} ${n(bot)}Z`;
    lit += `M${n(x)} ${n(top + 2)}L${n(x + hw * 0.9)} ${n(bot - 1)}L${n(x + hw * 0.25)} ${n(bot - 1)}Z`;
  }
  return rect(x - h * 0.03, y - h * 0.15, h * 0.06, h * 0.15, { fill: INK }) + path(dark, { fill: p.tree }) + path(lit, { fill: p.treeLit, opacity: 0.7 });
}

/** A row of pines scattered along a line from (x0,y0) to (x1,y1). */
export function pines(x0: number, y0: number, x1: number, y1: number, count: number, h: number, p: SkyPalette, seed = 1): string {
  const r = rng(seed * 313 + 11);
  const items: [number, number, number][] = [];
  for (let i = 0; i < count; i++) {
    const t = (i + r() * 0.8) / count;
    items.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (r() - 0.5) * h * 0.5, h * (0.6 + r() * 0.7)]);
  }
  items.sort((a, b) => a[1] - b[1]);
  return items.map(([x, y, hh]) => pine(x, y, hh, p)).join('');
}

/** A round shrub or distant tree. */
export function shrub(x: number, y: number, r: number, fill: string, lit?: string): string {
  const d = `M${n(x - r)} ${n(y)}C${n(x - r * 1.1)} ${n(y - r * 0.9)} ${n(x - r * 0.3)} ${n(y - r * 1.5)} ${n(x)} ${n(y - r * 1.1)}C${n(x + r * 0.5)} ${n(y - r * 1.5)} ${n(x + r * 1.2)} ${n(y - r * 0.8)} ${n(x + r)} ${n(y)}Z`;
  return path(d, { fill }) + (lit ? path(`M${n(x)} ${n(y - r * 1.05)}C${n(x + r * 0.5)} ${n(y - r * 1.4)} ${n(x + r * 1.1)} ${n(y - r * 0.8)} ${n(x + r * 0.9)} ${n(y - r * 0.3)}C${n(x + r * 0.4)} ${n(y - r * 0.7)} ${n(x + r * 0.2)} ${n(y - r * 0.8)} ${n(x)} ${n(y - r * 1.05)}Z`, { fill: lit }) : '');
}

/** A line of shrubs, as along a river bank. */
export function shrubs(x0: number, y0: number, x1: number, y1: number, count: number, r0: number, fill: string, lit: string | undefined, seed = 1): string {
  const r = rng(seed * 71 + 5);
  let out = '';
  for (let i = 0; i < count; i++) {
    const t = (i + r() * 0.9) / count;
    out += shrub(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (r() - 0.5) * r0, r0 * (0.6 + r() * 0.8), fill, lit);
  }
  return out;
}

/** Sagebrush: a grey-green spray of spiky stems. */
export function sage(x: number, y: number, s: number, seed = 1, fill = '#7d8f78', dark = '#55685a'): string {
  const r = rng(seed * 53 + 9);
  let back = '', front = '';
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * (0.08 + 0.84 * r());
    const len = s * (0.55 + r() * 0.6);
    const bx = x + (r() - 0.5) * s * 0.5;
    const tx = bx + Math.cos(a) * len, ty = y + Math.sin(a) * len * 0.9;
    const w = s * 0.07;
    const blade = `M${n(bx - w)} ${n(y)}L${n(tx)} ${n(ty)}L${n(bx + w)} ${n(y)}Z`;
    if (i % 2) back += blade; else front += blade;
  }
  return ellipse(x, y - s * 0.3, s * 0.7, s * 0.42, { fill: dark }) + path(back, { fill: dark }) + ellipse(x + s * 0.05, y - s * 0.35, s * 0.55, s * 0.32, { fill }) + path(front, { fill });
}

/** A boulder with a lit top and shadowed side. `x,y` is the left end of its base. */
export function rock(x: number, y: number, w: number, h: number, p: SkyPalette, o: { lit?: string; side?: string; shadow?: string } = {}): string {
  const lit = o.lit ?? '#e8a870', side = o.side ?? '#b5745a', sh = o.shadow ?? p.shadow;
  const body = [x, y, x + w * 0.1, y - h * 0.6, x + w * 0.35, y - h, x + w * 0.7, y - h * 0.9, x + w * 0.95, y - h * 0.4, x + w, y];
  const shade = [x + w * 0.55, y, x + w * 0.5, y - h * 0.55, x + w * 0.7, y - h * 0.9, x + w * 0.95, y - h * 0.4, x + w, y];
  return poly([x + w * 0.5, y, x + w * 1.5, y - h * 0.05, x + w * 1.4, y + h * 0.12, x + w * 0.3, y + h * 0.1], { fill: sh, opacity: 0.8 })
    + poly(body, { fill: lit, stroke: INK, 'stroke-width': Math.max(1, w / 60), 'stroke-linejoin': 'round' }) + poly(shade, { fill: side });
}

/** One tuft of grass blades. */
export function tuft(x: number, y: number, h: number, fill: string, seed = 1, blades = 7): string {
  const r = rng(seed * 17 + 1);
  let d = '';
  for (let i = 0; i < blades; i++) {
    const lean = (i / (blades - 1) - 0.5) * 1.5 + (r() - 0.5) * 0.3;
    const len = h * (0.6 + r() * 0.5);
    const bx = x + (i - blades / 2) * h * 0.06;
    const tx = bx + Math.sin(lean) * len * 0.8, ty = y - Math.cos(lean) * len;
    const w = h * 0.05;
    d += `M${n(bx - w)} ${n(y)}Q${n(bx + (tx - bx) * 0.3 - w)} ${n(y - len * 0.6)} ${n(tx)} ${n(ty)}Q${n(bx + (tx - bx) * 0.3 + w)} ${n(y - len * 0.5)} ${n(bx + w)} ${n(y)}Z`;
  }
  return path(d, { fill });
}

/** Tufts scattered over a four-cornered patch; blades grow taller toward the bottom of the screen. */
export function grass(quad: number[], count: number, hNear: number, fills: string[], seed = 1, hFar = hNear * 0.3): string {
  const r = rng(seed * 2909 + 13);
  const [ax, ay, bx, by, cx, cy, dx, dy] = quad as [number, number, number, number, number, number, number, number];
  const items: [number, number, number, string, number][] = [];
  for (let i = 0; i < count; i++) {
    const u = r(), v = Math.pow(r(), 0.8);
    const tx = ax + (bx - ax) * u, ty = ay + (by - ay) * u;
    const ux = dx + (cx - dx) * u, uy = dy + (cy - dy) * u;
    items.push([tx + (ux - tx) * v, ty + (uy - ty) * v, hFar + (hNear - hFar) * v, fills[Math.floor(r() * fills.length)]!, i]);
  }
  items.sort((a, b) => a[1] - b[1]);
  return items.map(([x, y, h, f, i]) => tuft(x, y, h * (0.7 + r() * 0.6), f, seed * 31 + i)).join('');
}

/** A far-off frontier town: a row of buildings, a steeple and a water tower. `x,y` is the left end of the street. */
export function distantTown(x: number, y: number, s: number, o: { wall?: string[]; roof?: string; dark?: string } = {}): string {
  const walls = o.wall ?? ['#f3e2c0', '#e2b98a', '#d99a6a', '#f0d3a0'];
  const roof = o.roof ?? '#6a4a52', dark = o.dark ?? '#3c2a2c';
  const r = rng(97);
  let out = '';
  let bx = x;
  for (let i = 0; i < 13; i++) {
    const w = (22 + r() * 22) * s, h = (12 + r() * 16) * s;
    const fill = walls[i % walls.length]!;
    out += rect(bx, y - h, w, h, { fill, stroke: dark, 'stroke-width': 0.8 * s });
    if (i % 3 === 0) out += poly([bx - 2 * s, y - h, bx + w / 2, y - h - 8 * s, bx + w + 2 * s, y - h], { fill: roof });
    else out += rect(bx - 1 * s, y - h - 3 * s, w + 2 * s, 3 * s, { fill: roof });
    for (let k = 0; k < 3; k++) out += rect(bx + w * (0.15 + 0.28 * k), y - h * 0.62, w * 0.12, h * 0.3, { fill: dark });
    bx += w + (r() * 6 - 1) * s;
  }
  const cxs = x + 238 * s;
  out += rect(cxs - 5 * s, y - 44 * s, 10 * s, 30 * s, { fill: '#f6ead0', stroke: dark, 'stroke-width': 0.8 * s })
    + poly([cxs - 6 * s, y - 44 * s, cxs, y - 66 * s, cxs + 6 * s, y - 44 * s], { fill: roof });
  const tx = x + 352 * s;
  out += path(`M${n(tx - 13 * s)} ${n(y)}L${n(tx - 9 * s)} ${n(y - 38 * s)}M${n(tx + 13 * s)} ${n(y)}L${n(tx + 9 * s)} ${n(y - 38 * s)}M${n(tx)} ${n(y)}L${n(tx)} ${n(y - 38 * s)}M${n(tx - 12 * s)} ${n(y - 10 * s)}L${n(tx + 10 * s)} ${n(y - 28 * s)}M${n(tx + 12 * s)} ${n(y - 10 * s)}L${n(tx - 10 * s)} ${n(y - 28 * s)}`, { stroke: dark, 'stroke-width': 1.6 * s, fill: 'none' })
    + rect(tx - 13 * s, y - 60 * s, 26 * s, 23 * s, { fill: '#9a5a44', stroke: dark, 'stroke-width': 0.8 * s })
    + poly([tx - 15 * s, y - 60 * s, tx, y - 70 * s, tx + 15 * s, y - 60 * s], { fill: roof });
  return out;
}

/** A timber railway trestle from x0 to x1 with its deck at `y`. */
export function trestle(x0: number, x1: number, y: number, h: number, stroke = '#4a3440'): string {
  let d = `M${n(x0)} ${n(y)}L${n(x1)} ${n(y)}M${n(x0)} ${n(y + h * 0.45)}L${n(x1)} ${n(y + h * 0.45)}`;
  const step = h * 0.9;
  for (let x = x0 + step / 2; x < x1; x += step) {
    d += `M${n(x)} ${n(y)}L${n(x)} ${n(y + h)}M${n(x)} ${n(y)}L${n(x + step)} ${n(y + h * 0.45)}M${n(x + step)} ${n(y)}L${n(x)} ${n(y + h * 0.45)}`;
  }
  return rect(x0, y - h * 0.12, x1 - x0, h * 0.16, { fill: stroke }) + path(d, { fill: 'none', stroke, 'stroke-width': Math.max(1, h * 0.07) });
}

/** A far-off train heading left, with a trail of smoke. `x,y` is the front wheel on the rail. */
export function distantTrain(x: number, y: number, s: number, o: { body?: string; smoke?: string } = {}): string {
  const body = o.body ?? '#33262c', smoke = o.smoke ?? '#fbf0d8';
  let out = '';
  out += path(dSmooth([x + 8 * s, y - 20 * s, x + 30 * s, y - 34 * s, x + 62 * s, y - 38 * s, x + 96 * s, y - 46 * s, x + 128 * s, y - 44 * s, x + 122 * s, y - 38 * s, x + 96 * s, y - 36 * s, x + 64 * s, y - 28 * s, x + 34 * s, y - 24 * s, x + 14 * s, y - 16 * s], true), { fill: smoke });
  out += rect(x, y - 12 * s, 26 * s, 10 * s, { fill: body }) + rect(x + 16 * s, y - 18 * s, 12 * s, 16 * s, { fill: body }) + rect(x + 5 * s, y - 19 * s, 4 * s, 8 * s, { fill: body });
  for (let i = 0; i < 3; i++) out += rect(x + (31 + i * 22) * s, y - 15 * s, 20 * s, 13 * s, { fill: i === 1 ? '#6a3a34' : body });
  return out + rect(x - 2 * s, y - 2 * s, 100 * s, 2 * s, { fill: body });
}

/** Flat star specks for a night sky. */
export function stars(count: number, seed = 1, maxY = 600, fill = '#f4e9c8'): string {
  const r = rng(seed * 4099 + 17);
  let out = '';
  for (let i = 0; i < count; i++) out += circle(r() * 2000, r() * maxY, 0.7 + r() * r() * 2.2, { fill, opacity: 0.55 + r() * 0.45 });
  return out;
}

/** A flat disc sun or moon with an optional halo band. */
export function disc(cx: number, cy: number, r: number, fill: string, halo?: string): string {
  return (halo ? circle(cx, cy, r * 1.5, { fill: halo, opacity: 0.35 }) : '') + circle(cx, cy, r, { fill });
}

export interface RiderColors {
  horse: string; horseLit: string; horseShade: string; mane: string;
  coat: string; coatLit: string; coatShade: string;
  hat: string; hatShade: string; hair: string;
  trousers: string; boot: string; bedroll: string; bedrollShade: string; bag: string; sock: string;
  shadow: string; dust: string; outline: string;
}

export const RIDER_EVENING: RiderColors = {
  horse: '#c15730', horseLit: '#cf6537', horseShade: '#b3532e', mane: '#c4592f',
  coat: '#bf7a3c', coatLit: '#c98743', coatShade: '#8f5a2c',
  hat: '#964e3a', hatShade: '#5c3029', hair: '#140c09',
  trousers: '#795b5c', boot: '#8a4a2f', bedroll: '#eca460', bedrollShade: '#8a5c40', bag: '#b0664e', sock: '#fdd69c',
  shadow: '#684541', dust: '#fed49a', outline: INK,
};

/**
 * The player on horseback, cantering away from the camera to the upper right and seen from behind
 * and a little to the left, long coat flying. `x,y` is the ground under the horse and `s` the scale
 * (1 is the size on the riding screen, about 650 pixels tall).
 */
export function riderBack(x: number, y: number, s: number, c: RiderColors = RIDER_EVENING, o: { dust?: boolean; shadow?: boolean } = {}): string {
  const round = { 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
  const ol = { stroke: c.outline, 'stroke-width': 3.4, ...round } as const;
  const dark = '#3a241b';   // the darkest flat tone: fold shadows, shaded legs, hooves
  const deep = '#55291f';   // hair of the tail in shade
  const gold = '#eeb060';
  /** An ink line of the given weight. */
  const ink = (d: string, w = 2.6) => path(d, { fill: 'none', stroke: c.outline, 'stroke-width': w, ...round });
  /** A flat patch with no outline. */
  const flat = (q: number[], fill: string, opacity?: number) => path(dPoly(q), { fill, opacity });
  /** A patch of deep shade, very slightly swollen so that it joins the ink beside it. */
  const fold = (q: number[]) => path(dPoly(q), { fill: dark, stroke: dark, 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
  /** A strap: a pale band over a wider ink one. */
  const strap = (d: string, w: number, fill: string) => path(d, { fill: 'none', stroke: c.outline, 'stroke-width': w + 3.8, ...round })
    + path(d, { fill: 'none', stroke: fill, 'stroke-width': w, ...round });
  const parts: string[] = [];

  // cast shadow, thrown forward and to the right: two bands from the legs, then the horse and the rider's hat
  if (o.shadow !== false) {
    parts.push(flat([771, 1122, 796, 1093, 833, 1078, 869, 1053, 900, 1037, 844, 1040, 814, 1045, 786, 1050, 785, 1040, 814, 1031, 844, 1024, 866, 1022,
      900, 1015, 916, 1006, 869, 1009, 854, 1009, 887, 997, 902, 987, 947, 980, 1003, 973, 955, 974, 978, 967, 1014, 960, 1040, 958, 1047, 951, 1031, 948,
      1062, 946, 1069, 942, 1091, 942, 1093, 947, 1114, 948, 1094, 952, 1080, 955, 1082, 964, 1102, 967, 1096, 978, 1073, 982, 1062, 989, 1064, 1000,
      1054, 1009, 1014, 1022, 1011, 1018, 982, 1036, 942, 1044, 920, 1047, 887, 1067, 851, 1085, 807, 1111, 775, 1128], c.shadow, 0.92));
  }
  // dust kicked up behind: flat pale puffs with a mid tone lying across them
  if (o.dust !== false) {
    const mid = '#df925c';
    parts.push(flat([500, 1131, 498, 1098, 497, 1092, 521, 1063, 545, 1055, 566, 1063, 572, 1055, 582, 1048, 578, 1032, 590, 1014, 620, 1000, 644, 1003,
      659, 990, 671, 988, 689, 993, 704, 1005, 709, 1014, 719, 1030, 722, 1044, 719, 1052, 732, 1051, 738, 1062, 740, 1074, 737, 1082, 740, 1110, 742, 1131], c.dust));
    parts.push(flat([677, 1032, 683, 1024, 707, 1027, 709, 1013, 720, 1035, 722, 1047, 719, 1052, 720, 1065, 717, 1078, 710, 1083, 695, 1080, 680, 1086,
      668, 1100, 671, 1116, 656, 1122, 638, 1124, 629, 1131, 557, 1131, 569, 1107, 572, 1100, 596, 1095, 623, 1100, 635, 1078, 638, 1068, 656, 1065,
      680, 1068, 693, 1046, 690, 1040], mid));
    parts.push(flat([714, 1083, 740, 1080, 737, 1101, 719, 1101], mid) + flat([518, 1131, 533, 1122, 545, 1125, 557, 1131], mid) + flat([707, 1131, 712, 1125, 725, 1126, 728, 1131], mid));
  }

  // the far foreleg, glimpsed in shade under the belly
  parts.push(path(dSmooth([803, 930, 822, 931, 825, 950, 822, 966, 814, 975, 804, 972, 799, 956], true), { fill: dark, ...ol }));
  parts.push(flat([812, 938, 821, 938, 822, 956, 815, 962], '#5b382e'));
  // the lifted foreleg: dark cannon, pale pastern, the sole of the hoof turned to the camera
  parts.push(path(dPoly([846, 880, 878, 876, 875, 905, 873, 925, 871, 937, 864, 948, 852, 948, 848, 935, 847, 915]), { fill: dark, ...ol }));
  parts.push(flat([868, 882, 876, 880, 873, 905, 871, 918, 867, 905], c.horse));
  parts.push(path(dPoly([846, 952, 853, 945, 859, 945, 861, 952, 860, 972, 855, 976, 850, 968, 847, 962, 841, 962, 840, 957]), { fill: c.sock, ...ol, 'stroke-width': 3 }));
  parts.push(path(dSmooth([826, 977, 832, 968, 843, 967, 850, 975, 849, 986, 843, 994, 833, 994, 826, 988], true), { fill: dark, ...ol }));

  // neck, seen under the rider's arm
  parts.push(flat([843, 650, 852, 650, 860, 651, 870, 654, 880, 658, 886, 666, 892, 676, 898, 688, 903, 698, 905, 726, 880, 708, 846, 680], c.horse));
  // head in near profile, turned a little away: poll, brow, long nose, muzzle, jaw
  parts.push(path(dPoly([884, 634, 892, 630, 898, 622, 898, 616, 910, 610, 913, 607, 918, 623, 920, 628, 924, 631, 927, 635, 930, 640, 930, 644, 926.5, 647, 927, 654,
    928, 662, 928, 676, 930, 681, 932, 688, 934, 695, 936, 700, 936, 705, 934, 710, 931, 716, 927, 718.5, 918, 719.5, 913, 717, 910, 712, 910, 707, 906, 704,
    903, 698, 898, 687, 892, 677, 886, 667, 880, 657, 884, 646]), { fill: c.horse, ...ol, 'stroke-width': 3.6 }));
  parts.push(flat([911, 656, 922, 657, 924, 670, 924, 682, 912, 682, 910, 672], c.horseShade) + flat([912, 708, 924, 707, 933, 700, 934, 708, 930, 715, 918, 717, 913, 714], c.horseShade));
  parts.push(fold([904, 672, 910, 672, 911, 684, 918, 686, 920, 690, 919, 696, 914, 700, 908, 703, 903, 697, 904, 686]));
  // bridle: cheek strap past the ring, noseband, throat latch, bit and the line of the mouth
  parts.push(path('M906 614L914 629L917 636L919.5 641L923 657L925.5 676L927 690', { fill: 'none', stroke: c.outline, 'stroke-width': 5.6, ...round })
    + path('M907 616L914 629L917 636L919.5 641L923 657L925.5 676L926.5 689', { fill: 'none', stroke: c.horseShade, 'stroke-width': 2, ...round }));
  parts.push(ink('M915 640C911 643 908 648 907.5 656L907 673', 3.4) + ink('M916 683L930 686M909 698L926 698M906 705L920 705', 3.2) + ink('M921 643L930 643.5M902 656L895 679', 2.2));
  parts.push(path('M922 691L927 693L926 698L921 696Z', { fill: gold, stroke: c.outline, 'stroke-width': 1.2 }));
  parts.push(circle(917, 636, 2.8, { fill: '#e9b392', stroke: c.outline, 'stroke-width': 1.4 }) + circle(922, 702, 2, { fill: '#f3dcae', stroke: c.outline, 'stroke-width': 1 }));
  parts.push(ellipse(924.5, 647, 1.8, 2.6, { fill: c.outline }));
  // ears, and the mane: a dark mass between the ears with chestnut hanks blown back from it
  parts.push(path(dPoly([922, 591, 924.5, 600, 924.5, 608, 922, 614, 919, 622, 911, 612, 913, 606, 917, 598]), { fill: c.horseShade, ...ol, 'stroke-width': 3.2 }));
  parts.push(path(dPoly([872, 609, 878, 603, 884, 602, 888, 596, 890, 590, 894, 598, 902, 600, 908, 606, 911, 611, 905, 616, 899, 617, 897, 624, 894, 629, 890, 633,
    886, 635, 884, 646, 880, 646, 876, 634, 872, 618]), { fill: c.mane, ...ol, 'stroke-width': 3 }));
  parts.push(fold([889, 592, 893, 598, 902, 600, 908, 606, 911, 611, 905, 616, 899, 617, 897, 624, 893, 621, 891, 613, 888, 606, 887, 599])
    + fold([873, 614, 882, 615, 888, 618, 882, 618.5, 876, 618]) + fold([877, 626, 884, 624, 890, 627, 886, 634, 884, 644, 881, 644, 880, 632]));
  parts.push(ink('M879 604L868 600M875 608L866 604.5M880 609L888 611M843 648L846 664', 1.8));
  // reins, from the hand down to the bit
  parts.push(ink('M874 652L888 668L904 687L919 702', 3.6) + ink('M868 654L880 668', 2));
  // the line of the jaw running down to the chin
  parts.push(ink('M880 657L886 667L892 677L898 687L903 698', 4.4));

  // the shaded near hind leg, with a dun sock
  parts.push(path(dPoly([713, 903, 721, 925, 728, 938, 729, 955, 738, 975, 741, 990, 753, 987, 757, 965, 757, 950, 752, 930, 754, 915, 762, 890, 740, 886, 716, 892]), { fill: dark, ...ol }));
  parts.push(flat([715, 906, 732, 903, 734, 915, 736, 928, 738, 938, 735, 946, 733, 960, 730.5, 960, 730, 940, 724, 926, 720, 917], c.horse));
  parts.push(path(dPoly([741, 989, 747, 993, 753, 986, 757, 1000, 762, 1010, 760, 1018, 758, 1028, 757, 1035, 748, 1033, 738, 1034, 742, 1022, 739, 1012, 742, 1003]), { fill: '#ca8f61', ...ol, 'stroke-width': 3.4 }));
  parts.push(path(dSmooth([738, 1034, 748, 1033, 757, 1035, 761, 1042, 757, 1050, 748, 1053, 740, 1049, 737, 1042], true), { fill: dark, ...ol }));

  // belly beyond the rump in the shade of the saddlebag, and the two cinch straps hanging down it
  parts.push(path(dPoly([856, 798, 898, 798, 898, 846, 893, 862, 884, 884, 850, 892]), { fill: dark, ...ol }));
  parts.push(flat([862, 830, 880, 828, 879, 846, 876, 852, 872, 858, 866, 850], c.horse));
  parts.push(strap('M894 806L894 838C893 848 889 856 883 866', 4.6, gold) + strap('M887 822L887 842C886 850 882 858 877 868', 3, gold));

  // bedroll across the cantle, behind the top of the rump
  parts.push(path('M712 720C712 713 716 709 722 707C734 703 748 700 764 699L800 699C812 700 824 702 836 705L838 728L826 748L712 748Z', { fill: c.bedroll, ...ol }));
  parts.push(flat([714, 738, 718, 735, 726, 731, 738, 728, 746, 727, 746, 747, 714, 747], c.bedrollShade) + flat([802, 725, 814, 726, 827, 729, 827, 747, 802, 747], c.bedrollShade));
  parts.push(fold([747, 727, 754, 724, 764, 722, 778, 721, 790, 723, 798, 724.5, 802, 726, 802, 742, 747, 742]));
  parts.push(ink('M739 703C736 711 736 722 739 732M747 701C744 710 744 720 747 728M794 699C791 707 791 716 794 725M801 699C798 708 798 717 801 727', 2.4)
    + ink('M724 712C722 718 722 726 724 732M771 705L771 715M814 708L814 722', 2));
  // saddle blanket showing on the near side
  parts.push(path(dPoly([707, 741, 698, 752, 689, 764, 680, 776, 676, 788, 672, 800, 669, 812, 667, 823, 681, 824, 682, 812, 685, 800, 688, 788, 691, 776, 700, 764, 712, 752, 721, 745, 716, 739]),
    { fill: '#9b5a3d', ...ol, 'stroke-width': 3 }));

  // rump: broad and round, running down into the hind leg that reaches the ground
  const rump = [706, 758, 712, 752, 723, 744, 735, 738, 750, 733.5, 774, 731, 796, 733, 812, 738, 824, 745, 836, 753, 846, 769, 856, 799, 860, 829, 859, 858, 852, 886, 840, 906, 829, 914];
  const flank = [680, 823, 681, 812, 684, 800, 687, 788, 690, 776, 699, 764];
  parts.push(path(dSmooth(rump) + 'L825 932L815 946L802 969L792 988L788 1002L786 1016L775 1005L766 1011L768 1000L766 975L767 951C773 944 779 936 782 923L787 892'
    + 'L763 889L757 905L716 908L700 880L686 845' + dPoly(flank, false).replace('M', 'L') + 'Z', { fill: c.horse }));
  // the shade between the hind legs, under the dock
  parts.push(fold([767, 771, 771, 785, 773, 805, 769, 830, 766, 858, 771, 872, 787, 891, 775, 889, 763, 889, 757, 905, 735, 902, 724, 901, 733, 890, 740, 870, 741, 850, 750, 828, 759, 807, 763, 788]));
  parts.push(fold([797, 921, 801, 918, 794, 944, 786, 966, 779, 987, 781, 962, 787, 940]));
  parts.push(ink(dSmooth([...flank, ...rump]) + 'L825 932L815 946L802 969L792 988L788 1002L786 1017', 3.6));
  parts.push(ink('M787 891L782 923C779 936 773 944 767 951L766 975L768 1000L766 1011', 4.2));
  parts.push(ink('M777 733C771 746 766 758 765 770M829 818C806 834 797 848 792 862C789 872 788 882 787 891M840 838C843 858 841 876 835 892'));
  // its long white sock and the hoof
  parts.push(path(dPoly([766, 1011, 775, 1005, 780, 1014, 786, 1016, 785, 1038, 784, 1057, 782, 1066, 776, 1082, 775, 1096, 771, 1095, 765, 1101, 757, 1095, 752, 1100, 742, 1096,
    743, 1087, 750, 1060, 752, 1050, 758, 1043, 765, 1025]), { fill: c.sock, ...ol }));
  parts.push(flat([778, 1068, 782, 1066, 777, 1082, 775, 1093, 771, 1088, 773, 1076], '#b89078'));
  parts.push(path(dPoly([742, 1096, 752, 1100, 757, 1095, 765, 1101, 771, 1095, 775, 1097, 773.5, 1117, 769, 1125, 751, 1124, 744, 1119, 737, 1106]), { fill: dark, ...ol }));
  parts.push(flat([768, 1102, 772, 1098, 771.5, 1116, 768.5, 1122], '#9a6444'));

  // tail: one mass streaming down to the left, lit above and dark below, ending in pointed locks
  const tailEdge = 'M757 768Q740 782 723 797L707 812Q695 821 681 826Q655 834 636 843Q615 855 599 869Q618 860 646 857Q630 868 622 880Q616 890 608 902Q601 911 596 920'
    + 'Q606 910 622 905L617 918Q611 930 605 953Q612 938 629 926L626 945Q627 962 637 984C639 968 646 952 656 938C662 930 668 925 675 922Q677 938 674 952'
    + 'Q682 932 702 914L713 908L722 902';
  parts.push(path(tailEdge + 'L735 890L746 868L752 848L760 832L763 802L764 772Z', { fill: c.mane }));
  parts.push(flat([758, 799, 753, 815, 740, 822, 728, 836, 719, 848, 712, 856, 704, 862, 696, 868, 689, 877, 695, 884, 700, 887, 695, 889, 687, 892, 683, 895, 676, 899, 672, 903,
    666, 908, 660, 912, 655, 921, 650, 929, 646, 940, 642, 950, 640, 962, 637, 984, 640, 966, 647, 953, 656, 938, 665, 928, 675, 922, 677, 938, 674, 952, 682, 932, 702, 914,
    713, 908, 722, 902, 735, 890, 746, 868, 752, 848, 760, 832, 763, 802, 762, 790], deep));
  parts.push(flat([729, 858, 728, 870, 718, 872, 712, 878, 703, 884, 694, 889, 686, 892, 682, 888, 687, 878, 694, 875, 703, 872, 709, 869, 715, 866, 723, 862, 725, 858], c.mane)
    + flat([747, 819, 741, 829, 736, 838, 733, 848, 729, 858, 725, 858, 729, 847, 732, 837, 737, 827, 743, 820], c.mane)
    + flat([760, 800, 763, 802, 762, 832, 755, 848, 750, 866, 747, 866, 751, 846, 758, 830, 759, 812], c.mane)
    + flat([739, 864, 736, 877, 731, 886, 726, 894, 722, 901, 720, 899, 725, 890, 730, 880, 734, 870, 736, 864], c.mane));
  parts.push(fold([690, 862, 684, 871, 683, 878, 677, 882, 668, 885, 662, 891, 666, 883, 670, 878, 676, 873, 684, 866])
    + fold([674, 841, 660, 850, 648, 856, 634, 858, 620, 859, 628, 855, 640, 851, 656, 845]) + fold([727, 803, 720, 809, 709, 815, 716, 808]));
  parts.push(ink(tailEdge, 3.2) + ink('M636 892L622 905M629 926L637 913M648 921L640 935', 2.2));

  // the shade under the rider's thigh
  parts.push(fold([830, 688, 842, 692, 870, 710, 890, 722, 894, 750, 899, 772, 902, 800, 896, 800, 884, 760, 878, 736, 850, 732, 838, 742, 830, 730]));
  // rider's leg
  parts.push(path(dPoly([824, 660, 834, 659, 842, 664, 852, 668, 866, 680, 880, 693, 894, 705, 906, 716, 910, 730, 914, 750, 918, 765, 923, 776, 903, 778, 898, 770, 893, 750, 893, 728,
    884, 718, 868, 708, 852, 698, 840, 690, 826, 690]), { fill: c.trousers, ...ol }));
  parts.push(flat([840, 665, 850, 668, 846, 672, 840, 676, 832, 680, 826, 680, 826, 672, 834, 670], dark, 0.38) + flat([838, 690, 846, 692, 858, 696, 862, 701, 856, 702, 846, 698], dark, 0.38)
    + flat([884, 718, 892, 719, 904, 721, 906, 724, 896, 726, 890, 728, 882, 727], dark, 0.38) + ellipse(900, 734, 1.5, 5, { fill: gold, opacity: 0.85 }));
  // boot in the stirrup
  parts.push(fold([895, 770, 903, 776, 909, 800, 909, 828, 904, 848, 904, 854, 896, 850, 896, 800]));
  parts.push(path(dPoly([903, 776, 923, 774, 925, 800, 925, 812, 926, 826, 932, 830, 936, 838, 937, 845, 934, 850, 922, 853, 905, 855, 904, 847, 909, 828, 909, 800]), { fill: c.boot, ...ol, 'stroke-width': 3.6 }));
  parts.push(flat([903, 776, 911, 780, 913, 800, 912, 826, 908, 846, 905, 854, 904, 847, 909, 828, 909, 800], dark, 0.55));
  parts.push(ink('M916 812L924 812', 3) + ink('M920 842L935 842', 4));
  parts.push(strap('M929 811C930 817 933 825 937 830C940 834 942 839 941 847', 2.6, gold));

  // spiral end of the bedroll
  parts.push(g({ transform: 'rotate(6 835.5 722)' },
    ellipse(835.5, 722, 10.5, 18, { fill: c.bedroll, ...ol }),
    ink('M836 710C830 711 829 730 835 733C841 734 843 716 838 715C834 715 833 725 836 727C838 727 839 721 837 720', 2)));
  // saddlebag: lit top, shaded side, and the flap with its buckle
  parts.push(path(dPoly([846, 718, 858, 722, 870, 727, 878, 733, 884, 745, 889, 756, 892, 765, 896, 775, 900, 786, 902, 797, 884, 804, 866, 810, 860, 812, 856, 803, 852, 790, 847, 776,
    842, 760, 840, 748, 840, 738, 842, 726]), { fill: c.bag, ...ol }));
  parts.push(flat([841, 738, 852, 744, 856, 754, 860, 762, 864, 774, 868, 786, 872, 795, 876, 805, 866, 809, 860, 811, 856, 803, 852, 790, 847, 776, 842, 760, 840, 748], dark, 0.26));
  parts.push(ink('M841 736L850 732L858 729.5M852 745L856 754L860 762L864 774L868 786L872 795L876 805M858 759C860 764 864 768 869 768L875 768M882 764L890 760M880 777L883 789', 2.4));
  parts.push(rect(875.5, 760, 5.5, 15, { rx: 1.5, fill: 'none', stroke: c.outline, 'stroke-width': 4.2, transform: 'rotate(-14 878 768)' })
    + rect(875.5, 760, 5.5, 15, { rx: 1.5, fill: 'none', stroke: '#e9c458', 'stroke-width': 1.8, transform: 'rotate(-14 878 768)' }));

  // hair under the hat
  parts.push(path(dPoly([770, 506, 831, 506, 832, 512, 829, 517, 833, 522, 829, 527, 831, 533, 826, 531, 822, 540, 766, 540, 769, 534, 763, 532, 768, 527, 762, 524, 767, 520, 761, 516, 767, 513, 764, 508]),
    { fill: c.hair, stroke: c.hair, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
  // the dark lining of the coat tail
  parts.push(path(dPoly([650, 731, 666, 763, 653, 783, 660, 794, 680, 779, 691, 762, 700, 750, 711, 739, 711, 716, 722, 705, 762, 697, 743, 688, 702, 696, 680, 707]), { fill: dark, ...ol }));
  // coat: back, left arm and the long tail thrown out to the left
  const coat = [764, 534, 782, 524, 805, 525, 822, 533, 836, 539, 847, 545, 838, 552, 829, 562, 824, 580, 826, 600, 824, 616, 829, 640, 824, 660, 815, 699, 790, 698, 761, 696,
    743, 690, 723, 692, 702, 698, 680, 709, 650, 731, 666, 763, 657, 758, 636, 757, 622, 763, 601, 753, 588, 748, 598, 725, 606, 717, 607, 712, 601, 702, 590, 694, 573, 688,
    569, 685, 601, 670, 639, 655, 680, 640, 708, 630, 700, 620, 699, 606, 702, 600, 715, 580, 724, 567, 737, 546];
  parts.push(path(dPoly(coat), { fill: c.coat, ...ol }));
  parts.push(path(dPoly([568, 687, 573, 688, 590, 694, 601, 702, 607, 712, 606, 717, 598, 725, 584, 711, 569, 712]), { fill: dark, ...ol }));
  parts.push(fold([781, 630, 750, 640, 730, 647, 700, 660, 680, 672, 659, 690, 634, 722, 650, 712, 680, 694, 700, 677, 725, 662, 750, 650]));
  parts.push(fold([703, 603, 718, 600, 736, 600, 730, 606, 719, 609, 713, 618, 707, 627, 701, 618]));
  parts.push(fold([816, 570, 822, 585, 826, 600, 820, 612, 800, 619, 814, 608, 818, 596]) + fold([826, 628, 812, 640, 799, 654, 815, 646, 827, 636])
    + fold([803, 661, 794, 676, 782, 692, 796, 680, 806, 668]) + fold([826, 655, 820, 672, 814, 692, 824, 676, 829, 662]));
  parts.push(ink('M725 597C740 590 758 586 775 586C792 586 808 590 820 598', 4) + ink('M786 535L755 586M737 550L731 570M768 536C784 533 802 532 818 534'));
  parts.push(rect(740, 604, 51, 15, { rx: 2, fill: c.coatLit, ...ol, 'stroke-width': 3, transform: 'rotate(0.6 765 611)' })
    + circle(748, 611.5, 2.8, { fill: '#f9d88e', stroke: c.outline, 'stroke-width': 1 }) + circle(781, 611.5, 2.8, { fill: '#f9d88e', stroke: c.outline, 'stroke-width': 1 }));
  // right arm, bent forward to the reins: the hand in shade, the lit edge of the cuff beyond it
  parts.push(fold([822, 584, 833, 590, 836, 618, 832, 624, 826, 618, 824, 600]));
  parts.push(path(dPoly([838, 628, 846, 624, 852, 623, 860, 614, 866, 616, 869, 626, 874, 640, 876, 650, 870, 655, 860, 654, 850, 652, 842, 648, 838, 640]), { fill: dark, ...ol, 'stroke-width': 3 }));
  parts.push(path(dPoly([860, 612, 869, 608, 873, 618, 877, 630, 881, 634, 881, 645, 876, 648, 872, 640, 868, 634, 864, 626]), { fill: c.coat, ...ol, 'stroke-width': 2.6 }));
  parts.push(path(dPoly([836, 539, 851, 544, 853, 557, 857, 575, 862, 595, 866, 606, 868, 613, 860, 613, 852, 624, 836, 618, 829, 600, 824, 580, 829, 562, 838, 552]), { fill: c.coat, ...ol }));
  parts.push(fold([841, 562, 850, 564, 856, 572, 852, 580, 849, 571]) + fold([830, 606, 842, 612, 852, 617, 852, 624, 836, 618]) + ink('M860 592L860.5 611', 2));

  // hat: wide brim, dented crown, dark band
  parts.push(path('M754 500C756 496 760 494 766 496L781 500L827 499C834 495 842 493 848 496C852 498 854 500 853 502C851 507 846 510 836 510C830 509 825 506 820 506'
    + 'C812 508 806 510 800 510C790 511 782 512 775 511C768 510 760 509 757 506C754 504 753 502 754 500Z', { fill: c.hat, ...ol }));
  parts.push(path('M820 506L826 500C834 497 842 495 848 497C851 499 852 500 852 502C850 506 845 509 836 509C830 508 825 505 820 506Z', { fill: dark }));
  parts.push(path('M780.5 500L786 474C788 471 790 471 791 472C795 475 797 476 799 475C806 472 811 472 815 472C820 472 823 474 824 476L827.5 499C812 503 796 503 780.5 500Z', { fill: c.hat, ...ol }));
  parts.push(path('M815 473C820 473 823 474 824 477L827 498L816 500C818 492 818 484 815 473Z', { fill: c.hatShade }) + ellipse(814, 479, 4.5, 3, { fill: c.hatShade }));
  parts.push(ink('M782 494C796 497 812 497 827 494', 3));

  // drawn in riding-screen pixels around the anchor (790, 1108), then moved and scaled
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${n(s)})` }, g({ transform: 'translate(-790 -1108)' }, ...parts));
}

/** A soft-edged flat patch, for cloud shadows on the plain or pools of light. */
export function patch(points: number[], fill: string, opacity = 1): string {
  return path(dSmooth(points, true), { fill, opacity });
}

/** Thin slanted streaks across the whole screen: rain or driven dust. */
export function streaks(count: number, len: number, angleDeg: number, stroke: string, seed = 1, opacity = 0.5, width = 2): string {
  const r = rng(seed * 811 + 3);
  const a = angleDeg * (Math.PI / 180);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = r() * 2300 - 150, y = r() * 1300 - 100, l = len * (0.5 + r());
    d += `M${n(x)} ${n(y)}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}`;
  }
  return path(d, { fill: 'none', stroke, 'stroke-width': width, opacity, 'stroke-linecap': 'round' });
}

