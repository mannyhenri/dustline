// The printed-paper interface: cards, plaques, rules, markers and the riding HUD.
import { circle, dPoly, g, line, n, path, poly, rect, rng } from './svg.ts';
import { text, textWidth } from './lettering.ts';
import { INK, PAPER, PAPER_DARK, PAPER_LIGHT, TURQUOISE, TURQUOISE_LIGHT, TURQUOISE_PALE } from './style.ts';

export interface PaperOptions {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  /** Seed for the uneven edge. */
  seed?: number;
  /** Size of the bites out of the corners; 0 for square corners. */
  notch?: number;
  /** How uneven the edge is, in pixels. */
  rough?: number;
  /** Offset of the flat drop shadow; 0 for none. */
  shadow?: number;
  /** Draws a thin line inside the edge at this inset. */
  inner?: number;
  opacity?: number;
}

/** Path data for a sheet of paper with slightly uneven edges and bitten corners. */
export function dPaper(x: number, y: number, w: number, h: number, seed = 1, notch = 7, rough = 1.4): string {
  const r = rng(seed * 7919 + Math.round(x + y * 3 + w * 5 + h * 7));
  const j = () => (r() - 0.5) * 2 * rough;
  const p: number[] = [];
  const side = (x0: number, y0: number, x1: number, y1: number) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(2, Math.round(len / 46));
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const o = i === 0 || i === steps ? 0 : j();
      p.push(x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o);
    }
  };
  const c = notch;
  const corner = (cx: number, cy: number, dx: number, dy: number) => {
    if (c > 0) p.push(cx + dx * c * 0.55, cy + dy * c * 0.55);
  };
  side(x + c, y, x + w - c, y); corner(x + w, y, -1, 1);
  side(x + w, y + c, x + w, y + h - c); corner(x + w, y + h, -1, -1);
  side(x + w - c, y + h, x + c, y + h); corner(x, y + h, 1, -1);
  side(x, y + h - c, x, y + c); corner(x, y, 1, 1);
  return dPoly(p);
}

/** A sheet of printed paper. */
export function paper(x: number, y: number, w: number, h: number, o: PaperOptions = {}): string {
  const d = dPaper(x, y, w, h, o.seed ?? 1, o.notch ?? 7, o.rough ?? 1.4);
  const sw = o.strokeWidth ?? 3;
  let out = '';
  const sh = o.shadow ?? 5;
  if (sh) out += path(d, { fill: INK, opacity: 0.28, transform: `translate(${n(sh)} ${n(sh + 1)})` });
  out += path(d, { fill: o.fill ?? PAPER, stroke: o.stroke ?? INK, 'stroke-width': sw, 'stroke-linejoin': 'round' });
  if (o.inner) {
    const i = o.inner;
    out += path(dPaper(x + i, y + i, w - 2 * i, h - 2 * i, (o.seed ?? 1) + 3, Math.max(0, (o.notch ?? 7) - 2), 0.6),
      { fill: 'none', stroke: o.stroke ?? INK, 'stroke-width': 1, opacity: 0.55 });
  }
  return o.opacity !== undefined ? g({ opacity: o.opacity }, out) : out;
}

/** A five-pointed star. */
export function star(cx: number, cy: number, r: number, fill: string = INK, rot = 0): string {
  const p: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * 36 - 90 + rot) * (Math.PI / 180);
    const rr = i % 2 ? r * 0.42 : r;
    p.push(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
  }
  return poly(p, { fill });
}

/** The turquoise diamond that marks what the player should attend to. */
export function attention(cx: number, cy: number, r: number, o: { outline?: string; core?: string } = {}): string {
  const d = (k: number) => [cx, cy - r * k, cx + r * k, cy, cx, cy + r * k, cx - r * k, cy];
  return poly(d(1), { fill: TURQUOISE_LIGHT, stroke: o.outline ?? INK, 'stroke-width': Math.max(1.5, r * 0.16), 'stroke-linejoin': 'miter' })
    + poly(d(0.62), { fill: o.core ?? PAPER_LIGHT, stroke: TURQUOISE, 'stroke-width': Math.max(1, r * 0.1) })
    + poly(d(0.3), { fill: TURQUOISE });
}

/** An open diamond, the bullet of menu rows. */
export function bullet(cx: number, cy: number, r: number, stroke: string = INK, width = 3): string {
  return poly([cx, cy - r, cx + r, cy, cx, cy + r, cx - r, cy], { fill: 'none', stroke, 'stroke-width': width, 'stroke-linejoin': 'miter' });
}

/** A printed rule; `double` adds a thin second line beneath a thick one. */
export function rule(x1: number, x2: number, y: number, o: { double?: boolean; width?: number; stroke?: string; opacity?: number } = {}): string {
  const stroke = o.stroke ?? INK;
  const w = o.width ?? 2;
  let out = line(x1, y, x2, y, { stroke, 'stroke-width': w, opacity: o.opacity });
  if (o.double) out += line(x1, y + w + 3, x2, y + w + 3, { stroke, 'stroke-width': Math.max(1, w / 2), opacity: o.opacity });
  return out;
}

/** The turquoise bar behind the selected row, with roughly inked ends. */
export function selectBar(x: number, y: number, w: number, h: number, seed = 1, fill: string = TURQUOISE): string {
  return path(dPaper(x, y, w, h, seed + 40, 5, 2.2), { fill });
}

/** A lettered plaque: paper with a slab title between two stars. */
export function plaque(x: number, y: number, w: number, h: number, title: string, o: { size?: number; stars?: boolean; seed?: number; sub?: string } = {}): string {
  const size = o.size ?? h * 0.58;
  const cx = x + w / 2;
  const base = y + h / 2 + size / 2;
  let out = paper(x, y, w, h, { seed: o.seed ?? 2, inner: 4 });
  const tw = textWidth(title, size);
  out += text(title, cx, base, size, { anchor: 'middle' });
  if (o.stars !== false) {
    out += star(cx - tw / 2 - size * 0.62, y + h / 2, size * 0.3) + star(cx + tw / 2 + size * 0.62, y + h / 2, size * 0.3);
  }
  return out;
}

/** The game's name plate in the top-left corner. */
export function logoPlaque(x = 20, y = 22): string {
  return plaque(x, y, 290, 58, 'DUSTLINE', { size: 35, seed: 3 });
}

/** The compass strip across the top. `labels` are the five headings shown, left to right. */
export function compass(labels: string[] = ['W', 'NW', 'N', 'NE', 'E'], cx = 1000, y = 24): string {
  const w = 600, h = 42, x = cx - w / 2;
  let out = paper(x, y, w, h, { seed: 5, inner: 4 });
  const xs = [x + 35, x + 165, cx, x + 435, x + 567];
  labels.forEach((l, i) => {
    const big = i === 2, small = l.length > 1;
    const size = big ? 25 : small ? 14 : 22;
    out += text(l, xs[i]!, y + h / 2 + size / 2 - (big ? 0 : 0), size, { anchor: 'middle', face: small ? 'slabLight' : 'slab' });
  });
  for (let i = 0; i < 4; i++) {
    const mx = (xs[i]! + xs[i + 1]!) / 2;
    out += line(mx, y + 14, mx, y + h - 14, { stroke: INK, 'stroke-width': 2 });
    for (const q of [0.5]) {
      out += circle((xs[i]! + mx) / 2 + (i === 0 ? 4 : 0), y + h / 2, 1.6, { fill: INK });
      out += circle((mx + xs[i + 1]!) / 2 - (i === 3 ? 4 : 0), y + h / 2, 1.6, { fill: INK });
      void q;
    }
  }
  out += poly([cx - 13, y - 16, cx + 13, y - 16, cx, y + 6], { fill: INK, stroke: PAPER, 'stroke-width': 1.5 });
  return out;
}

/** The objective card in the top-right corner. */
export function objectiveCard(title: string, sub?: string, o: { x?: number; y?: number; w?: number; icon?: string; titleSize?: number; face?: 'slab' | 'italicBold' } = {}): string {
  const w = o.w ?? 320, x = o.x ?? 1978 - w, y = o.y ?? 22, h = sub ? 88 : 62;
  const size = o.titleSize ?? 22;
  let out = paper(x, y, w, h, { seed: 7, inner: 4 });
  out += o.icon ?? attention(x + 36, y + 29, 17);
  out += text(title, x + 69, y + 25 + size / 2, size, { face: o.face ?? 'slab', maxWidth: w - 86 });
  if (sub) {
    out += rule(x + 69, x + w - 18, y + 46, { width: 1.5 });
    out += text(sub, x + 69, y + 71, 15, { face: 'italic', weight: 11, maxWidth: w - 86 });
  }
  return out;
}

/** A small horse seen from the side, used as an icon. `pose` 0 walks, 1 trots, 2 canters. */
export function horseIcon(cx: number, cy: number, s: number, fill: string = INK, pose = 0): string {
  const legs = [
    'M-14 2L-16 14L-17 24M-9 3L-8 14L-8 24M10 2L9 14L9 24M15 1L17 13L17 24',
    'M-14 2L-20 12L-17 22M-9 3L-5 13L-9 22M10 2L5 13L8 22M15 1L22 10L20 20',
    'M-14 2L-24 8L-30 14M-10 3L-16 13L-24 17M11 2L18 10L26 9M15 0L25 4L32 8',
  ][pose]!;
  const body = 'M-17 -6C-10 -10 6 -10 14 -7L20 -18L26 -22L27 -18L33 -11L30 -8L25 -11L20 3C10 6 -8 6 -16 3Z';
  const tail = pose === 2 ? 'M-17 -5C-26 -8 -30 -6 -34 -2' : 'M-17 -5C-23 -4 -24 4 -22 12';
  return g({ transform: `translate(${n(cx)} ${n(cy)}) scale(${n(s)})` },
    path(body, { fill }), path(legs, { fill: 'none', stroke: fill, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    path(tail, { fill: 'none', stroke: fill, 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
}

/** A horse's head in profile, facing left, as on the horse panel. */
export function horseHead(cx: number, cy: number, s: number, fill = '#4a2c20'): string {
  const d = 'M22 -30L14 -20C4 -22 -8 -14 -14 -2L-30 14C-34 18 -32 26 -26 26L-18 25C-12 18 -4 16 2 14C8 22 14 30 30 32C28 10 30 -8 26 -20L28 -32Z';
  return g({ transform: `translate(${n(cx)} ${n(cy)}) scale(${n(s)})` },
    path(d, { fill, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }),
    path('M14 -20C20 -6 22 10 30 32L36 20C34 4 32 -12 26 -20Z', { fill: INK, opacity: 0.55 }),
    circle(-2, -4, 2, { fill: PAPER_LIGHT }));
}

export interface HorsePanelOptions {
  /** 0 to 1. */
  stamina?: number;
  gait?: 'Walk' | 'Trot' | 'Canter';
  x?: number;
  y?: number;
}

/** The horse panel in the bottom-left corner: stamina and gait. */
export function horsePanel(o: HorsePanelOptions = {}): string {
  const x = o.x ?? 16, y = o.y ?? 966, w = 452, h = 148;
  const stamina = o.stamina ?? 0.86, gait = o.gait ?? 'Canter';
  let out = paper(x, y, w, h, { seed: 9, inner: 5 });
  out += horseHead(x + 50, y + 46, 1.15);
  out += text('HORSE', x + 102, y + 33, 20);
  out += text('Stamina', x + 102, y + 63, 14, { face: 'italicBold' });
  const bx = x + 196, by = y + 42, bw = 240, bh = 22, segs = 9;
  out += rect(bx, by, bw, bh, { fill: PAPER_LIGHT, stroke: INK, 'stroke-width': 2.5 });
  out += rect(bx + 2, by + 2, (bw - 4) * stamina, bh - 4, { fill: TURQUOISE_LIGHT });
  for (let i = 1; i < segs; i++) {
    const sx = bx + (bw / segs) * i;
    if (sx < bx + bw * stamina) out += line(sx, by + 2, sx, by + bh - 2, { stroke: TURQUOISE, 'stroke-width': 2 });
  }
  out += line(bx + 2 + (bw - 4) * stamina, by + 1, bx + 2 + (bw - 4) * stamina, by + bh - 1, { stroke: INK, 'stroke-width': 2 });
  out += text('Gait', x + 102, y + 98, 14, { face: 'italicBold' });
  const gaits = ['Walk', 'Trot', 'Canter'] as const;
  const gx = [x + 197, x + 289, x + 391];
  gaits.forEach((name, i) => {
    const on = name === gait;
    if (on) out += rect(gx[i]! - 45, y + 78, 90, 62, { rx: 9, fill: TURQUOISE_PALE });
    out += horseIcon(gx[i]! + 2, y + 96, 0.72, on ? '#14524c' : INK, i);
    out += text(name, gx[i]!, y + 134, 14, { face: 'italicBold', anchor: 'middle', fill: on ? '#0e3f3a' : INK });
    if (i > 0) out += line(gx[i]! - (i === 1 ? 47 : 53), y + 84, gx[i]! - (i === 1 ? 47 : 53), y + 138, { stroke: INK, 'stroke-width': 2 });
  });
  return out;
}

/** A flat wash over the whole screen, used to dim the game behind a menu. */
export function dim(fill = INK, opacity = 0.5): string {
  return rect(0, 0, 2000, 1131, { fill, opacity });
}

/** A paper button with a slab label. `on` paints it turquoise. */
export function button(x: number, y: number, w: number, h: number, label: string, o: { on?: boolean; size?: number; seed?: number; fill?: string } = {}): string {
  const size = o.size ?? h * 0.42;
  return paper(x, y, w, h, { seed: o.seed ?? 11, fill: o.fill ?? (o.on ? TURQUOISE : PAPER_DARK), shadow: 3, notch: 5 })
    + text(label, x + w / 2, y + h / 2 + size / 2, size, { anchor: 'middle', fill: o.on ? PAPER_LIGHT : INK, maxWidth: w - 20 });
}
