// All lettering in the game. Each letter is a skeleton of strokes drawn by code, so no font
// is ever loaded. Letters sit on a grid: cap top at y=0, x-height at y=40, baseline at y=100,
// descenders to y=130.
import { esc, n } from './svg.ts';

type Cmd = [string, ...number[]];
type Stroke = Cmd[];
/** A serif: x, y, and side (-1 left only, 1 right only, 0 both). */
type Serif = [number, number, number?];
interface Glyph {
  w: number;
  s: Stroke[];
  f?: Serif[];
  /** Dots: x, y and size relative to the stroke. */
  d?: [number, number, number?][];
}

/** Polyline through x,y pairs. */
function P(...p: number[]): Stroke {
  const out: Stroke = [];
  for (let i = 0; i < p.length; i += 2) out.push([i ? 'L' : 'M', p[i]!, p[i + 1]!]);
  return out;
}
/** Elliptical arc from angle a0 to a1 in degrees. 0 is east, 90 is south (down the page). */
function A(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): Stroke {
  const out: Stroke = [];
  const steps = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90));
  const da = ((a1 - a0) / steps) * (Math.PI / 180);
  const k = (4 / 3) * Math.tan(da / 4);
  let a = a0 * (Math.PI / 180);
  out.push(['M', cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  for (let i = 0; i < steps; i++) {
    const b = a + da;
    out.push(['C',
      cx + rx * (Math.cos(a) - k * Math.sin(a)), cy + ry * (Math.sin(a) + k * Math.cos(a)),
      cx + rx * (Math.cos(b) + k * Math.sin(b)), cy + ry * (Math.sin(b) - k * Math.cos(b)),
      cx + rx * Math.cos(b), cy + ry * Math.sin(b)]);
    a = b;
  }
  if (Math.abs(a1 - a0) >= 360) out.push(['Z']);
  return out;
}
/** One cubic curve. */
function Cv(x0: number, y0: number, ...c: number[]): Stroke {
  const out: Stroke = [['M', x0, y0]];
  for (let i = 0; i < c.length; i += 6) out.push(['C', ...c.slice(i, i + 6)]);
  return out;
}
/** Joins strokes end to end into one. */
function J(...parts: Stroke[]): Stroke {
  const out: Stroke = [];
  parts.forEach((part, i) => part.forEach((c, j) => out.push(i > 0 && j === 0 ? ['L', c[1]!, c[2]!] : c)));
  return out;
}
const O = (cx: number, cy: number, rx: number, ry: number) => A(cx, cy, rx, ry, 0, 360);

const bowl = () => O(26, 70, 26, 30);
const arch = (x: number, r: number) => J(A(x + r, 40 + r + 2, r, r + 2, 180, 360), P(x + 2 * r, 100));

const GLYPHS: Record<string, Glyph> = {
  A: { w: 72, s: [P(0, 100, 36, 0, 72, 100), P(15, 64, 57, 64)], f: [[0, 100], [72, 100]] },
  B: { w: 62, s: [P(0, 0, 0, 100), J(P(0, 0, 36, 0), A(36, 25, 23, 25, -90, 90), P(0, 50)), J(P(0, 50, 37, 50), A(37, 75, 25, 25, -90, 90), P(0, 100))], f: [[0, 0, -1], [0, 100, -1]] },
  C: { w: 66, s: [A(36, 50, 36, 50, -38, -322)] },
  D: { w: 68, s: [P(0, 0, 0, 100), J(P(0, 0, 26, 0), A(26, 50, 42, 50, -90, 90), P(0, 100))], f: [[0, 0, -1], [0, 100, -1]] },
  E: { w: 56, s: [P(56, 0, 0, 0, 0, 100, 56, 100), P(0, 50, 40, 50)], f: [[0, 0, -1], [0, 100, -1]] },
  F: { w: 54, s: [P(54, 0, 0, 0, 0, 100), P(0, 50, 38, 50)], f: [[0, 0, -1], [0, 100]] },
  G: { w: 70, s: [J(A(36, 50, 36, 50, -38, -325), P(66, 56, 42, 56))] },
  H: { w: 68, s: [P(0, 0, 0, 100), P(68, 0, 68, 100), P(0, 50, 68, 50)], f: [[0, 0], [0, 100], [68, 0], [68, 100]] },
  I: { w: 0, s: [P(0, 0, 0, 100)], f: [[0, 0], [0, 100]] },
  J: { w: 48, s: [J(P(48, 0, 48, 70), A(24, 70, 24, 30, 0, 180))], f: [[48, 0]] },
  K: { w: 66, s: [P(0, 0, 0, 100), P(64, 0, 0, 58), P(24, 38, 66, 100)], f: [[0, 0], [0, 100], [64, 0], [66, 100]] },
  L: { w: 52, s: [P(0, 0, 0, 100, 52, 100)], f: [[0, 0]] },
  M: { w: 88, s: [P(0, 100, 0, 0, 44, 72, 88, 0, 88, 100)], f: [[0, 100], [88, 100], [0, 0, -1], [88, 0, 1]] },
  N: { w: 70, s: [P(0, 100, 0, 0, 70, 100, 70, 0)], f: [[0, 100], [0, 0, -1], [70, 0]] },
  O: { w: 74, s: [O(37, 50, 37, 50)] },
  P: { w: 60, s: [P(0, 0, 0, 100), J(P(0, 0, 35, 0), A(35, 27, 25, 27, -90, 90), P(0, 54))], f: [[0, 0, -1], [0, 100]] },
  Q: { w: 74, s: [O(37, 50, 37, 50), P(46, 74, 74, 108)] },
  R: { w: 64, s: [P(0, 0, 0, 100), J(P(0, 0, 35, 0), A(35, 27, 25, 27, -90, 90), P(0, 54)), P(30, 54, 64, 100)], f: [[0, 0, -1], [0, 100], [64, 100]] },
  S: { w: 58, s: [J(A(29, 26, 27, 26, -28, -270), A(29, 76, 29, 24, -90, 152))] },
  T: { w: 64, s: [P(0, 0, 64, 0), P(32, 0, 32, 100)], f: [[32, 100]] },
  U: { w: 68, s: [J(P(0, 0, 0, 64), A(34, 64, 34, 36, 180, 0), P(68, 0))], f: [[0, 0], [68, 0]] },
  V: { w: 70, s: [P(0, 0, 35, 100, 70, 0)], f: [[0, 0], [70, 0]] },
  W: { w: 98, s: [P(0, 0, 24, 100, 49, 26, 74, 100, 98, 0)], f: [[0, 0], [98, 0]] },
  X: { w: 66, s: [P(0, 0, 66, 100), P(66, 0, 0, 100)], f: [[0, 0], [66, 0], [0, 100], [66, 100]] },
  Y: { w: 68, s: [P(0, 0, 34, 52, 68, 0), P(34, 52, 34, 100)], f: [[0, 0], [68, 0], [34, 100]] },
  Z: { w: 60, s: [P(0, 0, 60, 0, 0, 100, 60, 100)] },

  0: { w: 58, s: [O(29, 50, 29, 50)] },
  1: { w: 38, s: [P(4, 22, 26, 0, 26, 100)], f: [[26, 100]] },
  2: { w: 56, s: [J(A(28, 29, 26, 29, -172, 42), P(0, 100, 56, 100))] },
  3: { w: 56, s: [J(A(26, 26, 25, 26, -150, 90), A(26, 76, 29, 24, -90, 152))] },
  4: { w: 62, s: [P(46, 100, 46, 0, 0, 68, 62, 68)], f: [[46, 100]] },
  5: { w: 56, s: [J(P(52, 0, 8, 0, 5, 46), A(27, 68, 28, 31, -128, 152))] },
  6: { w: 58, s: [O(30, 68, 28, 32), Cv(50, 2, 24, 4, 2, 34, 2, 68)] },
  7: { w: 56, s: [P(0, 0, 56, 0, 22, 100)] },
  8: { w: 58, s: [O(29, 26, 24, 26), O(29, 76, 29, 24)] },
  9: { w: 58, s: [O(28, 32, 28, 32), Cv(56, 32, 56, 66, 34, 96, 8, 98)] },

  a: { w: 52, s: [bowl(), P(52, 40, 52, 100)], f: [[52, 100, 1]] },
  b: { w: 52, s: [P(0, 0, 0, 100), bowl()], f: [[0, 0, -1]] },
  c: { w: 46, s: [A(26, 70, 26, 30, -40, -320)] },
  d: { w: 52, s: [bowl(), P(52, 0, 52, 100)], f: [[52, 100, 1], [52, 0, -1]] },
  e: { w: 52, s: [J(P(0, 68, 52, 68), A(26, 70, 26, 30, -4, -318))] },
  f: { w: 34, s: [J(Cv(42, 8, 28, -4, 14, 2, 14, 24), P(14, 100)), P(0, 40, 32, 40)], f: [[14, 100]] },
  g: { w: 52, s: [bowl(), J(P(52, 40, 52, 106), A(27, 106, 25, 24, 0, 150))] },
  h: { w: 50, s: [P(0, 0, 0, 100), arch(0, 25)], f: [[0, 0, -1], [0, 100], [50, 100]] },
  i: { w: 0, s: [P(0, 40, 0, 100)], f: [[0, 40, -1], [0, 100]], d: [[0, 14]] },
  j: { w: 14, s: [J(P(14, 40, 14, 108), A(-2, 108, 16, 20, 0, 110))], f: [[14, 40, -1]], d: [[14, 14]] },
  k: { w: 46, s: [P(0, 0, 0, 100), P(44, 40, 0, 76), P(16, 64, 46, 100)], f: [[0, 0, -1], [0, 100], [46, 100]] },
  l: { w: 0, s: [P(0, 0, 0, 100)], f: [[0, 0, -1], [0, 100]] },
  m: { w: 80, s: [P(0, 40, 0, 100), arch(0, 20), arch(40, 20)], f: [[0, 40, -1], [0, 100], [40, 100], [80, 100]] },
  n: { w: 50, s: [P(0, 40, 0, 100), arch(0, 25)], f: [[0, 40, -1], [0, 100], [50, 100]] },
  o: { w: 54, s: [O(27, 70, 27, 30)] },
  p: { w: 52, s: [P(0, 40, 0, 130), bowl()], f: [[0, 40, -1], [0, 130]] },
  q: { w: 52, s: [bowl(), P(52, 40, 52, 130)], f: [[52, 130]] },
  r: { w: 38, s: [P(0, 40, 0, 100), A(24, 66, 24, 26, 180, 308)], f: [[0, 40, -1], [0, 100]] },
  s: { w: 42, s: [J(A(21, 55, 19, 15, -25, -270), A(21, 85, 21, 15, -90, 152))] },
  t: { w: 36, s: [J(P(14, 12, 14, 84), A(30, 84, 16, 16, 180, 62)), P(0, 40, 34, 40)] },
  u: { w: 50, s: [J(P(0, 40, 0, 74), A(25, 74, 25, 26, 180, 0), P(50, 40)), P(50, 40, 50, 100)], f: [[0, 40, -1], [50, 100, 1]] },
  v: { w: 48, s: [P(0, 40, 24, 100, 48, 40)], f: [[0, 40], [48, 40]] },
  w: { w: 70, s: [P(0, 40, 17, 100, 35, 52, 53, 100, 70, 40)], f: [[0, 40], [70, 40]] },
  x: { w: 46, s: [P(0, 40, 46, 100), P(46, 40, 0, 100)], f: [[0, 40], [46, 40], [0, 100], [46, 100]] },
  y: { w: 48, s: [P(0, 40, 24, 100), P(48, 40, 12, 130)], f: [[0, 40], [48, 40]] },
  z: { w: 44, s: [P(0, 40, 44, 40, 0, 100, 44, 100)] },

  '.': { w: 6, s: [], d: [[3, 97]] },
  ',': { w: 8, s: [P(5, 99, 0, 116)], d: [[5, 97]] },
  ':': { w: 6, s: [], d: [[3, 52], [3, 97]] },
  ';': { w: 8, s: [P(5, 99, 0, 116)], d: [[5, 52], [5, 97]] },
  '!': { w: 6, s: [P(3, 0, 3, 68)], d: [[3, 97]] },
  '?': { w: 46, s: [J(A(23, 26, 22, 26, -165, 90), P(23, 68))], d: [[23, 97]] },
  "'": { w: 6, s: [P(4, 0, 2, 24)] },
  '"': { w: 22, s: [P(4, 0, 2, 24), P(20, 0, 18, 24)] },
  '-': { w: 30, s: [P(2, 62, 28, 62)] },
  '–': { w: 50, s: [P(0, 60, 50, 60)] },
  '—': { w: 84, s: [P(0, 60, 84, 60)] },
  '·': { w: 14, s: [], d: [[7, 58]] },
  '•': { w: 22, s: [], d: [[11, 58, 1.5]] },
  '(': { w: 20, s: [Cv(20, -8, -2, 22, -2, 86, 20, 116)] },
  ')': { w: 20, s: [Cv(0, -8, 22, 22, 22, 86, 0, 116)] },
  '/': { w: 40, s: [P(0, 112, 40, -8)] },
  '&': { w: 70, s: [Cv(68, 100, 68, 100, 18, 30, 18, 30, 8, 14, 18, 0, 32, 0, 46, 0, 54, 14, 46, 28, 40, 38, 4, 52, 4, 76, 4, 92, 16, 100, 30, 100, 48, 100, 60, 80, 66, 56)] },
  $: { w: 58, s: [J(A(29, 26, 27, 26, -28, -270), A(29, 76, 29, 24, -90, 152)), P(29, -14, 29, 114)] },
  '%': { w: 72, s: [O(14, 22, 14, 22), O(58, 78, 14, 22), P(60, 0, 12, 100)] },
  '+': { w: 52, s: [P(2, 58, 50, 58), P(26, 34, 26, 82)] },
  '×': { w: 44, s: [P(2, 40, 42, 84), P(42, 40, 2, 84)] },
  '²': { w: 30, s: [J(A(15, 14, 13, 14, -172, 42), P(1, 48, 30, 48))] },
  '…': { w: 58, s: [], d: [[3, 97], [29, 97], [55, 97]] },
  '✓': { w: 56, s: [P(0, 58, 20, 84, 56, 16)] },
  '#': { w: 60, s: [P(20, 0, 12, 100), P(48, 0, 40, 100), P(2, 34, 60, 34), P(0, 68, 58, 68)] },
  '[': { w: 18, s: [P(18, -8, 0, -8, 0, 116, 18, 116)] },
  ']': { w: 18, s: [P(0, -8, 18, -8, 18, 116, 0, 116)] },
  '=': { w: 50, s: [P(0, 46, 50, 46), P(0, 70, 50, 70)] },
  '°': { w: 26, s: [O(13, 12, 11, 11)] },
};
GLYPHS['’'] = GLYPHS["'"]!;
GLYPHS['‘'] = GLYPHS["'"]!;
GLYPHS['“'] = GLYPHS['"']!;
GLYPHS['”'] = GLYPHS['"']!;

export function hasGlyph(c: string): boolean {
  return c === ' ' || c in GLYPHS;
}

export interface Face {
  /** Stroke thickness on the 100-unit grid. */
  weight: number;
  /** How far a serif reaches past the stroke, and how thick it is. 0 for none. */
  serif: number;
  serifWeight: number;
  /** Lean in degrees; positive leans right. */
  slant: number;
  /** Width relative to height. */
  wide: number;
  /** Space between letters on the grid. */
  gap: number;
  space: number;
  round: boolean;
}

export const FACES = {
  /** Heavy Western slab for titles, signs and buttons. */
  slab: { weight: 30, serif: 12, serifWeight: 20, slant: 0, wide: 0.8, gap: 31, space: 56, round: false },
  /** Lighter slab for small labels and sign boards. */
  slabLight: { weight: 19, serif: 10, serifWeight: 13, slant: 0, wide: 0.84, gap: 27, space: 50, round: false },
  /** Italic serif for body text and captions. */
  italic: { weight: 9, serif: 6, serifWeight: 6, slant: 13, wide: 0.92, gap: 18, space: 42, round: true },
  /** Bold italic for emphasis in body text. */
  italicBold: { weight: 14, serif: 6, serifWeight: 9, slant: 13, wide: 0.92, gap: 19, space: 42, round: true },
  /** Upright book face for newspaper columns. */
  roman: { weight: 9, serif: 7, serifWeight: 6, slant: 0, wide: 0.9, gap: 19, space: 40, round: true },
  romanBold: { weight: 15, serif: 8, serifWeight: 10, slant: 0, wide: 0.88, gap: 21, space: 40, round: true },
  /** Typewriter face for telegrams. */
  type: { weight: 9, serif: 10, serifWeight: 7, slant: 0, wide: 1, gap: 22, space: 52, round: true },
} satisfies Record<string, Face>;

export type FaceName = keyof typeof FACES;

export interface TextOptions {
  face?: FaceName | Face;
  fill?: string;
  /** Where x sits in the run. */
  anchor?: 'start' | 'middle' | 'end';
  /** Extra space between letters, on the grid. */
  track?: number;
  /** Overrides the face weight. */
  weight?: number;
  /** Squeezes the run to this width if it would be longer. */
  maxWidth?: number;
  /** An outline drawn behind the letters. */
  outline?: { color: string; width: number };
  /** A flat copy drawn behind the letters. */
  shadow?: { color: string; dx: number; dy: number };
  opacity?: number;
}

function faceOf(o: TextOptions): Face {
  const f = typeof o.face === 'object' ? o.face : FACES[o.face ?? 'slab'];
  return o.weight === undefined ? f : { ...f, weight: o.weight };
}

function gridWidth(s: string, f: Face, track: number): number {
  let w = 0;
  let count = 0;
  for (const ch of s) {
    if (ch === ' ') w += f.space + track;
    else {
      const gl = GLYPHS[ch];
      if (!gl) throw new Error(`no glyph for "${ch}" in "${s}"`);
      w += gl.w + f.weight + f.gap + track;
    }
    count++;
  }
  return count ? w - f.gap - track : 0;
}

/** Width in pixels of a run whose capitals are `size` pixels tall. */
export function textWidth(s: string, size: number, o: TextOptions = {}): number {
  const f = faceOf(o);
  const w = gridWidth(s, f, o.track ?? 0) * (size / (100 + f.weight)) * f.wide;
  return o.maxWidth !== undefined ? Math.min(w, o.maxWidth) : w;
}

function strokeD(st: Stroke, dx: number): string {
  let d = '';
  for (const c of st) {
    d += c[0];
    for (let i = 1; i < c.length; i++) d += (i > 1 ? ' ' : '') + n((c[i] as number) + (i % 2 === 1 ? dx : 0));
  }
  return d;
}

/**
 * One run of lettering. `y` is the baseline and `size` the height of a capital in pixels.
 * The run carries its text in `data-t` so tests and tools can read what a screen says.
 */
export function text(s: string, x: number, y: number, size: number, o: TextOptions = {}): string {
  const f = faceOf(o);
  const track = o.track ?? 0;
  const sy = size / (100 + f.weight);
  let sx = sy * f.wide;
  const natural = gridWidth(s, f, track) * sx;
  if (o.maxWidth !== undefined && natural > o.maxWidth) sx *= o.maxWidth / natural;
  const width = gridWidth(s, f, track) * sx;
  const left = o.anchor === 'middle' ? x - width / 2 : o.anchor === 'end' ? x - width : x;

  let main = '';
  let serifs = '';
  let dots = '';
  let cx = f.weight / 2;
  const half = f.weight / 2;
  for (const ch of s) {
    if (ch === ' ') { cx += f.space + track; continue; }
    const gl = GLYPHS[ch]!;
    for (const st of gl.s) main += strokeD(st, cx);
    for (const [px, py, k = 1] of gl.d ?? []) {
      const r = f.weight * 0.62 * k;
      dots += `M${n(cx + px - r)} ${n(py)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
    }
    if (f.serif > 0 && gl.f) {
      for (const [fx, fy, side = 0] of gl.f) {
        const yy = fy < 50 ? fy - half + f.serifWeight / 2 : fy + half - f.serifWeight / 2;
        const x0 = cx + fx - (side <= 0 ? half + f.serif : 0);
        const x1 = cx + fx + (side >= 0 ? half + f.serif : 0);
        serifs += `M${n(x0)} ${n(yy)}L${n(x1)} ${n(yy)}`;
      }
    }
    cx += gl.w + f.weight + f.gap + track;
  }

  const skew = f.slant ? ` skewX(${n(-f.slant)})` : '';
  const tf = `translate(${n(left)} ${n(y)})${skew} scale(${Math.round(sx * 10000) / 10000} ${Math.round(sy * 10000) / 10000}) translate(0 ${n(-100 - half)})`;
  const cap = f.round ? 'round' : 'square';
  const join = f.round ? 'round' : 'miter';
  const layer = (color: string, extra: number, shift = '') => {
    let out = !main ? '' : `<path d="${main}" fill="none" stroke="${color}" stroke-width="${n(f.weight + extra)}" stroke-linecap="${cap}" stroke-linejoin="${join}" stroke-miterlimit="2.2"${shift}/>`;
    if (dots) out += `<path d="${dots}" fill="${color}"${extra ? ` stroke="${color}" stroke-width="${n(extra)}"` : ''}${shift}/>`;
    if (serifs) out += `<path d="${serifs}" fill="none" stroke="${color}" stroke-width="${n(f.serifWeight + extra)}" stroke-linecap="${extra ? 'square' : 'butt'}"${shift}/>`;
    return out;
  };
  const fill = o.fill ?? '#2b1b12';
  let body = '';
  if (o.shadow) body += layer(o.shadow.color, o.outline ? o.outline.width / sy * 2 : 0, ` transform="translate(${n(o.shadow.dx / sx)} ${n(o.shadow.dy / sy)})"`);
  if (o.outline) body += layer(o.outline.color, (o.outline.width / sy) * 2);
  body += layer(fill, 0);
  const op = o.opacity !== undefined ? ` opacity="${n(o.opacity)}"` : '';
  return `<g data-t="${esc(s)}" transform="${tf}"${op}>${body}</g>`;
}

/** Breaks prose into lines no wider than `maxWidth` pixels. */
export function wrap(s: string, maxWidth: number, size: number, o: TextOptions = {}): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const word of s.split(/\s+/).filter(Boolean)) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && textWidth(next, size, o) > maxWidth) { lines.push(cur); cur = word; }
    else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Wrapped prose, one run per line. Returns the drawing and the baseline after the last line. */
export function paragraph(s: string, x: number, y: number, size: number, lineHeight: number, maxWidth: number,
  o: TextOptions = {}): { svg: string; bottom: number; lines: number } {
  const lines = wrap(s, maxWidth, size, o);
  const mid = o.anchor === 'middle' ? x + 0 : x;
  return {
    svg: lines.map((l, i) => text(l, mid, y + i * lineHeight, size, o)).join(''),
    bottom: y + lines.length * lineHeight,
    lines: lines.length,
  };
}
