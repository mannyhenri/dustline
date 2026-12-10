// Small helpers for writing SVG by hand. Everything returns strings.

export const CANVAS_W = 2000;
export const CANVAS_H = 1131;

/** Rounds to one decimal so output stays short and stable. */
export function n(v: number): string {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export type Attrs = Record<string, string | number | undefined>;

export function attrs(a: Attrs = {}): string {
  let out = '';
  for (const [k, v] of Object.entries(a)) {
    if (v === undefined) continue;
    out += ` ${k}="${typeof v === 'number' ? n(v) : esc(v)}"`;
  }
  return out;
}

export function el(name: string, a: Attrs = {}, children?: string): string {
  return children === undefined ? `<${name}${attrs(a)}/>` : `<${name}${attrs(a)}>${children}</${name}>`;
}

export const g = (a: Attrs, ...children: string[]) => el('g', a, children.join(''));
export const rect = (x: number, y: number, w: number, h: number, a: Attrs = {}) =>
  el('rect', { x, y, width: w, height: h, ...a });
export const circle = (cx: number, cy: number, r: number, a: Attrs = {}) => el('circle', { cx, cy, r, ...a });
export const ellipse = (cx: number, cy: number, rx: number, ry: number, a: Attrs = {}) =>
  el('ellipse', { cx, cy, rx, ry, ...a });
export const line = (x1: number, y1: number, x2: number, y2: number, a: Attrs = {}) =>
  el('line', { x1, y1, x2, y2, ...a });
export const path = (d: string, a: Attrs = {}) => el('path', { d, ...a });

/** Flat list of x,y pairs to a point string. */
export function pts(p: number[]): string {
  let out = '';
  for (let i = 0; i < p.length; i += 2) out += `${i ? ' ' : ''}${n(p[i]!)},${n(p[i + 1]!)}`;
  return out;
}
export const poly = (p: number[], a: Attrs = {}) => el('polygon', { points: pts(p), ...a });
export const polyline = (p: number[], a: Attrs = {}) => el('polyline', { points: pts(p), fill: 'none', ...a });

/** Path data for a polygon through the given x,y pairs. */
export function dPoly(p: number[], close = true): string {
  let d = '';
  for (let i = 0; i < p.length; i += 2) d += `${i ? 'L' : 'M'}${n(p[i]!)} ${n(p[i + 1]!)}`;
  return close ? d + 'Z' : d;
}

/** Path data for a smooth closed or open curve through the given x,y pairs (Catmull-Rom). */
export function dSmooth(p: number[], close = false): string {
  const m = p.length / 2;
  const at = (i: number): [number, number] => {
    const k = close ? ((i % m) + m) % m : Math.max(0, Math.min(m - 1, i));
    return [p[k * 2]!, p[k * 2 + 1]!];
  };
  let d = `M${n(p[0]!)} ${n(p[1]!)}`;
  const last = close ? m : m - 1;
  for (let i = 0; i < last; i++) {
    const [x0, y0] = at(i - 1), [x1, y1] = at(i), [x2, y2] = at(i + 1), [x3, y3] = at(i + 2);
    d += `C${n(x1 + (x2 - x0) / 6)} ${n(y1 + (y2 - y0) / 6)} ${n(x2 - (x3 - x1) / 6)} ${n(y2 - (y3 - y1) / 6)} ${n(x2)} ${n(y2)}`;
  }
  return close ? d + 'Z' : d;
}

/** The whole screen: one SVG document on the interface canvas. */
export function svgDoc(children: string[], a: Attrs = {}): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" width="${CANVAS_W}" height="${CANVAS_H}"${attrs(a)}>${children.join('')}</svg>`;
}

/** Deterministic number stream in [0,1) for jitter in drawings. Never Math.random. */
export function rng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A clip path definition plus the attribute value that uses it. */
export function clip(id: string, shape: string): { def: string; ref: string } {
  return { def: `<clipPath id="${id}">${shape}</clipPath>`, ref: `url(#${id})` };
}
