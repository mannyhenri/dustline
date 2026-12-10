// Parts shared by the store conversation and the job board: the riding HUD strip, timber,
// tacks and pins, printed rules, and the small ink silhouettes that illustrate notices.
import {
  INK, PAPER_LIGHT, circle, compass, ellipse, g, line, logoPlaque, n, objectiveCard, path, poly, rect, rng, text, textWidth,
} from '@dustline/render';
import type { TextOptions } from '@dustline/render';

/** The three HUD papers along the top that both screens keep. */
export function hud(): string {
  return logoPlaque() + compass() + objectiveCard('REACH RIVERDALE', 'Follow the trail to town.');
}

export interface TimberOptions {
  fill: string;
  /** Colour of the grain strokes and plank gaps. */
  grain?: string;
  seed?: number;
  /** Planks run top to bottom instead of left to right. */
  vertical?: boolean;
  /** Number of planks the board is split into. */
  planks?: number;
  /** Outline width; 0 for none. */
  stroke?: number;
  /** Grain strokes per 100 px of length. */
  density?: number;
}

/** A flat board with plank gaps and short grain strokes. */
export function timber(x: number, y: number, w: number, h: number, o: TimberOptions): string {
  const r = rng((o.seed ?? 1) * 613 + Math.round(x * 3 + y * 7 + w));
  const grain = o.grain ?? INK;
  const sw = o.stroke ?? 3;
  let out = rect(x, y, w, h, sw ? { fill: o.fill, stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round' } : { fill: o.fill });
  const vertical = o.vertical ?? false;
  const planks = o.planks ?? 1;
  const long = vertical ? h : w, across = vertical ? w : h;
  let d = '';
  for (let i = 1; i < planks; i++) {
    const c = (across * i) / planks;
    d += vertical ? `M${n(x + c)} ${n(y)}L${n(x + c)} ${n(y + h)}` : `M${n(x)} ${n(y + c)}L${n(x + w)} ${n(y + c)}`;
  }
  if (d) out += path(d, { fill: 'none', stroke: grain, 'stroke-width': Math.max(1.5, sw * 0.7) });
  let gd = '';
  const count = Math.round((long / 100) * (o.density ?? 1.2) * Math.max(1, planks * 0.7));
  for (let i = 0; i < count; i++) {
    const a = r() * (long - 30) + 6, len = 14 + r() * Math.min(70, long * 0.3), c = 5 + r() * (across - 10);
    gd += vertical ? `M${n(x + c)} ${n(y + a)}l0 ${n(Math.min(len, long - a - 4))}` : `M${n(x + a)} ${n(y + c)}l${n(Math.min(len, long - a - 4))} 0`;
  }
  if (gd) out += path(gd, { fill: 'none', stroke: grain, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.7 });
  return out;
}

/** A round-headed tack or bolt with a flat shadow and a highlight. */
export function tack(cx: number, cy: number, r = 8, fill = '#8d8794', lit = '#c9c4cc'): string {
  return circle(cx + r * 0.25, cy + r * 0.35, r, { fill: INK, opacity: 0.35 })
    + circle(cx, cy, r, { fill, stroke: INK, 'stroke-width': Math.max(1.5, r * 0.3) })
    + circle(cx - r * 0.25, cy - r * 0.28, r * 0.32, { fill: lit });
}

/** A push pin seen from the front: a head above a short neck. */
export function pin(cx: number, cy: number, r = 11, fill = '#8d8794', lit = '#c9c4cc'): string {
  return ellipse(cx + 3, cy + r * 1.1, r * 0.9, r * 0.45, { fill: INK, opacity: 0.3 })
    + rect(cx - r * 0.3, cy, r * 0.6, r * 1.1, { fill, stroke: INK, 'stroke-width': 2 })
    + ellipse(cx, cy, r, r * 0.8, { fill, stroke: INK, 'stroke-width': 2.5 })
    + ellipse(cx - r * 0.25, cy - r * 0.25, r * 0.4, r * 0.25, { fill: lit });
}

/** A thin printed rule broken in the middle by a small open diamond. */
export function diamondRule(x1: number, x2: number, y: number, r = 6, stroke: string = INK, width = 1.8): string {
  const cx = (x1 + x2) / 2;
  return line(x1, y, cx - r * 2.6, y, { stroke, 'stroke-width': width, 'stroke-linecap': 'round' })
    + line(cx + r * 2.6, y, x2, y, { stroke, 'stroke-width': width, 'stroke-linecap': 'round' })
    + poly([cx, y - r, cx + r, y, cx, y + r, cx - r, y], { fill: PAPER_LIGHT, stroke, 'stroke-width': width + 0.6 });
}

/** Two short dashes set either side of a centred line of lettering. */
export function dashes(cx: number, y: number, inner: number, len: number, width = 3, stroke: string = INK): string {
  return line(cx - inner - len, y, cx - inner, y, { stroke, 'stroke-width': width })
    + line(cx + inner, y, cx + inner + len, y, { stroke, 'stroke-width': width });
}

/** Ink silhouette of a steer facing left. `x,y` is the ground under its middle; 1 is about 100 px long. */
export function steer(x: number, y: number, s: number, fill: string = INK): string {
  const body = 'M-48 -40L-56 -50L-48 -46C-42 -50 -34 -48 -30 -44C-18 -48 12 -50 34 -46C44 -44 48 -38 48 -30L45 -18L50 0L44 0L39 -16L33 -22L29 -10L32 0L26 0L21 -20C10 -18 -4 -18 -14 -20L-17 0L-23 0L-22 -20L-27 -22L-35 0L-41 0L-36 -24C-40 -26 -42 -30 -42 -34L-50 -27C-56 -25 -60 -30 -56 -35Z';
  const tail = 'M46 -43C54 -38 54 -26 52 -12';
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${n(s)})` },
    path(body, { fill }), path(tail, { fill: 'none', stroke: fill, 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
}

/** Ink silhouette of a horse at a run, facing right. `x,y` is the ground under it; 1 is about 70 px long. */
export function runningHorse(x: number, y: number, s: number, fill: string = INK): string {
  const body = 'M-22 -30C-12 -36 6 -36 14 -32L22 -46L30 -52L31 -47L40 -38L37 -33L30 -37L24 -22C26 -16 32 -12 38 -12L40 -6L32 -6C26 -8 20 -12 16 -16L10 -14L14 -2L8 0L2 -14C-6 -14 -12 -15 -16 -16L-24 -4L-34 0L-36 -5L-28 -9L-24 -22Z';
  const tail = 'M-22 -29C-32 -32 -38 -28 -44 -22C-38 -24 -32 -24 -26 -22Z';
  const mane = 'M14 -32L22 -46L18 -44L10 -34Z';
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${n(s)})` }, path(body, { fill }), path(tail, { fill }), path(mane, { fill }));
}

/** A few ink grass blades along a ground line, for notice illustrations. */
export function inkGrass(x0: number, x1: number, y: number, seed = 1, fill: string = INK, h = 9): string {
  const r = rng(seed * 419 + 5);
  let d = `M${n(x0)} ${n(y)}L${n(x1)} ${n(y)}`;
  let blades = '';
  for (let x = x0 + 6; x < x1 - 6; x += 10 + r() * 26) {
    for (let k = 0; k < 3; k++) {
      const lean = (k - 1) * 4 + (r() - 0.5) * 3, hh = h * (0.5 + r() * 0.8);
      blades += `M${n(x + k * 2 - 1.5)} ${n(y)}L${n(x + k * 2 + lean)} ${n(y - hh)}L${n(x + k * 2 + 1.5)} ${n(y)}Z`;
    }
  }
  return path(d, { fill: 'none', stroke: fill, 'stroke-width': 1.6, 'stroke-linecap': 'round' }) + path(blades, { fill });
}

/**
 * One run of lettering made exactly `width` pixels wide, centred on `cx`: squeezed if the face
 * runs wide, stretched sideways if it runs narrow. Used to match the measured width of printed lines.
 */
export function fitText(s: string, cx: number, y: number, size: number, width: number, o: TextOptions = {}): string {
  const w0 = textWidth(s, size, { ...o, maxWidth: undefined });
  if (w0 >= width || w0 === 0) return text(s, cx, y, size, { ...o, anchor: 'middle', maxWidth: width });
  return g({ transform: `translate(${n(cx)} 0) scale(${(width / w0).toFixed(4)} 1) translate(${n(-cx)} 0)` }, text(s, cx, y, size, { ...o, anchor: 'middle' }));
}
