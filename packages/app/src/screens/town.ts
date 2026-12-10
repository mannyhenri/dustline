// Shared parts of the town street, used by the day, night and duel screens: walls in
// perspective, sign boards, porches, railings, townsfolk, horses, lanterns and street props.
import { INK, circle, dSmooth, ellipse, g, line, n, path, poly, rect, rng, star, text } from '@dustline/render';
import type { Attrs, FaceName, SkyPalette } from '@dustline/render';

/** Four corners as x,y pairs: top-left, top-right, bottom-right, bottom-left. */
export type Quad = number[];

/** A wall seen at an angle: its left edge (x, top, bottom) and its right edge. */
export const wall = (xl: number, tl: number, bl: number, xr: number, tr: number, br: number): Quad =>
  [xl, tl, xr, tr, xr, br, xl, bl];

/** The point at (u,v) on a quad; u runs left to right, v top to bottom, both 0 to 1. */
export function qpt(q: Quad, u: number, v: number): [number, number] {
  const tx = q[0] + (q[2] - q[0]) * u, ty = q[1] + (q[3] - q[1]) * u;
  const bx = q[6] + (q[4] - q[6]) * u, by = q[7] + (q[5] - q[7]) * u;
  return [tx + (bx - tx) * v, ty + (by - ty) * v];
}

/** The part of a quad between two (u,v) corners. */
export function sub(q: Quad, u0: number, v0: number, u1: number, v1: number): Quad {
  return [...qpt(q, u0, v0), ...qpt(q, u1, v0), ...qpt(q, u1, v1), ...qpt(q, u0, v1)];
}

/** A strip hanging below the line (x0,y0)-(x1,y1), `t0` thick at the left and `t1` at the right. */
export const band = (x0: number, y0: number, x1: number, y1: number, t0: number, t1: number = t0): Quad =>
  [x0, y0, x1, y1, x1, y1 + t1, x0, y0 + t0];

/** Evenly spaced lines across a quad: siding when horizontal, boards when `upright`. */
export function qlines(q: Quad, count: number, a: Attrs, upright = false): string {
  let d = '';
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const [ax, ay] = upright ? qpt(q, t, 0) : qpt(q, 0, t);
    const [bx, by] = upright ? qpt(q, t, 1) : qpt(q, 1, t);
    d += `M${n(ax)} ${n(ay)}L${n(bx)} ${n(by)}`;
  }
  return path(d, { fill: 'none', ...a });
}

const r4 = (v: number) => String(Math.round(v * 10000) / 10000);

/** Mean width and height of a quad in pixels. */
export function qsize(q: Quad): [number, number] {
  const w = (Math.hypot(q[2] - q[0], q[3] - q[1]) + Math.hypot(q[4] - q[6], q[5] - q[7])) / 2;
  const h = (Math.hypot(q[6] - q[0], q[7] - q[1]) + Math.hypot(q[4] - q[2], q[5] - q[3])) / 2;
  return [w, h];
}

/** Draws flat content made on a W x H sheet onto a quad, sheared to follow the wall. */
export function onQuad(q: Quad, W: number, H: number, content: string): string {
  const ux = (q[2] - q[0] + q[4] - q[6]) / 2, uy = (q[3] - q[1] + q[5] - q[7]) / 2;
  const vx = (q[6] - q[0] + q[4] - q[2]) / 2, vy = (q[7] - q[1] + q[5] - q[3]) / 2;
  const cx = (q[0] + q[2] + q[4] + q[6]) / 4, cy = (q[1] + q[3] + q[5] + q[7]) / 4;
  const m = [ux / W, uy / W, vx / H, vy / H, cx - ux / 2 - vx / 2, cy - uy / 2 - vy / 2].map(r4).join(' ');
  return `<g transform="matrix(${m})">${content}</g>`;
}

export interface SignOptions {
  fill?: string;
  ink?: string;
  stroke?: string;
  sw?: number;
  face?: FaceName;
  /** Share of the board's height taken by the lettering. */
  fit?: number;
  /** Share of the board's width the lettering may take. */
  span?: number;
  /** Relative size of each line. */
  sizes?: number[];
  /** A thin line inside the edge. */
  inner?: boolean;
  /** Stars at both ends of the board. */
  stars?: boolean;
  /** Small dots at both ends of the board. */
  dots?: boolean;
  weight?: number;
}

/** A painted sign board on a wall, lettered in the wall's perspective. */
export function signBoard(q: Quad, lines: string[], o: SignOptions = {}): string {
  const [W, H] = qsize(q);
  const ink = o.ink ?? INK;
  const sw = o.sw ?? 2.5;
  let out = poly(q, { fill: o.fill ?? '#f6e3bb', stroke: o.stroke ?? INK, 'stroke-width': sw, 'stroke-linejoin': 'round' });
  if (o.inner) {
    const mx = Math.min(0.08, 5 / W), my = Math.min(0.16, 5 / H);
    out += poly(sub(q, mx, my, 1 - mx, 1 - my), { fill: 'none', stroke: ink, 'stroke-width': Math.max(0.8, sw * 0.4) });
  }
  const sizes = lines.map((_, i) => o.sizes?.[i] ?? 1);
  const gap = 0.32;
  const units = sizes.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
  const unit = (H * (o.fit ?? 0.62)) / units;
  const span = o.span ?? (o.stars || o.dots ? 0.66 : 0.86);
  let y = (H - unit * units) / 2;
  let body = '';
  lines.forEach((s, i) => {
    const size = unit * sizes[i]!;
    y += size;
    body += text(s, W / 2, y, size, { anchor: 'middle', maxWidth: W * span, face: o.face ?? 'slab', fill: ink, weight: o.weight });
    y += unit * gap;
  });
  if (o.stars) body += star(W * 0.09, H / 2, H * 0.2, ink) + star(W * 0.91, H / 2, H * 0.2, ink);
  if (o.dots) body += circle(W * 0.08, H / 2, H * 0.05, { fill: ink }) + circle(W * 0.92, H / 2, H * 0.05, { fill: ink });
  return out + onQuad(q, W, H, body);
}

export interface WindowOptions {
  frame?: string;
  glass?: string;
  /** A second, brighter tone in the middle of the glass. */
  glow?: string;
  bars?: string;
  cols?: number;
  rows?: number;
  sw?: number;
  stroke?: string;
}

/** A framed window with glazing bars, on a quad. */
export function windowOn(q: Quad, o: WindowOptions = {}): string {
  const sw = o.sw ?? 1.5;
  const inner = sub(q, 0.12, 0.09, 0.88, 0.91);
  let out = poly(q, { fill: o.frame ?? '#f1d6a6', stroke: o.stroke ?? INK, 'stroke-width': sw, 'stroke-linejoin': 'round' })
    + poly(inner, { fill: o.glass ?? '#4a2c38' });
  if (o.glow) out += poly(sub(inner, 0.12, 0.3, 0.88, 1), { fill: o.glow });
  const bars = { stroke: o.bars ?? o.frame ?? '#f1d6a6', 'stroke-width': Math.max(1, sw * 1.2) };
  out += qlines(inner, o.cols ?? 2, bars, true) + qlines(inner, o.rows ?? 2, bars);
  return out;
}

/** An upright post with a shaded side. `x` is its middle. */
export function post(x: number, y0: number, y1: number, w: number, lit: string, shade: string, sw = 2, stroke: string = INK): string {
  return rect(x - w / 2, y0, w, y1 - y0, { fill: lit, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' })
    + rect(x + w * 0.12, y0 + sw / 2, w * 0.38 - sw / 2, y1 - y0 - sw, { fill: shade });
}

/** A porch post with two angled braces under the beam. */
export function bracedPost(x: number, y0: number, y1: number, w: number, lit: string, shade: string, sw = 2, reach = w * 2.2, stroke: string = INK): string {
  const b = { fill: 'none', stroke, 'stroke-width': w * 0.55 + sw * 2, 'stroke-linecap': 'butt' } as const;
  const c = { fill: 'none', stroke: lit, 'stroke-width': w * 0.55, 'stroke-linecap': 'butt' } as const;
  const d = `M${n(x - w / 2 - reach)} ${n(y0 + 1)}L${n(x)} ${n(y0 + reach * 1.25)}L${n(x + w / 2 + reach)} ${n(y0 + 1)}`;
  return path(d, b) + path(d, c) + post(x, y0, y1, w, lit, shade, sw, stroke);
}

/** A balustrade under the line (x0,y0)-(x1,y1), `h0` tall at the left and `h1` at the right. */
export function railing(x0: number, y0: number, x1: number, y1: number, h0: number, h1: number, count: number,
  lit: string, shade: string, sw = 2, stroke: string = INK): string {
  let out = '';
  const bw = Math.abs(x1 - x0) / count * 0.36;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, h = h0 + (h1 - h0) * t;
    out += rect(x - bw / 2, y, bw, h, { fill: i % 2 ? lit : shade, stroke, 'stroke-width': sw * 0.6 });
  }
  const t0 = Math.max(3, h0 * 0.13), t1 = Math.max(3, h1 * 0.13);
  const ol = { stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' } as const;
  out += poly(band(x0, y0 + h0 - t0, x1, y1 + h1 - t1, t0, t1), { fill: shade, ...ol });
  out += poly(band(x0, y0 - t0 * 0.3, x1, y1 - t1 * 0.3, t0, t1), { fill: lit, ...ol });
  return out;
}

export interface PersonOptions {
  /** Hat colour; null for bare-headed. */
  hat?: string | null;
  hatWide?: number;
  skin?: string;
  hair?: string;
  top?: string;
  vest?: string;
  legs?: string;
  skirt?: string;
  boots?: string;
  bandana?: string;
  beard?: string;
  /** One flat colour for the whole figure: a silhouette. */
  sil?: string;
  sw?: number;
  flip?: boolean;
  /** How far the feet stand apart. */
  stance?: number;
  /** How far the hands hang from the body. */
  arms?: number;
  badge?: boolean;
  face?: boolean;
  belt?: string;
  stroke?: string;
}

/** A standing townsperson. `x,y` is the ground between the feet and `h` the height with hat. */
export function person(x: number, y: number, h: number, o: PersonOptions = {}): string {
  const k = h / 100;
  const sil = o.sil;
  const c = (v: string) => sil ?? v;
  const sw = (o.sw ?? Math.max(0.7, Math.min(3, h / 75))) / k;
  const ol: Attrs = sil ? {} : { stroke: o.stroke ?? INK, 'stroke-width': sw, 'stroke-linejoin': 'round' };
  const sp = o.stance ?? 0, ar = o.arms ?? 0;
  const skin = c(o.skin ?? '#d99a6c'), top = c(o.top ?? '#e9dcc0'), legs = c(o.legs ?? '#4a3a44');
  const boots = c(o.boots ?? '#3a2420');
  const p: string[] = [];
  if (o.skirt) {
    p.push(poly([-9, -57, 9, -57, 17, -1, -17, -1], { fill: c(o.skirt), ...ol }));
    if (!sil) p.push(path('M-6 -50L-9 -2M4 -50L7 -2', { fill: 'none', stroke: INK, 'stroke-width': sw * 0.6, opacity: 0.45 }));
  } else {
    for (const s of [-1, 1]) {
      p.push(poly([s * 9.5, -50, 0, -50, s * (1.5 + sp), -4, s * (9.5 + sp), -4], { fill: legs, ...ol }));
      p.push(poly([s * (0.5 + sp), -8, s * (10 + sp), -8, s * (12.5 + sp), 0, s * (0.5 + sp), 0], { fill: boots, ...ol }));
    }
  }
  for (const s of [-1, 1]) {
    p.push(poly([s * 9, -81, s * 14, -77, s * (15.5 + ar), -53, s * (11 + ar), -52, s * 8, -70], { fill: top, ...ol }));
    p.push(circle(s * (13.2 + ar), -50, 2.3, { fill: skin, ...ol }));
  }
  p.push(poly([-10, -82, 10, -82, 9, -49, -9, -49], { fill: top, ...ol }));
  if (o.vest) {
    p.push(poly([-10, -82, -3, -82, -1.5, -52, -9, -50], { fill: c(o.vest), ...ol }));
    p.push(poly([10, -82, 3, -82, 1.5, -52, 9, -50], { fill: c(o.vest), ...ol }));
  }
  if (!o.skirt) p.push(rect(-9.5, -52, 19, 3.4, { fill: c(o.belt ?? '#2e1c16') }));
  if (o.badge && !sil) p.push(star(-5.5, -72, 2.6, '#f2c24a'));
  if (o.bandana) p.push(poly([-5, -83, 5, -83, 0, -74], { fill: c(o.bandana), ...ol }));
  p.push(rect(-2.2, -84, 4.4, 4, { fill: skin }));
  if (o.hair) p.push(ellipse(0, -88.5, 6.6, 6.2, { fill: c(o.hair) }));
  p.push(ellipse(0, -87.5, 5.2, 5.8, { fill: skin, ...ol }));
  if (o.hair) p.push(path('M-5.4 -88C-5 -95 5 -95 5.4 -88C2 -91 -2 -91 -5.4 -88Z', { fill: c(o.hair) }));
  if (o.beard) p.push(path('M-5 -87C-5 -80 -2 -78 0 -78C2 -78 5 -80 5 -87C3 -84 -3 -84 -5 -87Z', { fill: c(o.beard) }));
  if (o.face && !sil) {
    p.push(circle(-2, -88, 0.7, { fill: INK }) + circle(2, -88, 0.7, { fill: INK }));
    p.push(path('M-1.6 -84.4L1.6 -84.4', { stroke: INK, 'stroke-width': 0.7, fill: 'none' }));
  }
  if (o.hat !== null) {
    const hat = c(o.hat ?? '#6b4030'), wd = o.hatWide ?? 1;
    p.push(ellipse(0, -91.6, 12.5 * wd, 2.4, { fill: hat, ...ol }));
    p.push(path('M-6.2 -92C-6 -97 -5 -100 0 -100C5 -100 6 -97 6.2 -92Z', { fill: hat, ...ol }));
  }
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${r4(o.flip ? -k : k)} ${r4(k)})` }, ...p);
}

export interface HorseColors { body: string; shade: string; mane: string; saddle: string; blanket: string; stroke?: string }

/** A saddled horse standing side-on, facing right. `x,y` is the ground under its middle; `s` 1 is 100 px long. */
export function horseSide(x: number, y: number, s: number, c: HorseColors, flip = false): string {
  const ol = { stroke: c.stroke ?? INK, 'stroke-width': 2 / s, 'stroke-linejoin': 'round' } as const;
  const p: string[] = [];
  p.push(path('M-38 -74C-52 -70 -52 -40 -47 -22L-41 -28C-43 -45 -41 -58 -35 -66Z', { fill: c.mane, ...ol }));
  p.push(poly([-27, -52, -18, -52, -17, -2, -23, -2], { fill: c.shade, ...ol }) + poly([14, -52, 22, -52, 19, -2, 13, -2], { fill: c.shade, ...ol }));
  p.push(poly([-37, -58, -26, -54, -28, -22, -27, 0, -34, 0, -33, -24], { fill: c.body, ...ol }) + poly([22, -56, 32, -58, 29, -24, 30, 0, 23, 0, 24, -24], { fill: c.body, ...ol }));
  p.push(path(dSmooth([-39, -70, -22, -81, 8, -78, 30, -82, 37, -64, 30, -47, 2, -42, -28, -46, -41, -56], true), { fill: c.body, ...ol }));
  p.push(path(dSmooth([-30, -50, 0, -46, 28, -50, 20, -44, 0, -41, -24, -45], true), { fill: c.shade }));
  p.push(poly([22, -80, 38, -106, 49, -111, 60, -96, 67, -84, 62, -78, 51, -88, 40, -62, 30, -60], { fill: c.body, ...ol }));
  p.push(poly([43, -109, 45, -118, 50, -110], { fill: c.body, ...ol }));
  p.push(poly([22, -82, 38, -107, 36, -92, 29, -76], { fill: c.mane }));
  p.push(path('M-13 -82L11 -83L14 -68L-10 -66Z', { fill: c.blanket, ...ol }));
  p.push(path('M-10 -86C-6 -90 4 -90 8 -86L9 -74L-9 -73Z', { fill: c.saddle, ...ol }));
  p.push(path('M0 -74L0 -56M-3 -56L3 -56L2 -51L-2 -51Z', { fill: 'none', stroke: c.saddle, 'stroke-width': 2.2 }));
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${r4(flip ? -s : s)} ${r4(s)})` }, ...p);
}

/** A hanging lantern. `x,y` is the hook; it is about 55*s tall. `glow` is the radius of its pool of light. */
export function lantern(x: number, y: number, s: number, o: { lit?: boolean; glow?: number; metal?: string; glass?: string; glowFill?: string } = {}): string {
  const metal = o.metal ?? '#2a1c1c';
  const glass = o.glass ?? (o.lit ? '#fbd45a' : '#e9d3a4');
  let out = '';
  if (o.glow) {
    out += circle(x, y + 32 * s, o.glow, { fill: o.glowFill ?? '#f0a63a', opacity: 0.62 })
      + circle(x, y + 32 * s, o.glow * 0.55, { fill: '#f7c04a', opacity: 0.75 });
  }
  const body = circle(0, 4, 4, { fill: 'none', stroke: metal, 'stroke-width': 2.2 })
    + poly([-10, 18, 0, 8, 10, 18], { fill: metal })
    + rect(-12, 17, 24, 4, { fill: metal })
    + poly([-9.5, 21, 9.5, 21, 7, 47, -7, 47], { fill: glass, stroke: metal, 'stroke-width': 2.4, 'stroke-linejoin': 'round' })
    + (o.lit ? poly([-4, 27, 4, 27, 3, 44, -3, 44], { fill: '#fff0a8' }) : '')
    + path('M0 21L0 47M-8.6 31L8.6 31', { fill: 'none', stroke: metal, 'stroke-width': 1.6 })
    + rect(-9, 46, 18, 5, { fill: metal }) + rect(-5, 51, 10, 3, { fill: metal });
  return out + g({ transform: `translate(${n(x)} ${n(y)}) scale(${r4(s)})` }, body);
}

export interface TowerColors { tank: string; shade: string; roof: string; leg: string; band?: string }

/** A water tower. `x,y` is the ground under its middle; it is about 128*s tall. */
export function waterTower(x: number, y: number, s: number, c: TowerColors): string {
  const legs = 'M-22 0L-17 -72M22 0L17 -72M0 0L0 -72M-20 -24L20 -24M-18 -48L18 -48M-22 0L19 -24M22 0L-19 -24M-20 -24L18 -48M20 -24L-18 -48M-18 -48L17 -72M18 -48L-17 -72';
  const body = path(legs, { fill: 'none', stroke: c.leg, 'stroke-width': 3, 'stroke-linecap': 'round' })
    + rect(-29, -76, 58, 5, { fill: c.leg })
    + rect(-24, -112, 48, 37, { fill: c.tank, stroke: c.leg, 'stroke-width': 1.5 })
    + rect(8, -111, 15, 35, { fill: c.shade })
    + path('M-24 -100L24 -100M-24 -87L24 -87', { fill: 'none', stroke: c.band ?? c.leg, 'stroke-width': 1.6 })
    + poly([-29, -112, 0, -128, 29, -112], { fill: c.roof, stroke: c.leg, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${r4(s)})` }, body);
}

/** A barrel. `x,y` is the middle of its foot. */
export function barrel(x: number, y: number, w: number, h: number, lit = '#b9743f', shade = '#7a4630', hoop = '#3a2420', sw = 2, stroke: string = INK): string {
  const a = w * 0.4, b = w * 0.52;
  const d = `M${n(x - a)} ${n(y)}C${n(x - b - 2)} ${n(y - h * 0.3)} ${n(x - b - 2)} ${n(y - h * 0.7)} ${n(x - a)} ${n(y - h)}L${n(x + a)} ${n(y - h)}C${n(x + b + 2)} ${n(y - h * 0.7)} ${n(x + b + 2)} ${n(y - h * 0.3)} ${n(x + a)} ${n(y)}Z`;
  const ds = `M${n(x + a * 0.3)} ${n(y)}C${n(x + a * 0.5)} ${n(y - h * 0.3)} ${n(x + a * 0.5)} ${n(y - h * 0.7)} ${n(x + a * 0.3)} ${n(y - h)}L${n(x + a)} ${n(y - h)}C${n(x + b + 2)} ${n(y - h * 0.7)} ${n(x + b + 2)} ${n(y - h * 0.3)} ${n(x + a)} ${n(y)}Z`;
  const hoops = [0.14, 0.34, 0.66, 0.86].map((t) => {
    const bulge = Math.sin(Math.PI * t) * (b - a + 2) * 0.8;
    return `M${n(x - a - bulge)} ${n(y - h * t)}Q${n(x)} ${n(y - h * t + h * 0.035)} ${n(x + a + bulge)} ${n(y - h * t)}`;
  }).join('');
  return path(d, { fill: lit, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }) + path(ds, { fill: shade })
    + path(`M${n(x - a * 0.4)} ${n(y - h)}L${n(x - a * 0.5)} ${n(y)}M${n(x + a * 0.1)} ${n(y - h)}L${n(x + a * 0.12)} ${n(y)}`, { fill: 'none', stroke: hoop, 'stroke-width': sw * 0.5, opacity: 0.6 })
    + path(hoops, { fill: 'none', stroke: hoop, 'stroke-width': Math.max(1.5, h * 0.035) })
    + ellipse(x, y - h, a, h * 0.05, { fill: shade, stroke, 'stroke-width': sw * 0.7 });
}

/** A packing crate. `x,y` is its bottom-left corner. */
export function crate(x: number, y: number, w: number, h: number, lit = '#d9a56c', shade = '#a8704c', sw = 2, stroke: string = INK): string {
  return rect(x, y - h, w, h, { fill: lit, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' })
    + rect(x + w * 0.72, y - h + sw / 2, w * 0.28 - sw / 2, h - sw, { fill: shade })
    + path(`M${n(x)} ${n(y - h * 0.8)}L${n(x + w)} ${n(y - h * 0.8)}M${n(x)} ${n(y - h * 0.2)}L${n(x + w)} ${n(y - h * 0.2)}M${n(x + w * 0.1)} ${n(y - h * 0.8)}L${n(x + w * 0.9)} ${n(y - h * 0.2)}`, { fill: 'none', stroke, 'stroke-width': sw * 0.6 });
}

/** A hitching rail between two posts. Points are the tops of the posts; `h0`,`h1` their heights. */
export function hitchRail(x0: number, y0: number, x1: number, y1: number, h0: number, h1: number, lit: string, shade: string, sw = 2.5, stroke: string = INK): string {
  const w0 = Math.max(6, h0 * 0.16), w1 = Math.max(6, h1 * 0.16);
  const t0 = w0 * 0.9, t1 = w1 * 0.9;
  const d = x1 > x0 ? 1 : -1;
  let out = post(x1, y1, y1 + h1, w1, lit, shade, sw, stroke);
  out += poly(band(x0 - d * w0, y0 + t0 * 0.3, x1 + d * w1 * 0.6, y1 + t1 * 0.3, t0, t1), { fill: lit, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' });
  out += poly(band(x0 - d * w0, y0 + t0 * 0.9, x1 + d * w1 * 0.6, y1 + t1 * 0.9, t0 * 0.4, t1 * 0.4), { fill: shade });
  out += post(x0, y0, y0 + h0, w0, lit, shade, sw, stroke);
  for (const t of [0.35, 0.62, 0.84]) {
    const rx = x0 + (x1 - x0) * t, ry = y0 + (y1 - y0) * t, rr = (t0 + (t1 - t0) * t) * 0.5;
    out += circle(rx, ry + rr * 2.9, rr, { fill: 'none', stroke, 'stroke-width': Math.max(1.5, rr * 0.4) });
  }
  return out;
}

/** A water trough seen from the street: four top corners (near-left, far-left, far-right, near-right) and a depth.
 * The near end and the right-hand side are the faces shown. */
export function trough(top: number[], depth: number, lit: string, shade: string, water: string, waterLit: string, sw = 3, stroke: string = INK): string {
  const [ax, ay, bx, by, cx, cy, dx, dy] = top as [number, number, number, number, number, number, number, number];
  const ol = { stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' } as const;
  const k = 0.86;
  let out = poly([ax, ay, dx, dy, dx - (dx - ax) * 0.04, dy + depth, ax + (dx - ax) * 0.04, ay + depth], { fill: lit, ...ol });
  out += poly([dx, dy, cx, cy, cx, cy + depth * k, dx - (dx - ax) * 0.04, dy + depth], { fill: shade, ...ol });
  out += poly(top, { fill: lit, ...ol });
  const mx = (ax + bx + cx + dx) / 4, my = (ay + by + cy + dy) / 4;
  const inset = (x: number, y: number) => [mx + (x - mx) * 0.82, my + (y - my) * 0.7 + depth * 0.06];
  const w = [...inset(ax, ay), ...inset(bx, by), ...inset(cx, cy), ...inset(dx, dy)];
  out += poly(w, { fill: water, stroke, 'stroke-width': sw * 0.6, 'stroke-linejoin': 'round' });
  out += poly([w[0]! + (w[2]! - w[0]!) * 0.5, w[1]! + (w[3]! - w[1]!) * 0.5, w[2]!, w[3]!, w[2]! + (w[4]! - w[2]!) * 0.6, w[3]! + (w[5]! - w[3]!) * 0.6], { fill: waterLit });
  out += path(`M${n(ax + (dx - ax) * 0.02)} ${n(ay + depth * 0.5)}L${n(dx - (dx - ax) * 0.02)} ${n(dy + depth * 0.5)}`, { fill: 'none', stroke, 'stroke-width': sw * 0.5, opacity: 0.7 });
  return out;
}

/** Pebbles scattered over the street, larger toward the bottom of the screen, each with a flat shadow. */
export function stones(count: number, x0: number, x1: number, y0: number, y1: number, seed: number,
  lit: string, shade: string, shadow: string, size = 1, stroke: string = INK): string {
  const r = rng(seed * 6151 + 29);
  const items: [number, number, number, number][] = [];
  for (let i = 0; i < count; i++) {
    const v = Math.pow(r(), 0.75);
    items.push([x0 + r() * (x1 - x0), y0 + (y1 - y0) * v, (3 + 13 * v) * size * (0.55 + r() * 0.9), r()]);
  }
  items.sort((a, b) => a[1] - b[1]);
  let sh = '', body = '', side = '';
  for (const [x, y, s, j] of items) {
    sh += `M${n(x - s)} ${n(y)}L${n(x + s * 3)} ${n(y - s * 0.05)}L${n(x + s * 2.6)} ${n(y + s * 0.34)}L${n(x - s * 0.8)} ${n(y + s * 0.3)}Z`;
    body += `M${n(x - s)} ${n(y)}L${n(x - s * 0.7)} ${n(y - s * (0.4 + j * 0.2))}L${n(x)} ${n(y - s * (0.65 + j * 0.25))}L${n(x + s * 0.75)} ${n(y - s * 0.45)}L${n(x + s)} ${n(y)}Z`;
    side += `M${n(x + s * 0.2)} ${n(y)}L${n(x)} ${n(y - s * (0.65 + j * 0.25))}L${n(x + s * 0.75)} ${n(y - s * 0.45)}L${n(x + s)} ${n(y)}Z`;
  }
  return path(sh, { fill: shadow, opacity: 0.75 }) + path(body, { fill: lit, stroke, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }) + path(side, { fill: shade });
}

/** A mesa or butte: `profile` is its skyline as x,y pairs; clefts and shadowed faces are made from the seed. */
export function mesa(profile: number[], baseY: number, p: SkyPalette, seed = 1, o: { lit?: string; side?: string; shadow?: string; stripe?: string; stroke?: number; talus?: number } = {}): string {
  const lit = o.lit ?? p.rockLit, side = o.side ?? p.rockSide, shadow = o.shadow ?? p.rockShadow;
  const r = rng(seed * 409 + 5);
  const m = profile.length / 2;
  const x0 = profile[0]!, x1 = profile[m * 2 - 2]!;
  const top = Math.min(...profile.filter((_, i) => i % 2 === 1));
  const tal = baseY - (baseY - top) * (o.talus ?? 0.3);
  let out = poly([x0, baseY, ...profile, x1, baseY], { fill: lit, stroke: o.stroke ? INK : undefined, 'stroke-width': o.stroke, 'stroke-linejoin': 'round' });
  let faces = '', cracks = '', stripe = '';
  for (let i = 0; i < m - 1; i++) {
    const ax = profile[i * 2]!, ay = profile[i * 2 + 1]!, bx = profile[i * 2 + 2]!, by = profile[i * 2 + 3]!;
    if (bx - ax < 6) continue;
    const steps = Math.max(1, Math.round((bx - ax) / (18 + (baseY - top) * 0.12)));
    for (let k = 0; k < steps; k++) {
      const t0 = k / steps, t1 = (k + 0.35 + r() * 0.3) / steps;
      const xa = ax + (bx - ax) * t0, ya = ay + (by - ay) * t0, xb = ax + (bx - ax) * t1, yb = ay + (by - ay) * t1;
      const drop = (tal - Math.max(ya, yb)) * (0.75 + r() * 0.25);
      if (drop <= 2) continue;
      if ((k + i + seed) % 2 === 0) faces += `M${n(xa)} ${n(ya)}L${n(xb)} ${n(yb)}L${n(xb + 1)} ${n(yb + drop)}L${n(xa + 2)} ${n(ya + drop * 0.92)}Z`;
      else cracks += `M${n(xb)} ${n(yb + 1)}L${n(xb + 1)} ${n(yb + drop * 0.7)}`;
    }
    stripe += `M${n(ax)} ${n(ay + (tal - ay) * 0.3)}L${n(bx)} ${n(by + (tal - by) * 0.3)}L${n(bx)} ${n(by + (tal - by) * 0.38)}L${n(ax)} ${n(ay + (tal - ay) * 0.38)}Z`;
  }
  if (o.stripe) out += path(stripe, { fill: o.stripe, opacity: 0.7 });
  out += path(faces, { fill: side }) + path(cracks, { fill: 'none', stroke: shadow, 'stroke-width': 1.2, opacity: 0.8 });
  const skirt: number[] = [x0, baseY];
  const sk = Math.max(3, Math.round((x1 - x0) / 60));
  for (let i = 0; i <= sk; i++) skirt.push(x0 + ((x1 - x0) * i) / sk, tal + (r() - 0.5) * (baseY - tal) * 0.35);
  skirt.push(x1, baseY);
  out += poly(skirt, { fill: shadow });
  return out;
}

/** A small white church with a steeple. `x,y` is the ground under its door; about 185*s tall. */
export function church(x: number, y: number, s: number, lit = '#f8ecd4', shade = '#cdbccb', roof = '#6a4a5c'): string {
  const ol = { stroke: INK, 'stroke-width': 1.3, 'stroke-linejoin': 'round' } as const;
  const body = rect(34, -66, 44, 66, { fill: shade, ...ol }) + poly([34, -66, 40, -92, 82, -84, 78, -66], { fill: roof, ...ol })
    + rect(-38, -72, 76, 72, { fill: lit, ...ol }) + poly([-43, -72, 0, -112, 43, -72], { fill: lit, ...ol })
    + path('M-45 -70L0 -113L45 -70', { fill: 'none', stroke: roof, 'stroke-width': 5, 'stroke-linejoin': 'miter' })
    + rect(-13, -150, 26, 52, { fill: lit, ...ol }) + rect(3, -149, 9, 50, { fill: shade })
    + poly([-16, -150, 0, -186, 16, -150], { fill: roof, ...ol })
    + path('M0 -186L0 -202M-6 -196L6 -196', { fill: 'none', stroke: INK, 'stroke-width': 2 })
    + path('M-5 -122L-5 -134A5 5 0 0 1 5 -134L5 -122Z', { fill: roof })
    + path('M-9 0L-9 -26A9 9 0 0 1 9 -26L9 0Z', { fill: '#8a4a3a', ...ol })
    + path('M-6 -52L-6 -66A6 6 0 0 1 6 -66L6 -52Z', { fill: roof })
    + path('M-30 -22L-30 -44A5 5 0 0 1 -20 -44L-20 -22ZM20 -22L20 -44A5 5 0 0 1 30 -44L30 -22Z', { fill: roof })
    + rect(46, -44, 8, 22, { fill: roof }) + rect(62, -44, 8, 22, { fill: roof });
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${r4(s)})` }, body);
}

/** A dog trotting left. `x,y` is the ground under its middle; about 130*s long. */
export function dog(x: number, y: number, s: number, coat = '#f8ecd8', spot = '#9a4a30'): string {
  const ol = { stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' } as const;
  const body = path('M52 -62C64 -70 70 -78 68 -86', { fill: 'none', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' })
    + path('M52 -62C64 -70 70 -78 68 -86', { fill: 'none', stroke: coat, 'stroke-width': 4.5, 'stroke-linecap': 'round' })
    + poly([-34, -44, -24, -44, -34, -4, -46, 0, -44, -8], { fill: coat, ...ol }) + poly([-24, -40, -14, -42, -12, -4, -22, 0], { fill: coat, ...ol })
    + poly([32, -42, 44, -46, 54, -22, 60, -2, 50, 0, 44, -20], { fill: coat, ...ol }) + poly([24, -40, 34, -40, 30, -18, 34, 0, 24, 0], { fill: coat, ...ol })
    + path(dSmooth([-42, -62, -20, -70, 20, -68, 50, -66, 56, -52, 44, -38, 0, -36, -34, -40], true), { fill: coat, ...ol })
    + path(dSmooth([0, -69, 26, -68, 34, -56, 22, -46, 4, -50], true), { fill: spot })
    + path(dSmooth([-46, -64, -44, -84, -58, -92, -76, -88, -88, -78, -84, -72, -68, -70, -56, -58], true), { fill: coat, ...ol })
    + path(dSmooth([-48, -88, -42, -78, -46, -64, -56, -70, -58, -86], true), { fill: spot, ...ol })
    + circle(-68, -82, 1.8, { fill: INK }) + circle(-87, -77, 2.4, { fill: INK });
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${r4(s)})` }, body);
}

/** A freight wagon seen from behind with its driver. `x,y` is the ground under its middle; about 150*s wide. */
export function wagon(x: number, y: number, s: number): string {
  const ol = { stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' } as const;
  const wheel = (cx: number, cy: number, r: number) => {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 6;
      d += `M${n(cx - Math.cos(a) * r * 0.42)} ${n(cy - Math.sin(a) * r)}L${n(cx + Math.cos(a) * r * 0.42)} ${n(cy + Math.sin(a) * r)}`;
    }
    return ellipse(cx, cy, r * 0.42, r, { fill: 'none', stroke: INK, 'stroke-width': 7 }) + ellipse(cx, cy, r * 0.42, r, { fill: 'none', stroke: '#8a5638', 'stroke-width': 3.5 })
      + path(d, { fill: 'none', stroke: '#5a3626', 'stroke-width': 1.8 });
  };
  const body = poly([-70, 4, 96, -2, 86, 10, -60, 14], { fill: '#8a5a5c', opacity: 0.55 })
    + wheel(-46, -22, 22) + wheel(52, -22, 22)
    + rect(-52, -40, 104, 12, { fill: '#6a3f30', ...ol })
    + person(4, -78, 52, { top: '#6f8fb5', legs: '#4a3a44', hat: '#5a3828' })
    + rect(-34, -98, 26, 22, { fill: '#edb94a', ...ol }) + rect(-6, -94, 24, 18, { fill: '#e2a53c', ...ol })
    + rect(-56, -80, 112, 42, { fill: '#c98a54', ...ol }) + rect(-56, -80, 112, 8, { fill: '#e3ad70', ...ol })
    + path('M-56 -60L56 -60M-56 -49L56 -49M-30 -72L-30 -38M0 -72L0 -38M30 -72L30 -38', { fill: 'none', stroke: INK, 'stroke-width': 1.4 })
    + wheel(-64, -30, 32) + wheel(66, -30, 32);
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${r4(s)})` }, body);
}

/** A flat cast shadow under a figure, thrown to the right. */
export function castShadow(x: number, y: number, w: number, fill: string, opacity = 0.6): string {
  return poly([x - w * 0.25, y - w * 0.04, x + w, y - w * 0.14, x + w * 1.05, y - w * 0.04, x + w * 0.1, y + w * 0.08], { fill, opacity });
}

/** A telegraph pole with two cross-arms. `x,y` is its foot. */
export function telegraphPole(x: number, y: number, h: number, stroke = '#4a3038'): string {
  const w = Math.max(3, h * 0.035);
  return line(x, y, x, y - h, { stroke, 'stroke-width': w })
    + line(x - h * 0.16, y - h * 0.92, x + h * 0.16, y - h * 0.95, { stroke, 'stroke-width': w * 0.9 })
    + line(x - h * 0.13, y - h * 0.8, x + h * 0.13, y - h * 0.83, { stroke, 'stroke-width': w * 0.9 })
    + path(`M${n(x - h * 0.14)} ${n(y - h * 0.92)}l0 ${n(-h * 0.04)}M${n(x + h * 0.14)} ${n(y - h * 0.95)}l0 ${n(-h * 0.04)}M${n(x - h * 0.07)} ${n(y - h * 0.935)}l0 ${n(-h * 0.04)}M${n(x + h * 0.07)} ${n(y - h * 0.945)}l0 ${n(-h * 0.04)}`, { fill: 'none', stroke, 'stroke-width': w * 0.7 });
}
