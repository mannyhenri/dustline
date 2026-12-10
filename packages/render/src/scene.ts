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

/** A cloud: lit heaps above, a long flat shadow below. `x,y` is the left end of its base. */
export function cloud(x: number, y: number, w: number, h: number, p: SkyPalette, seed = 1): string {
  const r = rng(seed * 131 + 7);
  const shade: number[] = [];
  const m = 7;
  for (let i = 0; i <= m; i++) shade.push(x - w * 0.08 + (w * 1.3 * i) / m, y - h * 0.16 - r() * h * 0.2);
  for (let i = m; i >= 0; i--) shade.push(x - w * 0.02 + (w * 1.22 * i) / m + (r() - 0.5) * w * 0.06, y + h * 0.1 + r() * h * 0.16);
  let d = `M${n(x)} ${n(y)}`;
  const bumps = Math.max(4, Math.round(w / (h * 0.6)));
  let bx = x;
  for (let i = 0; i < bumps; i++) {
    const t = (i + 0.5) / bumps;
    const peak = Math.sin(Math.PI * Math.pow(t, 1.5)) * h * (0.75 + r() * 0.35) + h * 0.12;
    const nx = x + (w * (i + 1)) / bumps;
    const rad = (nx - bx) / 2;
    d += `C${n(bx - rad * 0.2)} ${n(y - peak)} ${n(nx + rad * 0.2)} ${n(y - peak * (0.8 + r() * 0.3))} ${n(nx)} ${n(y - (i === bumps - 1 ? 0 : peak * 0.35 * r()))}`;
    bx = nx;
  }
  d += `L${n(x + w)} ${n(y)}Z`;
  const under = `M${n(x - w * 0.04)} ${n(y)}L${n(x + w * 1.02)} ${n(y)}L${n(x + w * 0.9)} ${n(y + h * 0.07)}L${n(x + w * 0.08)} ${n(y + h * 0.06)}Z`;
  return path(dSmooth(shade, true), { fill: p.cloudShade }) + path(d, { fill: p.cloudLit }) + path(under, { fill: p.cloudLit });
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
  horse: '#b9522d', horseLit: '#d2693a', horseShade: '#7d3423', mane: '#c7643a',
  coat: '#b98b3b', coatLit: '#cfa44c', coatShade: '#8b6427',
  hat: '#8b4a33', hatShade: '#5d2f22', hair: '#2a1a14',
  trousers: '#5f5a7c', boot: '#6b3a27', bedroll: '#dcb272', bedrollShade: '#b88a4c', bag: '#6f4a4e', sock: '#f8ecd2',
  shadow: '#6e4d5c', dust: '#f6dcae', outline: INK,
};

/**
 * The player on horseback, cantering away from the camera and seen from behind and a little to
 * the left, long coat flying. `x,y` is the ground under the horse and `s` the scale (1 is the size
 * on the riding screen, about 650 pixels tall).
 */
export function riderBack(x: number, y: number, s: number, c: RiderColors = RIDER_EVENING, o: { dust?: boolean; shadow?: boolean } = {}): string {
  const ol = { stroke: c.outline, 'stroke-width': 4.6, 'stroke-linejoin': 'round' } as const;
  const thin = { fill: 'none', stroke: c.outline, 'stroke-width': 3.2, 'stroke-linecap': 'round' } as const;
  const dark = '#3a2418';
  const parts: string[] = [];
  if (o.shadow !== false) parts.push(poly([430, 932, 470, 830, 560, 780, 700, 722, 850, 705, 832, 742, 720, 772, 640, 830, 540, 882, 450, 938], { fill: c.shadow, opacity: 0.9 }));
  if (o.dust !== false) {
    parts.push(path(dSmooth([50, 950, 56, 884, 110, 860, 160, 808, 250, 770, 320, 792, 340, 850, 372, 872, 364, 950], true), { fill: c.dust }));
    parts.push(path(dSmooth([200, 950, 204, 900, 260, 872, 320, 892, 336, 950], true), { fill: '#fbe9c8' }));
  }
  // far hind leg, in shade
  parts.push(poly([466, 680, 504, 684, 492, 742, 464, 748], { fill: c.horseShade, ...ol }));
  // head and neck, turned a little to the right
  parts.push(path(dPoly([506, 300, 560, 270, 584, 250, 588, 232, 598, 246, 612, 236, 616, 262, 630, 300, 640, 380, 626, 406, 604, 392, 592, 342, 566, 332, 520, 340]), { fill: c.horse, ...ol }));
  parts.push(path(dPoly([546, 264, 584, 246, 602, 270, 574, 300, 544, 296]), { fill: c.horseShade }));
  parts.push(path('M562 312L612 384M600 288L634 362M606 392L630 386', thin));
  // off hind leg, lifted, with its hoof showing
  parts.push(poly([516, 668, 566, 640, 558, 700, 534, 730, 528, 762, 496, 766, 506, 720], { fill: c.horseShade, ...ol }));
  parts.push(poly([510, 714, 536, 720, 530, 748, 500, 742], { fill: c.sock, ...ol }));
  parts.push(ellipse(508, 760, 22, 19, { fill: dark, ...ol }));
  // near hind leg
  parts.push(poly([346, 646, 412, 668, 406, 760, 396, 790, 402, 832, 372, 836, 368, 780, 354, 720], { fill: c.horse, ...ol }));
  parts.push(poly([370, 772, 398, 778, 402, 832, 372, 836], { fill: c.sock, ...ol }));
  parts.push(poly([370, 832, 404, 828, 406, 852, 368, 854], { fill: dark, ...ol }));
  // the leg reaching the ground under the body
  parts.push(poly([428, 686, 472, 688, 452, 780, 438, 802, 428, 902, 396, 906, 400, 820, 414, 760], { fill: c.horse, ...ol }));
  parts.push(poly([402, 800, 438, 802, 428, 902, 396, 906], { fill: c.sock, ...ol }));
  parts.push(poly([376, 914, 396, 902, 428, 902, 424, 938, 374, 936], { fill: dark, ...ol }));
  // rump and barrel
  parts.push(path(dSmooth([300, 470, 332, 430, 420, 414, 500, 430, 560, 480, 586, 560, 570, 640, 520, 690, 430, 702, 350, 680, 300, 600, 284, 530], true), { fill: c.horse, ...ol }));
  parts.push(path(dSmooth([430, 430, 500, 440, 548, 486, 560, 560, 520, 640, 470, 560, 440, 500], true), { fill: c.horseLit }));
  parts.push(path(dSmooth([300, 480, 340, 500, 380, 600, 430, 700, 350, 680, 300, 600, 286, 530], true), { fill: c.horseShade }));
  parts.push(path('M470 560C480 600 478 650 462 690', thin));
  // saddle blanket
  parts.push(poly([300, 440, 348, 420, 352, 470, 292, 542, 276, 520], { fill: c.bag, ...ol }));
  // tail, streaming to the left
  parts.push(path(dPoly([404, 478, 330, 540, 200, 600, 184, 612, 240, 616, 180, 668, 240, 660, 206, 722, 256, 700, 240, 756, 300, 700, 330, 722, 380, 640, 410, 560, 416, 490]), { fill: c.mane, ...ol }));
  parts.push(path('M390 520C340 570 280 600 220 620M396 560C350 620 300 650 250 680M400 600C370 650 340 680 300 700', { fill: 'none', stroke: c.horseShade, 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
  // rider's leg and boot
  parts.push(poly([486, 322, 522, 310, 592, 400, 612, 500, 584, 512, 558, 432, 498, 384], { fill: c.trousers, ...ol }));
  parts.push(poly([584, 500, 626, 498, 652, 558, 642, 578, 598, 586, 592, 540], { fill: c.boot, ...ol }));
  parts.push(path('M604 520L640 574', { ...thin, stroke: c.bedroll }));
  // saddlebag
  parts.push(poly([504, 426, 560, 414, 590, 470, 588, 526, 540, 548, 514, 500], { fill: c.bag, ...ol }));
  parts.push(path('M510 452L570 436M548 444L560 488', thin) + rect(552, 462, 14, 18, { fill: c.bedroll, stroke: c.outline, 'stroke-width': 2.4, transform: 'rotate(-20 559 471)' }));
  // coat: torso, sleeve and the long tail thrown out to the left
  const coat = [430, 146, 505, 150, 528, 182, 540, 240, 558, 296, 546, 312, 512, 292, 500, 335, 484, 388, 360, 400, 338, 432, 268, 500, 258, 468, 214, 462, 198, 440, 186, 396, 158, 400, 144, 364, 250, 330, 330, 292, 318, 262, 350, 196, 385, 160];
  parts.push(path(dPoly(coat), { fill: c.coat, ...ol }));
  parts.push(path(dPoly([350, 196, 385, 160, 424, 168, 404, 250, 372, 300, 250, 330, 330, 292, 318, 262]), { fill: c.coatShade, opacity: 0.6 }));
  parts.push(path(dPoly([470, 152, 505, 150, 528, 182, 540, 240, 556, 294, 540, 296, 520, 240, 500, 190]), { fill: c.coatLit }));
  parts.push(path(dPoly([258, 468, 300, 420, 340, 410, 360, 400, 338, 432, 268, 500]), { fill: dark }) + path(dPoly([158, 400, 144, 364, 172, 372, 190, 394]), { fill: dark }));
  parts.push(path(dPoly([214, 462, 300, 400, 400, 372, 484, 388, 360, 400, 300, 420, 258, 468]), { fill: c.coatShade, opacity: 0.7 }));
  parts.push(path(dPoly(coat), { fill: 'none', ...ol }));
  parts.push(path('M330 292L470 302M250 380L420 316M214 440L330 384M440 150L452 300M512 292L500 200', thin));
  parts.push(rect(376, 250, 70, 22, { fill: c.coatLit, ...ol, 'stroke-width': 3.2, transform: 'rotate(4 411 261)' }) + circle(388, 260, 3.4, { fill: c.sock }) + circle(434, 263, 3.4, { fill: c.sock }));
  // bedroll behind the saddle
  parts.push(g({ transform: 'rotate(6 425 408)' },
    rect(340, 384, 170, 46, { rx: 22, fill: c.bedroll, ...ol }),
    path('M366 386L366 428M396 385L396 429M430 385L430 429M460 386L460 428', { fill: 'none', stroke: c.bedrollShade, 'stroke-width': 4 }),
    circle(492, 407, 24, { fill: c.bedroll, ...ol }),
    path('M479 407a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M487 407a5 5 0 1 0 10 0', { fill: 'none', stroke: c.bedrollShade, 'stroke-width': 3.2 })));
  // hair and hat
  parts.push(path(dPoly([408, 128, 430, 118, 496, 120, 502, 150, 486, 144, 472, 158, 452, 148, 436, 158, 420, 148, 404, 150]), { fill: c.hair, ...ol }));
  parts.push(ellipse(460, 113, 67, 14, { fill: c.hat, ...ol, transform: 'rotate(3 460 113)' }));
  parts.push(path(dSmooth([430, 108, 434, 80, 462, 72, 490, 78, 494, 110, 462, 116], true), { fill: c.hat, ...ol }));
  parts.push(path(dPoly([466, 74, 490, 78, 494, 110, 474, 113]), { fill: c.hatShade }) + path('M431 104C452 112 476 112 494 106', { fill: 'none', stroke: c.hatShade, 'stroke-width': 7 }));
  // drawn in the units of the design tracing, then brought to the documented size
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${n(s)})` }, g({ transform: 'translate(-327 -690) scale(0.7457)' }, ...parts));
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

