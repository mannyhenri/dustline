// Smooth noise built from location values, so it is the same wherever and whenever it is asked for.
import { hashAt } from './random.ts';

/** Smooth noise in [-1, 1]; one feature per unit of x and y. */
export function noise(seed: number, x: number, y: number, channel = 0): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hashAt(seed, ix, iy, channel), b = hashAt(seed, ix + 1, iy, channel);
  const c = hashAt(seed, ix, iy + 1, channel), d = hashAt(seed, ix + 1, iy + 1, channel);
  const top = a + (b - a) * u, bottom = c + (d - c) * u;
  return (top + (bottom - top) * v) / 2147483648 - 1;
}

/** Several layers of noise, each twice as fine and half as strong. Roughly in [-1, 1]. */
export function fbm(seed: number, x: number, y: number, channel: number, octaves: number): number {
  let sum = 0, amp = 0.5, total = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise(seed, x, y, channel + o * 101);
    total += amp;
    x *= 2, y *= 2, amp *= 0.5;
  }
  return sum / total;
}

/** Noise folded into sharp ridges, in [0, 1], 1 on the ridge lines. */
export function ridged(seed: number, x: number, y: number, channel: number, octaves: number): number {
  let sum = 0, amp = 0.5, total = 0;
  for (let o = 0; o < octaves; o++) {
    const r = 1 - Math.abs(noise(seed, x, y, channel + o * 101));
    sum += amp * r * r;
    total += amp;
    x *= 2, y *= 2, amp *= 0.5;
  }
  return sum / total;
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** 0 below a, 1 above b, a smooth rise between. */
export function smoothstep(a: number, b: number, v: number): number {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}
/** A smooth hill: 1 at 0, falling to 0 at -1 and 1. */
export function bump(v: number): number {
  const q = 1 - v * v;
  return q <= 0 ? 0 : q * q;
}
