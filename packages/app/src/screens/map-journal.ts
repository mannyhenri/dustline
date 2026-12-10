// The map and journal: the territory map beside the open journal. Design: Screen-design-for-Dustline-in-a-printe7.png
import {
  FACES, circle, compass, dPoly, ellipse, g, line, logoPlaque, n, paper, path, plaque, poly, polyline, rect, rng, star, svgDoc, text,
  textWidth,
} from '@dustline/render';
import type { Face, FaceName } from '@dustline/render';

const K = '#3a2620';
const BG = '#de603e';
const BG_DARK = '#b2482e';
const MARGIN = '#f9d29a';
const PARCH = '#fbdeb6';
const PLAIN = '#fcaf47';
const PLAIN_LIGHT = '#fec65c';
const PLAIN_SHADE = '#f7a44c';
const MESA_LIT = '#f58a50';
const FACE = '#f6844a';
const SHADOW = '#8f5050';
const SIDE = '#c8643f';
const TALUS = '#f68a4b';
const TALUS2 = '#ef7f4e';
const TOP = '#fdba50';
const MESA_SKIRT = '#f79c55';
const MESA_SIDE = '#c9603f';
const MESA_SHADOW = '#9a4f42';
const FAR_SKY = '#aca3c4';
const FAR_HILL = '#927b97';
const FAR_MESA = '#d9736a';
const FAR_MESA_SHADE = '#b55f6c';
const MTN = '#b9a6a4';
const MTN_SHADE = '#9389aa';
const SNOW = '#fdebd0';
const SNOW_SHADE = '#c5c0d8';
const MEADOW = '#d3ad57';
const MEADOW_DARK = '#b59a50';
const PINE = '#6c6b3a';
const PINE_DARK = '#3c3d27';
const TRUNK = '#6a4530';
const WATER = '#8aa9bd';
const WATER_LIGHT = '#e4ece6';
const LAKE = '#7f9db0';
const LEATHER = '#5c2c1c';
const LEATHER_DARK = '#341610';
const PAGE = '#f9dbb5';
const PAGE_EDGE = '#e6c08d';
const RULED = '#b99a78';
const WOOD = '#8a5a3c';
const WOOD_LIGHT = '#d9a066';
const ROOF = '#a8623c';
const ROOF_GREY = '#8d8a8c';
const ROOF_BLUE = '#5f6f80';
const WALL = '#f3d3a2';
const PIN = '#ea4f28';
const PIN_LIGHT = '#f88a5c';
const ARROW = '#3ad2c6';

// ---------------------------------------------------------------------------------------------
// Geometry helpers.

/** Points about `step` apart along a smooth curve through the given x,y pairs. */
function curve(p: number[], step = 5): number[] {
  const m = p.length / 2;
  const at = (i: number): [number, number] => {
    const k = Math.max(0, Math.min(m - 1, i));
    return [p[k * 2]!, p[k * 2 + 1]!];
  };
  const out = [p[0]!, p[1]!];
  for (let i = 0; i < m - 1; i++) {
    const [x0, y0] = at(i - 1), [x1, y1] = at(i), [x2, y2] = at(i + 1), [x3, y3] = at(i + 2);
    const steps = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      out.push(
        0.5 * (2 * x1 + (x2 - x0) * t + (2 * x0 - 5 * x1 + 4 * x2 - x3) * t2 + (3 * x1 - x0 - 3 * x2 + x3) * t3),
        0.5 * (2 * y1 + (y2 - y0) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (3 * y1 - y0 - 3 * y2 + y3) * t3),
      );
    }
  }
  return out;
}

/** The same line moved sideways by `d(t)`, t running 0..1 along it. */
function aside(p: number[], d: (t: number) => number): number[] {
  const m = p.length / 2;
  const out: number[] = [];
  for (let i = 0; i < m; i++) {
    const a = Math.max(0, i - 1), b = Math.min(m - 1, i + 1);
    const dx = p[b * 2]! - p[a * 2]!, dy = p[b * 2 + 1]! - p[a * 2 + 1]!;
    const len = Math.hypot(dx, dy) || 1;
    const o = d(i / (m - 1));
    out.push(p[i * 2]! - (dy / len) * o, p[i * 2 + 1]! + (dx / len) * o);
  }
  return out;
}

function reversed(p: number[]): number[] {
  const out: number[] = [];
  for (let i = p.length - 2; i >= 0; i -= 2) out.push(p[i]!, p[i + 1]!);
  return out;
}

/** A band of changing width around a centre line, as one polygon. */
function ribbon(p: number[], w: (t: number) => number): number[] {
  return [...aside(p, (t) => w(t) / 2), ...reversed(aside(p, (t) => -w(t) / 2))];
}

/** A line redrawn by an unsteady hand: split into short steps, each pushed a little off the line. */
function rough(p: number[], amp: number, seed: number, step = 14, close = false): number[] {
  const r = rng(seed);
  const m = p.length / 2;
  const out: number[] = [];
  const last = close ? m : m - 1;
  for (let i = 0; i < last; i++) {
    const x0 = p[i * 2]!, y0 = p[i * 2 + 1]!, x1 = p[((i + 1) % m) * 2]!, y1 = p[((i + 1) % m) * 2 + 1]!;
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const steps = Math.max(1, Math.round(len / step));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const o = s === 0 ? 0 : (r() - 0.5) * 2 * amp;
      out.push(x0 + (x1 - x0) * t - ((y1 - y0) / len) * o, y0 + (y1 - y0) * t + ((x1 - x0) / len) * o);
    }
  }
  if (!close) out.push(p[m * 2 - 2]!, p[m * 2 - 1]!);
  return out;
}

/** One run stretched or squeezed so that it spans exactly x0..x1. */
function fitText(s: string, x0: number, x1: number, y: number, size: number, face: FaceName | Face, fill = K): string {
  const base: Face = typeof face === 'object' ? face : FACES[face];
  const natural = textWidth(s, size, { face: base });
  return text(s, x0, y, size, { face: { ...base, wide: base.wide * ((x1 - x0) / natural) }, fill });
}

const ink = (w: number, extra: Record<string, string | number> = {}) =>
  ({ fill: 'none', stroke: K, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra });

// ---------------------------------------------------------------------------------------------
// The lie of the land.

const FRAME = { x0: 32, y0: 122, x1: 1376, y1: 1086 };

/** The edge of the surveyed country, from the top of the sheet round to the bottom. */
const COAST_RAW = [
  1350, 119, 1331, 140, 1315, 152, 1300, 163, 1298, 182, 1311, 192, 1329, 196, 1323, 209, 1300, 213, 1277, 221, 1258, 232,
  1238, 228, 1235, 217, 1196, 215, 1167, 244, 1152, 255, 1156, 271, 1165, 279, 1160, 298, 1146, 309, 1135, 328, 1142, 348,
  1154, 355, 1160, 375, 1200, 373, 1213, 379, 1196, 394, 1188, 413, 1173, 425, 1156, 430, 1131, 451, 1111, 459, 1104, 478,
  1119, 498, 1136, 502, 1138, 517, 1158, 527, 1181, 525, 1215, 517, 1235, 519, 1238, 532, 1258, 540, 1277, 552, 1300, 563,
  1323, 569, 1354, 555, 1390, 536, 1390, 574, 1361, 580, 1346, 590, 1300, 601, 1288, 620, 1277, 623, 1250, 665, 1192, 715,
  1165, 723, 1135, 719, 1108, 708, 1096, 704, 1050, 719, 1038, 750, 1042, 762, 1000, 785, 973, 792, 965, 781, 923, 785,
  881, 815, 862, 846, 873, 869, 900, 873, 908, 892, 931, 898, 962, 894, 969, 912, 996, 915, 1004, 938, 977, 969, 915, 973,
  892, 988, 904, 1004, 854, 1027, 850, 1046, 831, 1062, 796, 1065, 777, 1046, 738, 1042, 715, 1054, 669, 1054, 627, 1081,
  620, 1100,
];
/** A line redrawn as a run of small bays, each bulging to the right of the direction of travel. */
function scallop(p: number[], step: number, bulge: number, seed: number): string {
  const r = rng(seed);
  let d = `M${n(p[0]!)} ${n(p[1]!)}`;
  for (let i = 0; i < p.length / 2 - 1; i++) {
    const x0 = p[i * 2]!, y0 = p[i * 2 + 1]!, x1 = p[i * 2 + 2]!, y1 = p[i * 2 + 3]!;
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const steps = Math.max(1, Math.round(len / step));
    const nx = (y1 - y0) / len, ny = -(x1 - x0) / len;
    for (let k = 1; k <= steps; k++) {
      const ta = (k - 0.5) / steps, tb = k / steps;
      const b = bulge * (0.5 + r());
      d += `Q${n(x0 + (x1 - x0) * ta + nx * b)} ${n(y0 + (y1 - y0) * ta + ny * b)} ${n(x0 + (x1 - x0) * tb)} ${n(y0 + (y1 - y0) * tb)}`;
    }
  }
  return d;
}
const COAST_D = scallop(COAST_RAW, 13, 5, 71);
const LAND_D = `M20 110L${COAST_D.slice(1)}L20 1100Z`;

const RIVER = curve([
  540, 398, 556, 418, 564, 438, 540, 460, 514, 490, 526, 514, 552, 534, 552, 562, 575, 588, 620, 597, 660, 603, 700, 622,
  735, 645, 750, 665, 742, 692, 718, 715, 698, 738, 690, 765, 700, 795, 708, 818, 690, 840, 662, 858, 654, 875, 668, 896,
  690, 915,
], 4);
const riverWidth = (t: number) => 6 + 34 * t ** 1.3;

const LAKE_SHAPE = [
  463, 981, 482, 974, 500, 969, 504, 958, 537, 946, 529, 936, 553, 929, 595, 926, 644, 930, 677, 925, 686, 905, 720, 896, 752, 896,
  764, 905, 814, 913, 855, 919, 874, 925, 866, 937, 896, 946, 917, 956, 888, 973, 834, 987, 790, 994, 752, 1000, 735, 1012,
  694, 1025, 669, 1039, 628, 1043, 611, 1037, 558, 1016, 504, 1000, 475, 992,
];

const RAIL = curve([
  20, 884, 100, 878, 170, 856, 230, 836, 290, 828, 380, 827, 480, 826, 540, 802, 590, 778, 640, 768, 700, 768, 760, 768,
  830, 760, 880, 722, 930, 688, 990, 673, 1060, 672, 1128, 658, 1200, 664, 1258, 642, 1310, 602, 1390, 538,
], 4);

/** The far country along the top-left: lilac sky, purple ridges and two red buttes. */
function farCountry(): string {
  let out = rect(20, 110, 760, 110, { fill: FAR_SKY });
  out += poly([560, 110, 760, 110, 760, 200, 600, 200, 610, 160], { fill: '#c9bcc9' });
  // The plain under the far ridge line.
  out += poly([32, 136, 100, 133, 150, 132, 190, 138, 230, 148, 262, 156, 275, 160, 285, 175, 290, 186, 330, 184, 350, 181, 380, 177, 400, 173, 420, 186, 352, 196, 352, 214, 32, 214], { fill: PLAIN });
  // The far red tableland in the corner, turning purple where it falls away.
  out += poly([32, 122, 165, 122, 180, 127, 190, 138, 150, 132, 100, 133, 55, 136, 32, 140], { fill: '#e07e66' });
  out += poly([118, 122, 165, 122, 180, 127, 190, 138, 164, 133, 142, 129], { fill: '#b9728a' });
  out += path('M70 124l30 3l-26 2ZM128 126l22 3', { fill: '#c96a5e', stroke: 'none' });
  out += polyline(rough([40, 138, 55, 136, 100, 133, 150, 132, 190, 138], 0.7, 62, 14), ink(1.6));
  // The long purple ridge running down to the valley.
  const ridge = [165, 122, 200, 128, 240, 140, 270, 152, 300, 162, 330, 170, 345, 176];
  out += poly([...ridge, 400, 173, 380, 177, 350, 181, 330, 184, 290, 186, 285, 175, 275, 160, 262, 156, 230, 148, 190, 138, 180, 127], { fill: FAR_HILL });
  out += poly([345, 176, 372, 166, 398, 154, 412, 150, 400, 173, 380, 177, 350, 181], { fill: '#a07f9e' });
  out += path('M282 148q16 6 26 16q-18 -6 -26 -16ZM226 140l22 8l-16 -2ZM362 172q18 -8 34 -12q-14 10 -34 12Z', { fill: '#e09a86' });
  out += polyline(rough(ridge, 0.7, 61, 14), ink(1.6));
  out += polyline(rough([190, 138, 230, 148, 262, 156, 275, 160, 285, 175], 0.7, 65, 14), ink(1.4));
  out += polyline([290, 186, 330, 184, 350, 181, 380, 177], ink(1.1, { opacity: 0.8 }));
  // The low purple mesa on the plain below it.
  const low = [205, 175, 232, 161, 262, 157, 272, 160, 282, 172, 292, 185];
  out += poly([...low, 250, 185, 215, 181], { fill: '#9a7396' });
  out += poly([232, 161, 262, 157, 272, 160, 250, 164, 240, 172, 228, 170], { fill: '#d98f78' });
  out += path('M246 166l-3 12M258 164l1 14M268 164l4 14', ink(1, { opacity: 0.6 }));
  out += polyline(low, ink(1.5)) + polyline([205, 175, 215, 181, 250, 185, 292, 185], ink(1.2, { opacity: 0.8 }));
  // The hill that climbs to the buttes, and the buttes.
  out += poly([332, 178, 360, 166, 392, 152, 412, 148, 424, 156, 440, 168, 420, 186, 350, 184], { fill: '#a78aa2' });
  out += poly([340, 180, 372, 168, 400, 156, 412, 160, 380, 176, 356, 184], { fill: '#d98b84' });
  out += polyline([332, 178, 360, 166, 392, 152, 412, 148, 426, 158], ink(1.3));
  const butte = [352, 196, 396, 182, 424, 168, 440, 152, 452, 136, 460, 132, 500, 133, 508, 138, 518, 150, 530, 152, 536, 140, 540, 130, 546, 128, 560, 128, 564, 138, 572, 150, 584, 156, 610, 164, 640, 176, 668, 186, 700, 196, 700, 214, 352, 214];
  out += poly(butte, { fill: FAR_MESA });
  out += poly([352, 196, 396, 182, 424, 170, 470, 166, 520, 168, 560, 166, 600, 172, 640, 180, 668, 188, 700, 196, 700, 214, 352, 214], { fill: '#f69a78' });
  out += poly([560, 128, 564, 138, 572, 150, 584, 156, 610, 164, 640, 176, 668, 186, 620, 182, 590, 172, 566, 164, 552, 150], { fill: FAR_MESA_SHADE });
  out += poly([500, 133, 508, 138, 518, 150, 530, 152, 524, 162, 510, 160, 502, 148], { fill: FAR_MESA_SHADE });
  out += polyline(rough(butte.slice(2, 42), 0.7, 64, 12), ink(1.6));
  out += path('M464 136L461 158M478 135L478 162M492 135L494 160M548 131L549 154M556 131L558 150M456 146L440 176M470 168L450 186M500 170L486 190M540 168L530 188M586 166L600 184', ink(1, { opacity: 0.55 }));
  out += path('M436 166h30M474 164h26M512 166h20M560 164h22', ink(1, { opacity: 0.5, 'stroke-dasharray': '6 4' }));
  // Where the pink wash runs out over the plain.
  out += poly(rough([20, 214, 20, 200, 204, 200, 250, 182, 330, 182, 350, 188, 352, 196, 384, 200, 430, 196, 470, 204, 520, 198, 560, 206, 620, 200, 700, 210, 700, 240, 20, 240], 2, 77, 16, true), { fill: PLAIN });
  return out;
}

/**
 * A mountain. `l` runs from the peak down its left ridge and `r` down its right, both ending on the
 * ground; the left face is lit, with snow on the upper `snow` part of it, and the right face is in shade.
 */
interface Peak { l: number[]; r: number[]; snow: number; body: string; shade: string; cap?: string; seed: number; spur?: number }

function peak(k: Peak): string {
  const r = rng(k.seed * 131 + 7);
  const px = k.l[0]!, py = k.l[1]!;
  const l = rough(k.l, 2, k.seed + 20, 9), rr = rough(k.r, 2, k.seed + 40, 9);
  const lx = l[l.length - 2]!, ly = l[l.length - 1]!, rx = rr[rr.length - 2]!, ry = rr[rr.length - 1]!;
  const by = Math.max(ly, ry);
  // The spine: a broken line from the peak down to the ground between the two faces.
  const sx = px + (rx - px) * (k.spur ?? 0.1);
  const spine = [px, py, px - 4 + (sx - px) * 0.3, py + (by - py) * 0.36, px + 5 + (sx - px) * 0.55, py + (by - py) * 0.62, sx, by];
  let out = poly([...reversed(l), ...rr.slice(2)], { fill: k.body });
  out += poly([...rr, ...reversed(spine)], { fill: k.shade });
  if (k.snow > 0) {
    // Snow lies down the lit face and ends in ragged tongues.
    const along = (p: number[], t: number): [number, number] => {
      let total = 0;
      for (let i = 2; i < p.length; i += 2) total += Math.hypot(p[i]! - p[i - 2]!, p[i + 1]! - p[i - 1]!);
      let want = total * t;
      for (let i = 2; i < p.length; i += 2) {
        const seg = Math.hypot(p[i]! - p[i - 2]!, p[i + 1]! - p[i - 1]!);
        if (want <= seg) return [p[i - 2]! + ((p[i]! - p[i - 2]!) * want) / seg, p[i - 1]! + ((p[i + 1]! - p[i - 1]!) * want) / seg];
        want -= seg;
      }
      return [p[p.length - 2]!, p[p.length - 1]!];
    };
    const a = along(k.l, k.snow), b = along(spine, k.snow * 0.8);
    const cap: number[] = [];
    for (let i = 0; i < l.length; i += 2) { if (l[i + 1]! > a[1]) break; cap.push(l[i]!, l[i + 1]!); }
    cap.push(a[0], a[1]);
    const teeth = 6;
    for (let i = 1; i < teeth; i++) {
      const t = i / teeth;
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      const d = (by - py) * 0.1 * (0.5 + r());
      cap.push(x - (i % 2 ? 0 : d * 0.9), y + (i % 2 ? -d * 0.6 : d));
    }
    cap.push(b[0], b[1]);
    out += poly(cap, { fill: k.cap ?? SNOW });
    // A sliver of shaded snow just over the spine.
    const c = along(k.r, k.snow * 0.3);
    out += poly([px, py, c[0], c[1], c[0] - (c[0] - px) * 0.45, c[1] + 4, b[0], b[1], spine[2]!, spine[3]!], { fill: SNOW_SHADE });
  }
  // Low down, the lit face falls into the same shade as the rest of the range.
  if (k.snow > 0) out += poly([spine[2]!, spine[3]!, spine[4]!, spine[5]!, sx, by, (lx + sx) / 2, by, px - (px - lx) * 0.35, py + (by - py) * 0.62], { fill: k.shade, opacity: 0.55 });
  // Lesser ridges run off the spine down the lit face, each throwing a sliver of shade.
  const body = [...reversed(l), ...rr.slice(2)];
  let ridges = '';
  for (const t of k.snow > 0 ? [0.4, 0.66] : [0.5]) {
    const x0 = px + (spine[4]! - px) * t / 0.62, y0 = py + (by - py) * t;
    let x1 = x0, y1 = y0;
    const drop = 0.5 + r() * 0.25;
    while (y1 < by - 3 && inside(body, x1 - 6, y1 + 6 * drop)) { x1 -= 6; y1 += 6 * drop; }
    const run = x0 - x1;
    if (run < 24) continue;
    out += poly([x0, y0, x1, y1, x1 + run * 0.5, y1 + 2, x0 + 3, y0 + run * 0.34], { fill: k.shade, opacity: 0.75 });
    ridges += `M${n(x0)} ${n(y0)}L${n(x0 - run * 0.5)} ${n(y0 + run * 0.5 * drop + 2)}L${n(x1)} ${n(y1)}`;
  }
  out += path(ridges, ink(1.4, { opacity: 0.85 }));
  // Slanting pen strokes down the shaded face, and a few on the lower lit face.
  let d = '';
  const span = Math.hypot(rx - px, ry - py);
  for (let i = 1; i < span / 7; i++) {
    const t = (i * 7) / span + (r() - 0.5) * 0.02;
    if (t > 0.97) break;
    let j = 2, want = t * span;
    while (j < rr.length - 2 && Math.hypot(rr[j]! - rr[j - 2]!, rr[j + 1]! - rr[j - 1]!) < want) { want -= Math.hypot(rr[j]! - rr[j - 2]!, rr[j + 1]! - rr[j - 1]!); j += 2; }
    const seg = Math.hypot(rr[j]! - rr[j - 2]!, rr[j + 1]! - rr[j - 1]!) || 1;
    const x = rr[j - 2]! + ((rr[j]! - rr[j - 2]!) * want) / seg, y = rr[j - 1]! + ((rr[j + 1]! - rr[j - 1]!) * want) / seg;
    const len = Math.min(by - y, 12 + r() * 26);
    if (len < 5) continue;
    d += `M${n(x - 3)} ${n(y + 4)}L${n(x - 3 - len * 0.62)} ${n(y + 4 + len)}`;
    if (r() < 0.4 && by - y > len + 16) d += `M${n(x - 6 - len * 0.62)} ${n(y + 9 + len)}l${n(-6)} ${n(10)}`;
  }
  const lspan = Math.hypot(lx - px, ly - py);
  for (let i = 0; i < lspan / 13; i++) {
    const t = 0.45 + r() * 0.5;
    const x = px + (lx - px) * t + 8 + r() * (sx - px + (px - lx) * t * 0.5), y = py + (by - py) * (t + r() * (1 - t) * 0.8);
    if (y > by - 6) continue;
    d += `M${n(x)} ${n(y)}l${n(-9 - r() * 8)} ${n(5 + r() * 5)}`;
  }
  out += path(d, ink(1.1, { opacity: 0.6 }));
  out += polyline(spine.slice(0, 6), ink(1.2, { opacity: 0.7 }));
  out += polyline([...reversed(l), ...rr.slice(2)], ink(2));
  return out;
}

const SNOWY = { body: '#c3afb6', shade: '#9286ac' };
const FAR_PEAK = { body: '#c9c0d2', shade: '#8f9cc4' };
const HILL = { body: '#d3b08e', shade: '#a593a6' };

const PEAKS: Peak[] = [
  // The pale far range.
  { l: [648, 134, 630, 142, 606, 152, 590, 158], r: [648, 134, 668, 142, 690, 150, 720, 168], snow: 0.9, ...FAR_PEAK, seed: 1 },
  { l: [735, 129, 718, 138, 700, 147], r: [735, 129, 752, 138, 770, 146, 800, 160], snow: 0.9, ...FAR_PEAK, seed: 2 },
  { l: [1160, 152, 1140, 160, 1118, 168], r: [1160, 152, 1176, 160, 1200, 168, 1240, 176, 1290, 182, 1320, 196], snow: 0.8, ...FAR_PEAK, seed: 3 },
  { l: [735, 162, 718, 172, 700, 180, 690, 186], r: [735, 162, 752, 172, 768, 180, 790, 190], snow: 0.8, ...SNOWY, seed: 4 },
  // The main range, back to front.
  { l: [1122, 138, 1108, 146, 1090, 154, 1060, 170], r: [1122, 138, 1136, 146, 1150, 156, 1176, 172, 1200, 186, 1240, 202, 1290, 212], snow: 0.75, ...SNOWY, seed: 5, spur: 0.05 },
  { l: [965, 145, 948, 154, 930, 162, 905, 174, 880, 186], r: [965, 145, 978, 154, 990, 160, 1010, 172, 1040, 196], snow: 0.8, ...SNOWY, seed: 6 },
  { l: [843, 138, 826, 148, 808, 160, 780, 178, 750, 194, 720, 206, 690, 216, 660, 250], r: [843, 138, 858, 148, 876, 158, 895, 168, 912, 176, 940, 200, 960, 240], snow: 0.66, ...SNOWY, seed: 7 },
  { l: [1053, 124, 1036, 132, 1016, 144, 990, 158, 960, 174, 930, 188, 900, 200, 860, 216, 820, 240, 790, 262], r: [1053, 124, 1066, 132, 1080, 142, 1094, 150, 1110, 164, 1140, 190, 1170, 214, 1200, 240, 1230, 262], snow: 0.72, ...SNOWY, seed: 8, spur: 0.06 },
  // The bare foothills in front.
  { l: [656, 178, 636, 190, 610, 204, 588, 218, 570, 232], r: [656, 178, 676, 188, 700, 196, 730, 212, 760, 232, 790, 262], snow: 0, body: '#b9a5a8', shade: '#9a8ea8', seed: 9 },
  { l: [935, 196, 918, 206, 900, 218, 876, 234, 850, 250, 820, 268, 800, 280], r: [935, 196, 950, 206, 966, 218, 985, 232, 1004, 246, 1030, 270], snow: 0, ...HILL, seed: 10 },
  { l: [1165, 206, 1148, 216, 1130, 230, 1110, 246, 1090, 262, 1070, 276], r: [1165, 206, 1180, 212, 1196, 218, 1215, 228, 1236, 238, 1262, 262], snow: 0, ...HILL, seed: 11 },
  { l: [1255, 192, 1242, 200, 1228, 208, 1210, 220], r: [1255, 192, 1272, 198, 1292, 202, 1316, 204, 1340, 210], snow: 0, ...HILL, seed: 12 },
];

function mountains(): string {
  let out = rect(700, 110, 690, 190, { fill: '#fbdcae' });
  out += poly(rough([596, 110, 640, 124, 622, 140, 668, 150, 700, 172, 760, 190, 760, 110], 3, 81, 10, true), { fill: '#fbdcae' });
  // The blue haze behind the range, and loose cloud marks in the sky.
  out += poly(rough([745, 148, 790, 142, 830, 146, 862, 150, 880, 164, 840, 170, 790, 166, 752, 162], 2, 82, 12, true), { fill: '#8f9cc4' });
  out += poly(rough([1180, 176, 1230, 168, 1290, 170, 1325, 190, 1290, 196, 1230, 190], 2, 84, 12, true), { fill: '#8f9cc4' });
  out += path('M772 126l8 -4l5 5l9 -3M870 128l8 -4l5 5l9 -3M960 124l10 2l6 -5M1240 130l9 -6l6 4l8 -5M1232 140l10 -4l8 4', ink(2, { stroke: '#7f93b8' }));
  // The lilac lower slopes the peaks stand on.
  out += poly(rough([590, 236, 640, 214, 700, 200, 800, 186, 1000, 180, 1200, 190, 1290, 208, 1340, 212, 1300, 240, 1262, 262, 1160, 274, 1030, 270, 900, 280, 790, 280, 700, 262], 2, 85, 14, true), { fill: '#a99ab6' });
  out += PEAKS.map(peak).join('');
  // The plain laps up against the feet of the range.
  out += poly(rough([560, 250, 700, 262, 790, 280, 850, 288, 900, 276, 950, 268, 1030, 266, 1100, 268, 1160, 274, 1262, 262, 1350, 240, 1350, 320, 560, 320], 3, 83, 14, true), { fill: PLAIN_LIGHT });
  return out;
}

/** Height of a left-to-right line at x (the ends carry on level). */
function yAt(p: number[], x: number): number {
  const m = p.length / 2;
  if (x <= p[0]!) return p[1]!;
  for (let i = 1; i < m; i++) {
    const x0 = p[i * 2 - 2]!, x1 = p[i * 2]!;
    if (x <= x1) return x1 === x0 ? p[i * 2 + 1]! : p[i * 2 - 1]! + ((p[i * 2 + 1]! - p[i * 2 - 1]!) * (x - x0)) / (x1 - x0);
  }
  return p[m * 2 - 1]!;
}

/** The part of a left-to-right line between two x positions. */
function between(p: number[], xa: number, xb: number): number[] {
  const out = [xa, yAt(p, xa)];
  for (let i = 0; i < p.length; i += 2) if (p[i]! > xa && p[i]! < xb) out.push(p[i]!, p[i + 1]!);
  out.push(xb, yAt(p, xb));
  return out;
}

function inside(p: number[], x: number, y: number): boolean {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i]!, yi = p[i + 1]!, xj = p[j]!, yj = p[j + 1]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/**
 * One cliff of the canyon country. `rim` is its top edge and `foot` its bottom edge, both left to right.
 * `dark` lists the stretches in shadow as [rim x0, rim x1, foot x0, foot x1]; `gul` the gullies cut into
 * the lit face as [x, width, depth]; `lit` the sunlit ribs left standing in a shadow, the same way.
 * `cap` is the flat top where it shows as a shape of its own.
 */
interface Bluff { rim: number[]; foot: number[]; dark?: number[][]; gul?: number[][]; lit?: number[][]; cap?: number[]; capFill?: string; seed: number; thin?: boolean }

/** The flank of a cliff from rim to foot: steep at the top, flaring out at the bottom. */
function flare(x0: number, y0: number, x1: number, y1: number): number[] {
  const out: number[] = [];
  const cx = x0 + (x1 - x0) * 0.2, cy = y0 + (y1 - y0) * 0.72;
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, u = 1 - t;
    out.push(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1);
  }
  return out;
}

function bluff(b: Bluff): string {
  const r = rng(b.seed * 977 + 13);
  const rim = rough(b.rim, 0.9, b.seed + 300, 11), foot = rough(b.foot, 1.2, b.seed + 600, 12);
  const m = rim.length, f = foot.length;
  const left = flare(rim[0]!, rim[1]!, foot[0]!, foot[1]!), right = flare(rim[m - 2]!, rim[m - 1]!, foot[f - 2]!, foot[f - 1]!);
  let out = poly([...rim, ...right, ...reversed(foot), ...reversed(left)], { fill: FACE });
  let streaks = '', seams = '';
  for (const [a0, a1, f0, f1] of b.dark ?? []) {
    const l = flare(a0!, yAt(rim, a0!), f0!, yAt(foot, f0!)), rr = flare(a1!, yAt(rim, a1!), f1!, yAt(foot, f1!));
    out += poly([...between(rim, a0!, a1!), ...rr, ...reversed(between(foot, f0!, f1!)), ...reversed(l)], { fill: SHADOW });
    // Where a shadow fans out down the flank, paler ribs and pen seams fan out with it.
    const spread = f1! - f0!;
    const ribs = Math.floor(spread / 16);
    for (let i = 1; i <= ribs; i++) {
      const t = (i - 0.5 + (r() - 0.5) * 0.3) / (ribs + 0.5);
      const xa = a0! + (a1! - a0!) * t, xf = f0! + spread * t;
      const c = flare(xa, yAt(rim, xa), xf, yAt(foot, xf));
      const from = 2 + Math.floor(r() * 3) * 2;
      streaks += `M${n(c[from]!)} ${n(c[from + 1]!)}` + c.slice(from + 2, 16).map((v, k) => (k % 2 ? ` ${n(v)}` : `L${n(v)}`)).join('');
      const xb = xa + (a1! - a0!) / (ribs + 1) * 0.5, xg = xf + spread / (ribs + 1) * 0.5;
      const e = flare(xb, yAt(rim, xb), xg, yAt(foot, xg));
      seams += `M${n(e[0]!)} ${n(e[1]!)}` + e.slice(2, 14).map((v, k) => (k % 2 ? ` ${n(v)}` : `L${n(v)}`)).join('');
    }
  }
  out += path(streaks, { fill: 'none', stroke: '#a8645c', 'stroke-width': b.thin ? 1.6 : 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  out += path(seams, ink(1, { opacity: 0.55 }));
  const wedge = (list: number[][] | undefined, fill: string) => {
    let d = '';
    for (const [x, w, len] of list ?? []) {
      d += `M${n(x!)} ${n(yAt(rim, x!) + 0.5)}L${n(x! + w!)} ${n(yAt(rim, x! + w!) + 0.5)}L${n(x! + w! * 0.75)} ${n(yAt(rim, x!) + len! * 0.6)}L${n(x! + w! * 0.4)} ${n(yAt(rim, x!) + len!)}Z`;
    }
    return d ? path(d, { fill }) : '';
  };
  out += wedge(b.gul, SHADOW) + wedge(b.lit, FACE);
  // Pen work: cracks running down from the rim, and a broken ledge line half way down.
  const x0 = b.rim[0]!, x1 = b.rim[b.rim.length - 2]!;
  let cracks = '';
  for (let x = x0 + 3 + r() * 4; x < x1 - 2; x += 7 + r() * 10) {
    const top = yAt(rim, x), bot = yAt(foot, x + 2);
    const h = bot - top;
    if (h < 8) continue;
    const a = r() < 0.4 ? 0 : r() * 0.15, len = 0.35 + r() * 0.55;
    cracks += `M${n(x)} ${n(top + h * a)}L${n(x + (r() - 0.3) * 3)} ${n(top + h * Math.min(0.96, a + len))}`;
  }
  out += path(cracks, ink(b.thin ? 1 : 1.3, { opacity: b.thin ? 0.6 : 0.8 }));
  if (!b.thin) {
    const mid: number[] = [];
    for (let x = x0 + 3; x < x1; x += 8) mid.push(x, yAt(rim, x) + (yAt(foot, x + 3) - yAt(rim, x)) * 0.52);
    if (mid.length >= 4) out += polyline(mid, ink(1, { opacity: 0.6, 'stroke-dasharray': '7 5' }));
  }
  out += polyline(foot, ink(b.thin ? 1 : 1.3, { opacity: 0.7 }));
  out += polyline(left, ink(1.7)) + polyline(right, ink(1.7));
  if (b.cap) out += poly(rough(b.cap, 0.8, b.seed + 900, 12, true), { fill: b.capFill ?? TOP, stroke: K, 'stroke-width': b.thin ? 1.4 : 2, 'stroke-linejoin': 'round' });
  out += polyline(rim, ink(b.thin ? 1.6 : 2.3));
  return out;
}

/** A slope of fallen rock below a cliff: a flat tone with slanting pen strokes. */
interface Apron { p: number[]; fill: string; seed: number; hatch?: number; edge?: boolean }

function apron(a: Apron): string {
  const p = rough(a.p, 1.5, a.seed + 40, 14, true);
  let out = poly(p, { fill: a.fill });
  if (a.edge) out += poly(p, ink(1.1, { opacity: 0.6 }));
  const hatch = a.hatch ?? 1;
  if (hatch > 0) {
    const r = rng(a.seed * 313 + 5);
    let lx = Infinity, hx = -Infinity, ly = Infinity, hy = -Infinity;
    for (let i = 0; i < p.length; i += 2) { lx = Math.min(lx, p[i]!); hx = Math.max(hx, p[i]!); ly = Math.min(ly, p[i + 1]!); hy = Math.max(hy, p[i + 1]!); }
    const count = Math.round(((hx - lx) * (hy - ly)) / 420 * hatch);
    let d = '';
    for (let i = 0; i < count; i++) {
      const x = lx + r() * (hx - lx), y = ly + r() * (hy - ly), len = 9 + r() * 14;
      const ex = x + len * 0.8, ey = y - len * 0.55;
      if (inside(p, x, y) && inside(p, ex, ey)) d += `M${n(x)} ${n(y)}L${n(ex)} ${n(ey)}`;
    }
    out += path(d, ink(1.1, { opacity: 0.6 }));
  }
  return out;
}

const APRONS: Apron[] = [
  // Under the north-west mesa.
  { p: [32, 206, 100, 205, 190, 204, 230, 226, 264, 250, 215, 247, 170, 241, 130, 236, 92, 216, 32, 214], fill: TALUS, seed: 1 },
  { p: [196, 220, 268, 228, 296, 225, 312, 229, 290, 234, 240, 239], fill: TALUS, seed: 2, hatch: 0.6 },
  { p: [186, 254, 204, 251, 216, 262, 190, 264], fill: TALUS, seed: 3, hatch: 0 },
  // Under the great west cliff.
  { p: [48, 368, 62, 350, 95, 326, 206, 329, 228, 336, 250, 350, 215, 345, 150, 350, 100, 360, 62, 374], fill: TALUS, seed: 4 },
  { p: [92, 374, 180, 369, 224, 377, 258, 401, 300, 395, 336, 389, 348, 393, 300, 404, 250, 407, 222, 387, 180, 377, 130, 380, 84, 386], fill: TALUS2, seed: 5, hatch: 0.5 },
  { p: [290, 446, 300, 440, 380, 440, 398, 446, 380, 450, 320, 450], fill: TALUS2, seed: 6, hatch: 0 },
  // The broad slopes round the pillar country.
  { p: [32, 606, 50, 594, 78, 575, 100, 558, 166, 570, 182, 580, 163, 596, 150, 612, 182, 594, 204, 600, 235, 607, 253, 596, 278, 606, 308, 612, 327, 624, 372, 626, 357, 646, 300, 640, 260, 626, 216, 617, 180, 619, 149, 617, 112, 601, 66, 608, 32, 613], fill: TALUS, seed: 7, hatch: 0.8 },
  { p: [235, 483, 262, 474, 275, 458, 288, 457, 287, 486, 293, 513, 345, 523, 360, 541, 327, 544, 296, 533, 281, 523], fill: TALUS, seed: 8, hatch: 0.7 },
  { p: [384, 541, 406, 531, 420, 544, 417, 563, 394, 563], fill: SHADOW, seed: 9, hatch: 0 },
  { p: [360, 541, 384, 541, 394, 563, 417, 563, 440, 575, 405, 580, 375, 566], fill: TALUS2, seed: 10, hatch: 0.6 },
  { p: [403, 486, 480, 486, 495, 492, 470, 497, 420, 496], fill: TALUS2, seed: 11, hatch: 0 },
  // Below the south-west cliff.
  { p: [32, 728, 78, 704, 180, 716, 204, 728, 232, 704, 268, 701, 276, 711, 265, 726, 216, 738, 167, 748, 112, 760, 50, 775, 32, 778], fill: TALUS, seed: 12, hatch: 1.6 },
  // The far south-west corner.
  { p: [32, 1004, 112, 1013, 143, 1020, 192, 1026, 235, 1044, 284, 1061, 312, 1088, 32, 1088], fill: TALUS2, seed: 13, hatch: 1.5 },
  { p: [155, 941, 178, 926, 198, 932, 222, 944, 275, 956, 290, 957, 305, 962, 327, 975, 308, 966, 275, 969, 235, 972, 207, 979, 173, 990, 166, 966], fill: TALUS, seed: 14, hatch: 0.7 },
  { p: [150, 946, 176, 927, 222, 944, 290, 956, 330, 976, 356, 998, 300, 996, 250, 1002, 205, 1006, 172, 992], fill: FACE, seed: 17, hatch: 0.5 },
  { p: [428, 1018, 449, 1021, 482, 1036, 500, 1060, 480, 1071, 459, 1067, 434, 1054], fill: SHADOW, seed: 15, hatch: 0 },
  { p: [287, 1062, 339, 1077, 357, 1076, 400, 1070, 480, 1071, 520, 1088, 312, 1088], fill: TALUS2, seed: 16, hatch: 0.8 },
];

const BLUFFS: Bluff[] = [
  // The north-west mesa and the small one beside it.
  { rim: [32, 166, 68, 166, 74, 161, 120, 160, 165, 163, 174, 167], foot: [32, 210, 70, 208, 100, 206, 130, 208, 160, 206, 186, 205, 206, 219, 230, 228],
    dark: [[32, 46, 32, 46], [150, 174, 170, 230]], gul: [[53, 18, 40], [127, 11, 36], [92, 4, 22], [108, 4, 26]], seed: 1 },
  { rim: [176, 196, 200, 197, 228, 200, 258, 203, 264, 206], foot: [188, 212, 215, 220, 245, 228, 268, 230, 296, 226],
    dark: [[190, 204, 197, 212], [212, 222, 218, 230], [236, 264, 246, 296]], seed: 2, thin: true },
  { rim: [108, 247, 124, 240, 141, 240, 151, 251], foot: [108, 250, 130, 256, 151, 254], dark: [[108, 151, 108, 151]], seed: 3, thin: true },
  { rim: [198, 256, 208, 255, 213, 262], foot: [197, 262, 213, 263], dark: [[198, 213, 197, 213]], seed: 4, thin: true },
  // The great west cliff, with its ledge below.
  { rim: [32, 247, 50, 250, 63, 257], foot: [32, 262, 63, 259], dark: [[32, 63, 32, 63]], seed: 5, thin: true },
  { rim: [32, 262, 58, 258, 66, 262, 80, 268, 118, 266, 150, 258, 172, 260, 180, 264], foot: [32, 362, 48, 368, 62, 352, 75, 340, 95, 327, 150, 326, 175, 330, 190, 330, 206, 330],
    dark: [[32, 68, 32, 86], [144, 180, 158, 206]], gul: [[98, 12, 56], [124, 10, 50], [84, 5, 32]], lit: [[44, 5, 50], [160, 4, 40]], seed: 6 },
  { rim: [100, 358, 112, 355, 150, 348, 215, 343, 250, 350, 262, 358], foot: [92, 372, 130, 364, 180, 366, 222, 372, 250, 372, 274, 374],
    dark: [[238, 262, 242, 274]], seed: 7, thin: true },
  { rim: [150, 372, 190, 370, 225, 378, 262, 384, 300, 392], foot: [146, 384, 190, 384, 232, 400, 262, 408, 300, 406, 340, 402, 372, 410],
    dark: [[232, 258, 238, 266], [278, 300, 286, 372]], seed: 22, thin: true },
  { rim: [300, 441, 318, 430, 332, 425, 368, 428, 380, 440], foot: [292, 446, 330, 444, 372, 446, 395, 446], dark: [[300, 316, 294, 312], [352, 380, 360, 395]], seed: 8, thin: true },
  // The buttes north of the pillar country.
  { rim: [376, 463, 400, 460, 419, 458, 431, 455, 462, 457, 471, 458], foot: [403, 486, 428, 474, 449, 477, 468, 483, 480, 486], dark: [[408, 419, 416, 428], [459, 471, 466, 480]], seed: 9, thin: true },
  { rim: [287, 456, 314, 460, 339, 461, 373, 458], foot: [281, 523, 293, 514, 314, 517, 345, 523, 360, 541, 395, 548, 440, 551, 474, 547],
    dark: [[287, 297, 281, 295], [328, 373, 338, 474]], gul: [[306, 6, 40], [318, 4, 30]], lit: [[346, 7, 48]], cap: [287, 456, 296, 452, 327, 454, 357, 451, 373, 455, 373, 458, 339, 461, 314, 460], seed: 10 },
  // The west wall, the twin pillar and the long cliff east of it.
  { rim: [32, 514, 45, 516, 60, 512, 86, 514, 100, 501, 108, 500], foot: [32, 610, 50, 594, 78, 575, 94, 557, 106, 541],
    dark: [[32, 38, 32, 46], [58, 70, 48, 62], [84, 108, 76, 106]], gul: [[44, 5, 44]], seed: 11 },
  { rim: [163, 498, 192, 498, 216, 494, 247, 493, 256, 491], foot: [163, 570, 182, 580, 195, 548, 216, 546, 250, 544, 296, 545],
    dark: [[163, 197, 163, 197], [240, 256, 254, 296]], gul: [[208, 9, 36], [228, 5, 26]], seed: 12 },
  { rim: [112, 491, 122, 488, 132, 491, 140, 493, 152, 490, 164, 491, 167, 496], foot: [100, 558, 130, 566, 150, 570, 166, 572],
    dark: [[158, 167, 158, 166]], gul: [[134, 6, 30], [147, 3, 22]], cap: [112, 491, 120, 485, 130, 484, 138, 489, 150, 484, 162, 486, 167, 496, 164, 491, 152, 490, 140, 493, 132, 491, 122, 488], seed: 13 },
  { rim: [186, 575, 192, 563, 204, 558, 235, 563, 262, 564, 278, 572, 305, 572, 330, 564, 338, 561], foot: [160, 605, 183, 593, 204, 600, 235, 607, 253, 596, 278, 606, 308, 612, 327, 624, 372, 625, 400, 618],
    dark: [[236, 252, 238, 256], [294, 338, 300, 400]], gul: [[222, 6, 40], [210, 4, 26], [268, 5, 26], [284, 4, 30]], lit: [[316, 6, 42]],
    cap: [186, 575, 183, 563, 192, 553, 235, 546, 296, 547, 327, 555, 338, 561, 330, 564, 305, 572, 278, 572, 262, 564, 235, 563, 204, 558, 192, 563], seed: 14 },
  // The south-west cliff and its outlier.
  { rim: [32, 652, 57, 650, 94, 650, 97, 655, 121, 659, 149, 659, 173, 652, 186, 649, 213, 644], foot: [32, 728, 60, 713, 78, 704, 127, 710, 155, 713, 180, 716, 204, 728, 219, 722, 232, 704],
    dark: [[32, 94, 32, 80], [166, 213, 180, 232]], gul: [[104, 3, 30], [136, 6, 46]], lit: [[44, 4, 40], [190, 4, 44]],
    cap: [32, 622, 90, 621, 115, 625, 121, 630, 143, 636, 164, 633, 192, 635, 210, 639, 213, 644, 186, 649, 173, 652, 149, 659, 121, 659, 97, 655, 94, 650, 57, 650, 32, 652], seed: 15 },
  { rim: [232, 676, 247, 675, 262, 681], foot: [232, 704, 253, 704, 268, 701], dark: [[247, 262, 253, 268]], seed: 16, thin: true },
  // South of the railway: the tall butte, its neighbour and the terraces under them.
  { rim: [187, 886, 192, 889, 204, 887, 209, 880, 216, 884, 235, 887, 259, 886, 268, 880], foot: [176, 927, 198, 932, 222, 944, 247, 938, 265, 944, 287, 956],
    dark: [[239, 248, 240, 249], [255, 268, 263, 287], [201, 208, 203, 210]],
    cap: [209, 878, 216, 872, 247, 869, 265, 872, 268, 880, 259, 886, 235, 887, 216, 884], capFill: '#f8a455', seed: 17 },
  { rim: [296, 928, 299, 931, 314, 932, 324, 929], foot: [290, 956, 305, 962, 327, 975, 357, 999, 388, 993], dark: [[311, 324, 316, 388]],
    cap: [296, 926, 302, 923, 321, 924, 324, 929, 314, 932, 299, 930], capFill: '#f8a455', seed: 18, thin: true },
  { rim: [32, 952, 94, 951, 112, 944, 121, 939, 143, 941, 153, 936], foot: [32, 1008, 70, 1014, 112, 1014, 143, 1021, 192, 1027, 235, 1045],
    dark: [[95, 153, 110, 235]], gul: [[60, 5, 24], [40, 3, 16], [78, 3, 20]], lit: [[117, 5, 44], [139, 5, 38]],
    cap: [32, 920, 94, 918, 109, 921, 112, 926, 121, 927, 146, 932, 153, 936, 143, 941, 121, 939, 112, 944, 94, 951, 32, 952], capFill: '#f8a455', seed: 19 },
  { rim: [173, 990, 207, 1002, 232, 1004, 259, 1002, 284, 996, 308, 993, 330, 987], foot: [201, 1011, 222, 1024, 253, 1034, 284, 1024, 314, 1015, 339, 1002, 357, 999],
    dark: [[219, 232, 224, 236], [262, 284, 262, 284], [303, 330, 318, 357]],
    cap: [207, 979, 235, 972, 275, 969, 308, 966, 327, 975, 330, 987, 308, 993, 284, 996, 259, 1002, 232, 1004, 207, 1002, 173, 990], capFill: '#f8a455', seed: 20, thin: true },
  { rim: [284, 1062, 290, 1054, 327, 1038, 345, 1036, 382, 1030, 397, 1021, 428, 1018], foot: [287, 1063, 302, 1067, 339, 1077, 357, 1076, 364, 1054, 388, 1051, 419, 1045, 434, 1054, 459, 1067, 480, 1070],
    dark: [[342, 362, 342, 361], [398, 428, 416, 480]],
    cap: [327, 1002, 357, 999, 403, 996, 425, 1005, 428, 1018, 397, 1021, 382, 1030, 345, 1036, 327, 1038, 290, 1054, 300, 1030], capFill: '#f8a455', seed: 21, thin: true },
];

function canyons(): string {
  let out = APRONS.map(apron).join('');
  // The edges of the high flats, and the broken ledge lines along the slopes.
  out += path('M32 151L60 150L88 152L98 157M95 214L112 224L122 240L130 250L150 255L172 258L190 262L205 270'
    + 'M32 462L70 461L110 464L135 470L150 477M150 426L200 430L240 440L265 455L276 462', ink(1.5, { opacity: 0.85 }));
  out += path('M60 158H170M40 216H90M210 300H262M100 344L200 340M232 410H330M40 432L140 428M168 482L250 490'
    + 'M60 590L140 600M220 626L330 640M330 520L420 530M420 560L470 566M160 962L260 976M60 1030L140 1036M300 1052L360 1042'
    + 'M120 770L200 752M60 800L130 790M250 1010L330 1000', ink(1.2, { opacity: 0.7, 'stroke-dasharray': '9 6' }));
  out += BLUFFS.map(bluff).join('');
  return out;
}

/** The rock walls the river has cut at the bridge. */
function gorge(): string {
  // The east bank above the bridge: a thin lit wall following the water.
  const wall = [704, 622, 726, 630, 748, 646, 761, 662, 764, 678, 755, 686, 752, 670, 740, 652, 720, 638];
  let out = poly(rough(wall, 0.8, 51, 10, true), { fill: '#f29a58', stroke: K, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
  out += path('M716 630l-2 6M730 636l-3 8M742 646l-4 9M754 660l-5 8M760 674l-6 6', ink(1, { opacity: 0.7 }));
  // The west bank below it: a stepped outcrop, lit on top, dark where it turns to the water.
  const rock = [547, 848, 577, 833, 597, 817, 607, 805, 620, 807, 627, 813, 643, 800, 657, 787, 670, 793, 680, 807, 700, 813, 705, 827, 680, 837, 657, 850, 643, 838, 627, 834, 620, 853, 593, 850, 567, 850];
  out += poly(rough([520, 852, 547, 848, 577, 833, 620, 853, 593, 858, 550, 858], 1, 52, 10, true), { fill: TALUS2 });
  out += poly(rough(rock, 0.9, 53, 10, true), { fill: FACE });
  out += poly([627, 813, 643, 800, 650, 806, 646, 822, 640, 836, 627, 834, 632, 822], { fill: SHADOW, opacity: 0.6 });
  out += poly([670, 793, 680, 807, 700, 813, 705, 827, 680, 837, 672, 846, 664, 828, 668, 808], { fill: SHADOW, opacity: 0.6 });
  out += poly([600, 822, 612, 812, 620, 818, 620, 853, 606, 850], { fill: SIDE });
  out += polyline(rough([547, 848, 577, 833, 597, 817, 607, 805, 620, 807, 627, 813, 643, 800, 657, 787, 670, 793, 680, 807, 700, 813, 705, 827], 0.9, 53, 10), ink(1.8));
  out += polyline([705, 827, 680, 837, 657, 850, 643, 838, 627, 834, 620, 853, 593, 850, 567, 850, 547, 848], ink(1.2, { opacity: 0.75 }));
  out += path('M612 810l-2 14M634 812l-3 16M652 794l-2 20M662 792l-1 22M686 812l-4 18M584 832l-4 12M600 822l-6 20M694 816l-3 14', ink(1, { opacity: 0.7 }));
  // The east abutment under the bridge.
  out += poly([730, 783, 747, 787, 755, 800, 743, 820, 733, 813, 738, 800], { fill: FACE, stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
  out += poly([738, 800, 747, 790, 755, 800, 743, 820, 740, 808], { fill: SHADOW, opacity: 0.8 });
  return out;
}

/** The green country under the pines. */
function meadows(): string {
  // Each patch is a flat wash with a paler fringe, so the green fades into the plain.
  const wash = (p: number[], seed: number, fill: string, opacity: number, step = 18) => {
    const q = rough(p, 5, seed, step, true);
    return poly(q, { fill, opacity: opacity * 0.4, stroke: fill, 'stroke-width': 34, 'stroke-linejoin': 'round' })
      + poly(q, { fill, opacity: opacity * 0.75, stroke: fill, 'stroke-width': 12, 'stroke-linejoin': 'round' });
  };
  let out = '';
  out += wash([420, 226, 474, 200, 560, 192, 640, 228, 760, 256, 840, 270, 884, 276, 866, 300, 840, 332,
    796, 346, 700, 390, 640, 428, 564, 440, 524, 408, 446, 408, 414, 380, 476, 330, 448, 274], 31, MEADOW, 1);
  out += wash([796, 410, 900, 384, 1060, 392, 1164, 402, 1140, 436, 1094, 460, 1016, 490, 954, 548, 880, 586, 810, 578, 776, 520, 812, 474], 32, MEADOW, 1);
  out += wash([510, 262, 640, 262, 756, 300, 800, 330, 700, 350, 564, 330, 492, 298], 33, MEADOW_DARK, 0.6);
  out += wash([850, 430, 996, 420, 1046, 450, 956, 492, 866, 490], 34, MEADOW_DARK, 0.55);
  out += wash([768, 808, 856, 800, 870, 838, 800, 860, 750, 846], 35, MEADOW, 0.8, 16);
  out += wash([598, 656, 696, 652, 710, 686, 624, 692], 36, MEADOW, 0.7, 16);
  return out;
}

/** Short pen marks scattered over open ground. */
function groundMarks(): string {
  const r = rng(404);
  let d = '';
  for (let i = 0; i < 300; i++) {
    const x = 40 + r() * 1320, y = 200 + r() * 880, len = 5 + r() * 11;
    d += `M${n(x)} ${n(y)}l${n(len)} ${n((r() - 0.5) * 2)}`;
    if (r() < 0.35) d += `m5 0l${n(len * 0.5)} 0`;
  }
  return path(d, ink(1.3, { opacity: 0.55 }));
}

function river(): string {
  let out = '';
  const band = ribbon(RIVER, riverWidth);
  const lake = curve([...LAKE_SHAPE, LAKE_SHAPE[0]!, LAKE_SHAPE[1]!], 5);
  // Pale wet banks, then the water.
  out += poly(ribbon(RIVER, (t) => riverWidth(t) + 7), { fill: WATER_LIGHT, opacity: 0.85 });
  out += poly(lake, { fill: WATER_LIGHT, stroke: WATER_LIGHT, 'stroke-width': 7, 'stroke-linejoin': 'round', opacity: 0.85 });
  out += poly(band, { fill: WATER, stroke: K, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
  out += poly(lake, { fill: LAKE, stroke: K, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-dasharray': '46 5 18 4 70 6' });
  // The mouth: water runs into the lake without a line across it.
  out += poly([688, 899, 748, 893, 760, 910, 742, 926, 700, 932, 682, 922], { fill: LAKE });
  out += poly(ribbon(RIVER.slice(-50), (t) => riverWidth(0.92 + t * 0.08) - 3), { fill: WATER });
  // Light running down the stream in long broken streaks.
  out += polyline(aside(RIVER, (t) => riverWidth(t) * 0.26), ink(2.4, { stroke: WATER_LIGHT, 'stroke-dasharray': '22 7 9 6' }));
  out += polyline(aside(RIVER, () => 0), ink(1.8, { stroke: WATER_LIGHT, 'stroke-dasharray': '14 12 26 9', 'stroke-dashoffset': 5 }));
  out += polyline(aside(RIVER, (t) => -riverWidth(t) * 0.27), ink(2.2, { stroke: WATER_LIGHT, 'stroke-dasharray': '18 10 8 7', 'stroke-dashoffset': 11 }));
  // The current fanning out into the lake, and ripples on it.
  out += path('M694 916q10 22 -8 40M708 918q14 26 2 50M724 916q20 30 40 44M738 910q22 16 60 24', ink(2.2, { stroke: WATER_LIGHT, opacity: 0.9 }));
  out += path('M560 968h46M610 958h70M520 978h50M540 992h44M700 990h70M610 1004h52M790 938h64M770 962h80M820 950h46M586 1016h40M690 1006h36M600 942h40M740 978h60M560 944h24', ink(2, { stroke: WATER_LIGHT, opacity: 0.85 }));
  out += path('M543 951q10 -8 22 0q-10 5 -22 0Z', { fill: PINE, stroke: K, 'stroke-width': 1.3 });
  out += path('M536 954h34', ink(1.8, { stroke: WATER_LIGHT }));
  return out;
}

/** A dashed trail with a pale edge so that it reads over any ground. */
function trail(p: number[], w = 4): string {
  const c = curve(p, 6);
  return polyline(c, ink(w + 5, { stroke: PLAIN_LIGHT, opacity: 0.75 }))
    + polyline(c, ink(w, { 'stroke-dasharray': `${n(w * 3.2)} ${n(w * 2.3)}`, 'stroke-linecap': 'butt' }));
}

function trails(): string {
  let out = '';
  out += trail([322, 329, 352, 346, 385, 355, 425, 352, 461, 344, 496, 355, 520, 378, 538, 400]);
  out += trail([950, 336, 908, 344, 885, 367, 865, 378, 796, 384, 765, 398, 754, 421, 735, 442, 700, 452, 660, 460, 630, 478]);
  out += trail([628, 442, 617, 470, 612, 500, 616, 522], 3);
  out += trail([655, 598, 700, 610, 765, 611, 788, 631, 815, 658, 846, 661, 885, 646, 896, 623, 923, 600, 969, 588, 1008, 601, 1036, 614]);
  out += trail([655, 596, 600, 590, 530, 592, 465, 600, 423, 631, 385, 650, 365, 677, 346, 696, 285, 702]);
  out += trail([650, 606, 600, 635, 560, 662, 527, 681, 500, 692, 488, 715, 473, 731, 423, 738, 408, 748, 404, 760]);
  out += trail([377, 850, 362, 870, 342, 888, 315, 902, 296, 914], 3);
  out += trail([1128, 660, 1120, 682, 1105, 695, 1088, 706], 3);
  return out;
}

function railway(): string {
  let out = polyline(RAIL, ink(12, { stroke: PARCH, opacity: 0.7 }));
  // Ties.
  const a = aside(RAIL, () => 7), b = aside(RAIL, () => -7);
  let d = '';
  for (let i = 1; i < RAIL.length / 2; i += 4) d += `M${n(a[i * 2]!)} ${n(a[i * 2 + 1]!)}L${n(b[i * 2]!)} ${n(b[i * 2 + 1]!)}`;
  out += path(d, ink(3.4, { 'stroke-linecap': 'butt' }));
  for (const side of [3, -3]) {
    const rail = aside(RAIL, () => side);
    out += polyline(rail, ink(3.4)) + polyline(rail, ink(1.5, { stroke: '#a0623e' }));
  }
  return out;
}

/** The trestle bridge that carries the railway over the river. */
function bridge(): string {
  const x0 = 642, x1 = 760, y = 765;
  let d = '';
  const legs = [682, 705, 728];
  for (const x of legs) d += `M${n(x)} ${y + 6}L${n(x + (x - 705) * 0.12)} ${y + 42}`;
  d += `M682 ${y + 9}L705 ${y + 30}M705 ${y + 9}L682 ${y + 30}M705 ${y + 9}L728 ${y + 30}M728 ${y + 9}L705 ${y + 30}`;
  d += `M650 ${y + 8}L670 ${y + 20}M752 ${y + 8}L738 ${y + 20}`;
  let out = path(d, ink(5.4));
  out += path(d, ink(2.6, { stroke: WOOD }));
  out += rect(x0, y + 2, x1 - x0, 7, { fill: WOOD, stroke: K, 'stroke-width': 1.8 });
  return out;
}

/** A map pine: a narrow spire of drooping boughs with its right side in shade, on a short trunk. */
function mapPine(x: number, y: number, h: number, seed: number): string {
  const r = rng(seed);
  const w = h * 0.2 + 3.5;
  const tiers = Math.max(3, Math.round(h / 8));
  const top = y - h, base = y - h * 0.1;
  const step = (base - top) / tiers;
  const left: number[] = [], right: number[] = [];
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers;
    const yy = top + (base - top) * t ** 0.92;
    const wl = w * t ** 0.8 * (0.78 + r() * 0.44), wr = w * t ** 0.8 * (0.78 + r() * 0.44);
    left.push(x - wl * 0.42, yy - step * 0.5, x - wl, yy + step * 0.12, x - wl * 0.5, yy - step * 0.02);
    right.push(x + wr * 0.42, yy - step * 0.5, x + wr, yy + step * 0.12, x + wr * 0.5, yy - step * 0.02);
  }
  const rightUp: number[] = [];
  for (let i = right.length - 2; i >= 0; i -= 2) rightUp.push(right[i]!, right[i + 1]!);
  const tw = Math.max(1.6, h * 0.045);
  let out = rect(x - tw / 2, base - 1, tw, y - base + 1, { fill: TRUNK, stroke: K, 'stroke-width': 0.6 });
  out += poly([x, top, ...left, ...rightUp], { fill: PINE, stroke: K, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  out += poly([x + 0.5, top + step * 0.6, x + w * 0.06, base - step * 0.1, ...rightUp.slice(0, rightUp.length - 2)], { fill: PINE_DARK, opacity: 0.85 });
  // Pen dabs under the boughs.
  let d = '';
  for (let i = 2; i <= tiers; i++) {
    const t = i / tiers, yy = top + (base - top) * t ** 0.92 - step * 0.35;
    const wi = w * t ** 0.8 * 0.5;
    d += `M${n(x - wi * (0.2 + r() * 0.7))} ${n(yy)}l${n(wi * 0.5)} ${n(1.5)}`;
    if (r() < 0.6) d += `M${n(x + wi * (0.1 + r() * 0.5))} ${n(yy + 1)}l${n(wi * 0.5)} ${n(-1)}`;
  }
  out += path(d, ink(Math.max(0.9, h * 0.028), { opacity: 0.75 }));
  return out;
}

/** Every pine on the map as [x of the trunk, y of its foot, height], read off the survey. */
const TREES: number[][] = [
  // North of Dry Fork, under the buttes.
  [420, 215, 14], [437, 223, 30], [457, 213, 34], [482, 213, 36], [513, 250, 70], [533, 240, 58], [550, 243, 48], [569, 240, 50],
  [587, 213, 14], [495, 243, 43], [523, 233, 27], [542, 240, 33], [430, 263, 13], [445, 267, 32], [465, 275, 55], [487, 272, 40],
  [590, 253, 9], [605, 272, 53], [621, 270, 48], [642, 257, 23], [655, 257, 8],
  // The big forest below the range.
  [485, 325, 35], [507, 347, 50], [523, 347, 90], [535, 353, 70], [543, 337, 70], [567, 343, 92], [590, 353, 67], [610, 363, 50],
  [620, 317, 27], [640, 330, 65], [668, 335, 88], [700, 330, 82], [717, 317, 37], [733, 310, 55], [763, 308, 55], [791, 303, 57],
  [810, 297, 37], [840, 303, 40], [862, 300, 20], [877, 295, 45], [900, 283, 30], [917, 280, 20], [765, 307, 53],
  [693, 370, 62], [727, 398, 92], [753, 370, 57], [768, 370, 55], [790, 370, 57], [813, 362, 57], [697, 407, 43], [680, 367, 40],
  [567, 410, 60], [588, 413, 47], [550, 397, 20], [613, 433, 43], [592, 443, 40],
  [395, 407, 30], [415, 413, 45], [445, 417, 60], [475, 433, 67], [493, 437, 33], [508, 440, 48], [527, 440, 27],
  [807, 427, 27], [820, 427, 30], [838, 427, 37], [860, 423, 33], [873, 417, 23], [835, 467, 27],
  [565, 482, 26], [543, 486, 20], [582, 486, 15],
  [600, 300, 45], [625, 300, 40], [650, 305, 50], [683, 300, 45], [745, 345, 50], [655, 360, 45], [633, 365, 40], [712, 355, 50],
  [540, 300, 40], [500, 300, 30], [575, 300, 45], [470, 235, 30], [505, 225, 40], [560, 225, 40], [525, 262, 35], [548, 265, 30],
  // Round Corvallis and east to the edge.
  [805, 423, 18], [884, 420, 40], [915, 437, 73], [937, 423, 27], [953, 435, 55], [982, 457, 83], [1017, 470, 87], [1045, 480, 77],
  [1077, 467, 50], [1062, 457, 35], [1095, 462, 22], [1088, 407, 42], [1108, 410, 43], [1127, 427, 75], [1157, 428, 62], [1177, 407, 30],
  [858, 487, 60], [884, 498, 63], [909, 495, 42], [775, 518, 47], [803, 537, 35], [822, 533, 53], [846, 548, 55],
  [942, 517, 33], [964, 522, 57], [990, 517, 48], [898, 578, 65], [923, 575, 50], [943, 575, 25], [812, 577, 25], [830, 578, 27],
  [813, 593, 30], [830, 595, 33],
  // Between the towns and along the railway.
  [848, 643, 48], [866, 630, 27], [832, 645, 23], [922, 662, 47], [949, 655, 48], [973, 655, 30], [987, 657, 17],
  [790, 700, 38], [775, 700, 23], [964, 777, 73], [997, 770, 65], [1014, 757, 38], [938, 780, 30], [881, 810, 50], [908, 793, 35],
  [605, 698, 32], [619, 697, 27], [640, 713, 80], [660, 715, 48], [676, 707, 70], [697, 695, 37],
  [737, 723, 23], [755, 720, 28], [777, 700, 23], [792, 703, 42], [830, 645, 23], [847, 645, 25],
  // East of the river below the bridge.
  [752, 850, 18], [772, 853, 48], [801, 858, 73], [828, 857, 67], [857, 873, 90], [813, 880, 47], [792, 883, 23], [772, 878, 20],
  [850, 880, 40], [820, 890, 55],
  // Round the lake.
  [563, 900, 20], [577, 900, 23], [595, 900, 50], [613, 900, 40], [635, 903, 27],
  [397, 927, 47], [423, 933, 60], [438, 940, 30], [466, 947, 60], [487, 948, 42], [507, 950, 22],
  [890, 932, 33], [908, 933, 18], [934, 958, 41], [962, 960, 33],
  [768, 1010, 24], [789, 1010, 41], [818, 1004, 43], [846, 1004, 43], [864, 1004, 19],
  [511, 1023, 29], [534, 1041, 50], [560, 1037, 45], [578, 1045, 23], [595, 1051, 43], [615, 1060, 25], [565, 1066, 27],
  // The canyon country.
  [39, 431, 23], [62, 441, 47], [92, 437, 66], [112, 431, 25], [131, 430, 60], [154, 427, 27], [174, 431, 53], [198, 433, 25],
  [221, 440, 34], [245, 446, 23], [260, 448, 11], [393, 405, 28],
  [245, 658, 19], [262, 661, 35], [283, 673, 38], [306, 686, 37], [328, 683, 22], [339, 682, 8],
  [395, 720, 48], [415, 703, 25], [436, 718, 38], [453, 713, 18],
  [47, 839, 48], [67, 857, 49], [95, 859, 35], [112, 854, 18],
];

function pines(): string {
  return [...TREES].sort((a, b) => a[1]! - b[1]!).map(([x, y, h], i) => mapPine(x!, y!, h!, i * 37 + 5)).join('');
}

/** A sage bush sketched as a fan of pen strokes. */
function bush(x: number, y: number, s: number, seed: number): string {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.12 + 0.76 * (i / 8));
    const len = s * (0.6 + r() * 0.5);
    d += `M${n(x)} ${n(y)}L${n(x + Math.cos(a) * len)} ${n(y + Math.sin(a) * len * 0.8)}`;
  }
  return ellipse(x, y - s * 0.3, s * 0.9, s * 0.45, { fill: '#c9b48c', opacity: 0.8 }) + path(d, ink(1.2)) + line(x - s, y + 1, x + s, y + 1, ink(1.2));
}

/** A pale boulder or a low cloud of scrub. */
function boulder(x: number, y: number, w: number, h: number, fill = '#f6c9a0'): string {
  const d = `M${n(x - w / 2)} ${n(y)}C${n(x - w / 2)} ${n(y - h * 0.7)} ${n(x - w * 0.2)} ${n(y - h)} ${n(x)} ${n(y - h * 0.9)}`
    + `C${n(x + w * 0.3)} ${n(y - h * 1.1)} ${n(x + w / 2)} ${n(y - h * 0.5)} ${n(x + w / 2)} ${n(y)}Z`;
  return path(d, { fill, stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
}

function scatter(): string {
  let out = '';
  out += bush(130, 786, 18, 1) + bush(520, 768, 16, 2) + bush(996, 548, 13, 3) + bush(690, 432, 9, 4);
  out += boulder(805, 738, 34, 26) + boulder(784, 742, 22, 14) + boulder(826, 742, 18, 12);
  out += boulder(1082, 520, 40, 20, '#e9c3a4') + boulder(1060, 523, 18, 10, '#e9c3a4');
  out += boulder(488, 864, 34, 14, PLAIN_LIGHT) + boulder(406, 970, 30, 12, PLAIN_LIGHT) + boulder(560, 436, 22, 10, PLAIN_LIGHT);
  out += boulder(206, 444, 20, 9, PLAIN_LIGHT) + boulder(470, 706, 26, 10, PLAIN_LIGHT);
  return out;
}

// ---------------------------------------------------------------------------------------------
// Towns.

const OUT = { stroke: K, 'stroke-width': 2.2, 'stroke-linejoin': 'round' };

interface Cabin {
  x: number; y: number; wl: number; wg: number; hw: number; hr: number; side: 'l' | 'r';
  roof: string; wall: string; end: string; seed: number; chimney?: number; wins?: number; door?: boolean; drop?: number;
}

/** A building in three-quarter view: one long wall under the slope of the roof and one gable end. */
function cabin(c: Cabin): string {
  const { x, y, wl, wg, hw, hr } = c;
  const drop = c.drop ?? 0;
  const eave = y - hw, ridge = eave - hr;
  const r = rng(c.seed);
  let out = '';
  const gx = c.side === 'r' ? x + wl : x, lx = c.side === 'r' ? x : x + wg;
  const apex = gx + wg / 2;
  const yb = (px: number) => y + drop * ((px - x) / (wl + wg));
  if (c.chimney !== undefined) {
    out += rect(c.chimney - 2, ridge - 6, 4.5, 8, { fill: c.wall, ...OUT });
  }
  // The gable end.
  out += poly([gx, yb(gx), gx, eave + 1, apex, ridge, gx + wg, eave + 1, gx + wg, yb(gx + wg)], { fill: c.end, ...OUT });
  // The long wall.
  out += poly([lx, yb(lx), lx, eave, lx + wl, eave, lx + wl, yb(lx + wl)], { fill: c.wall, ...OUT });
  // The roof slope over the long wall.
  const roof = c.side === 'r'
    ? [x - 3, eave + 1, x + wg / 2 - 1, ridge, apex, ridge, x + wl, eave + 1]
    : [apex, ridge, apex + wl + 1, ridge, x + wg + wl + 3, eave + 1, x + wg, eave + 1];
  out += poly(roof, { fill: c.roof, ...OUT });
  // The far slope shows only as the thick edge of the gable.
  const fx = c.side === 'r' ? gx + wg + 2 : gx - 2;
  out += line(apex, ridge, fx, eave + 2, ink(2.6));
  // Shingle strokes lying along the slope.
  const sl = c.side === 'r' ? (wg / 2) / hr : -(wg / 2) / hr;
  let d = '';
  const marks = Math.max(3, Math.round(wl / 4.5));
  for (let i = 0; i < marks; i++) {
    const t = (i + 0.3 + r() * 0.4) / marks;
    const v = 0.25 + r() * 0.35, len = 0.25 + r() * 0.2;
    const bx = (c.side === 'r' ? x : x + wg) + wl * t, by = eave - hr * v;
    d += `M${n(bx + sl * hr * v)} ${n(by)}l${n(sl * hr * len)} ${n(-hr * len)}`;
  }
  out += path(d, ink(1.1, { opacity: 0.8 }));
  // Windows on the long wall, one opening in the gable.
  let w = '';
  const count = c.wins ?? Math.max(2, Math.round(wl / 9));
  const wh = Math.min(6.5, hw * 0.5);
  for (let i = 0; i < count; i++) {
    const wx = lx + (wl / count) * (i + 0.5);
    w += `M${n(wx - 1.8)} ${n(eave + hw * 0.28)}h3.6v${n(wh)}h-3.6Z`;
  }
  if (c.door) w += `M${n(gx + wg / 2 - 2)} ${n(yb(apex))}v${n(-hw * 0.6)}h4v${n(hw * 0.6)}Z`;
  else w += `M${n(apex - 1.5)} ${n(eave + hw * 0.3)}h3v${n(wh * 0.8)}h-3Z`;
  out += path(w, { fill: K });
  out += circle(apex, eave - hr * 0.35, 1, { fill: K });
  if (wg > 20) out += path(`M${n(gx + wg * 0.25)} ${n(eave - hr * 0.3)}V${n(yb(gx) - 1)}M${n(gx + wg * 0.75)} ${n(eave - hr * 0.3)}V${n(yb(gx + wg) - 1)}`, ink(0.9, { opacity: 0.55 }));
  return out;
}

/** A clump of scrub: an olive mound with a scalloped top. */
function scrub(x0: number, x1: number, y: number, h: number, seed: number, fill = '#8f8c50'): string {
  const r = rng(seed);
  const lobes = Math.max(3, Math.round((x1 - x0) / 7));
  let d = `M${n(x0)} ${n(y)}`;
  for (let i = 0; i < lobes; i++) {
    const t0 = i / lobes, t1 = (i + 1) / lobes;
    const hh = h * Math.sin(Math.PI * (0.12 + 0.76 * (t0 + t1) / 2)) * (0.75 + r() * 0.5);
    const xa = x0 + (x1 - x0) * t0, xb = x0 + (x1 - x0) * t1;
    d += `L${n(xa + 0.5)} ${n(y - hh * 0.7)}Q${n((xa + xb) / 2)} ${n(y - hh * 1.35)} ${n(xb - 0.5)} ${n(y - hh * 0.7)}`;
  }
  d += `L${n(x1)} ${n(y)}Z`;
  let dab = '';
  for (let i = 0; i < lobes; i++) dab += `M${n(x0 + (x1 - x0) * (0.15 + 0.7 * r()))} ${n(y - h * (0.15 + 0.4 * r()))}l2 -1.5`;
  return path(d, { fill, ...OUT, 'stroke-width': 1.8 }) + path(dab, ink(1.2, { opacity: 0.7 }));
}

/** A water tank under a cone roof, on a braced stand. */
function waterTower(cx: number, apexY: number, w: number, base: number, roof: string): string {
  const eave = apexY + w * 0.32, tankB = eave + w * 0.72, deck = tankB + 3;
  const h = w / 2;
  const legs = `M${n(cx - h + 1)} ${n(deck)}L${n(cx - h - 3)} ${n(base)}M${n(cx + h - 1)} ${n(deck)}L${n(cx + h + 3)} ${n(base)}M${n(cx)} ${n(deck)}V${n(base)}`;
  const mid = (deck + base) / 2;
  const brace = `M${n(cx - h)} ${n(deck + 3)}L${n(cx)} ${n(mid)}L${n(cx + h)} ${n(deck + 3)}M${n(cx - h - 1.5)} ${n(mid)}H${n(cx + h + 1.5)}`
    + `M${n(cx - h - 1.5)} ${n(mid + 1)}L${n(cx)} ${n(base - 3)}L${n(cx + h + 1.5)} ${n(mid + 1)}M${n(cx - h - 2)} ${n(base - 3)}L${n(cx)} ${n(mid)}L${n(cx + h + 2)} ${n(base - 3)}`;
  let out = path(legs, ink(2.4)) + path(brace, ink(1.5));
  out += rect(cx - h, eave, w, tankB - eave, { fill: '#b9714a', ...OUT });
  out += rect(cx + h * 0.2, eave + 1, h * 0.8 - 1, tankB - eave - 2, { fill: '#8f6258' });
  out += path(`M${n(cx - h * 0.5)} ${n(eave + 3)}v${n(w * 0.45)}M${n(cx)} ${n(eave + 4)}v${n(w * 0.4)}M${n(cx + h * 0.5)} ${n(eave + 3)}v${n(w * 0.5)}`, ink(1, { opacity: 0.7 }));
  out += rect(cx - h - 2.5, tankB, w + 5, 3.4, { fill: '#c97a4c', ...OUT, 'stroke-width': 1.8 });
  out += poly([cx - h - 3, eave, cx - 2, apexY, cx + 2, apexY, cx + h + 3, eave], { fill: roof, ...OUT });
  return out;
}

/** A wheel of separate blades. */
function fan(x: number, y: number, rad: number, blades: number, fill: string, turn = 0): string {
  let d = '';
  for (let i = 0; i < blades; i++) {
    const a = turn + (i / blades) * Math.PI * 2, half = (Math.PI / blades) * 0.48;
    const c = (ang: number, rr: number) => `${n(x + Math.cos(ang) * rr)} ${n(y + Math.sin(ang) * rr)}`;
    d += `M${c(a, rad * 0.22)}L${c(a - half, rad * 0.95)}Q${c(a, rad * 1.08)} ${c(a + half, rad * 0.95)}Z`;
  }
  return path(d, { fill, ...OUT, 'stroke-width': 1.9 });
}

/** A wind pump: a lattice tower, a wheel of blades and a tail vane. */
function windmill(x: number, base: number, top: number, rad: number): string {
  const hub = top - rad * 0.95;
  let d = `M${n(x - 11)} ${n(base)}L${n(x - 4)} ${n(top)}M${n(x + 11)} ${n(base)}L${n(x + 4)} ${n(top)}M${n(x)} ${n(top)}V${n(base)}`;
  const h = base - top;
  for (let i = 1; i <= 2; i++) {
    const y0 = top + (h * (i - 1)) / 2 + 2, y1 = top + (h * i) / 2;
    const w0 = 4 + (7 * (y0 - top)) / h, w1 = 4 + (7 * (y1 - top)) / h;
    d += `M${n(x - w0)} ${n(y0)}L${n(x + w1)} ${n(y1)}M${n(x + w0)} ${n(y0)}L${n(x - w1)} ${n(y1)}M${n(x - w1)} ${n(y1)}H${n(x + w1)}`;
  }
  let out = path(d, ink(2.1));
  out += rect(x - 7.5, top - 1.5, 15, 3.2, { fill: WOOD, ...OUT, 'stroke-width': 1.8 });
  out += poly([x - 3, top - 1, x - 2, hub, x + 2, hub, x + 3, top - 1], { fill: WOOD, ...OUT, 'stroke-width': 1.6 });
  out += poly([x + 4, hub - 1.5, x + 25, hub - 7, x + 27, hub + 7, x + 4, hub + 1.5], { fill: '#c9773f', ...OUT, 'stroke-width': 1.8 });
  out += fan(x, hub, rad, 8, '#b8683a', 0.2) + circle(x, hub, 3, { fill: '#c9773f', ...OUT, 'stroke-width': 1.8 });
  return out;
}

/** Timbers drawn as a dark stroke with a core of pale wood. */
function timber(d: string, w = 4.2): string {
  return path(d, ink(w)) + path(d, ink(w - 2.6, { stroke: '#e8b878' }));
}

function towns(): string {
  let out = '';
  const ground = (x0: number, x1: number, y: number) => line(x0, y, x1, y, ink(2));

  // Dry Fork: two houses and the water tower on its green rise.
  out += scrub(246, 262, 287, 8, 41, '#8d8660');
  out += waterTower(375.5, 226, 23, 283, '#8e7f8c') + scrub(354, 404, 290, 11, 42, '#a79f5c');
  out += cabin({ x: 263, y: 284, wl: 23, wg: 17, hw: 13, hr: 11, side: 'r', roof: '#c9682f', wall: '#f8b65c', end: '#fbe0b4', seed: 1, chimney: 283, wins: 3 });
  out += rect(303, 272, 9, 12, { fill: '#b9764a', ...OUT }) + poly([301, 273, 304, 266, 310, 268, 313, 273], { fill: '#a8623c', ...OUT, 'stroke-width': 1.8 })
    + rect(306, 277, 3.4, 7, { fill: K });
  out += rect(321, 250, 4, 9, { fill: '#fbe6c4', ...OUT, 'stroke-width': 1.8 }) + path('M323 250V245', ink(3));
  out += cabin({ x: 314, y: 284, wl: 23, wg: 19, hw: 12, hr: 11, side: 'l', roof: '#ecc7a6', wall: '#f6d2a4', end: '#fbe3bd', seed: 2, wins: 3, door: true });
  out += ground(250, 396, 284.5);

  // Corvallis: the church between a pair of houses, bushes at either end.
  out += scrub(938, 972, 318, 17, 43, '#8c8b52') + scrub(1084, 1118, 318, 14, 44, '#8c8b52');
  out += rect(984, 282, 6, 8, { fill: '#fbe6c4', ...OUT });
  out += rect(970, 301, 25, 15, { fill: '#d98a4f', ...OUT });
  out += poly([966, 301, 978, 287, 997, 287, 1003, 297, 999, 301], { fill: '#a9765a', ...OUT });
  out += path('M979 293l3 -3M987 296l3 -3M992 292l2 -2', ink(1.1, { opacity: 0.8 })) + circle(980, 295, 2, { fill: '#e9d7b8', stroke: K, 'stroke-width': 1 });
  out += path('M974 305h3.5v7h-3.5ZM981 305h4v11h-4ZM989 306h2v6h-2Z', { fill: K });
  out += rect(997, 305, 28, 11, { fill: '#e89c55', ...OUT });
  out += poly([995, 305, 1002, 296, 1025, 296, 1027, 305], { fill: '#9c7a68', ...OUT });
  out += path('M1001 308h4v4h-4ZM1007 308h4v5h-4ZM1018 308h3v8h-3Z', { fill: K }) + path('M1006 301l3 -2M1014 302l4 -2', ink(1.1, { opacity: 0.7 }));
  out += scrub(1014, 1026, 298, 7, 45, '#8a6a52');
  out += cabin({ x: 1041, y: 316, wl: 27, wg: 18, hw: 13, hr: 14, side: 'l', roof: '#5b6f7d', wall: '#fbe6c4', end: '#fdf0d6', seed: 3, wins: 3, door: true });
  out += rect(1026, 275, 14.5, 41, { fill: '#fdf0d6', ...OUT });
  out += rect(1036.5, 277, 3, 38, { fill: '#d9b48c' });
  out += path('M1022.5 276.5L1028 270L1033.5 244L1039 270L1044.5 276.5Z', { fill: '#4d6a7c', ...OUT });
  out += path('M1033.5 244V232M1030 236.5H1037', ink(2.2));
  out += circle(1033, 271, 1.3, { fill: '#fbe6c4' });
  out += path('M1031 287v-6q2 -3 4 0v6ZM1030 316v-10q3.2 -5 6.4 0v10Z', { fill: '#5a2d22', stroke: K, 'stroke-width': 1.2 }) + circle(1033, 296, 1.5, { fill: K });
  out += ground(955, 1100, 316.5);

  // Gallows Creek: houses, the little tower with its wheel, the wind sign and the water tower.
  out += scrub(570, 586, 551, 6, 46, '#a79f5c') + scrub(706, 720, 551, 4, 47, '#a79f5c');
  out += fan(678, 483, 15.5, 10, '#f0a050', 0.16) + circle(678, 483, 3.4, { fill: '#fdf4e4', ...OUT });
  out += waterTower(734, 500, 22, 549, '#d9803f');
  out += cabin({ x: 586, y: 549, wl: 30, wg: 20, hw: 18, hr: 13, side: 'r', roof: '#e0843f', wall: '#f8b65c', end: '#fbd49c', seed: 4, chimney: 614, wins: 3 });
  out += rect(630, 537, 14, 12, { fill: '#c9844f', ...OUT }) + poly([628, 538, 634, 528, 641, 531, 645, 538], { fill: '#a8623c', ...OUT, 'stroke-width': 1.8 })
    + rect(635, 541, 4, 6, { fill: K });
  out += rect(642, 512, 22, 37, { fill: '#fbd49c', ...OUT });
  out += path('M666 497L656 517', ink(3));
  out += poly([650, 509, 651, 503, 653, 499, 655, 503, 656, 509], { fill: '#fbe6c4', ...OUT, 'stroke-width': 1.8 });
  out += fan(653, 520, 11, 8, '#f6c47c', 0.4) + circle(653, 520, 2, { fill: K });
  out += path('M650 549v-8q3 -5 6 0v8Z', { fill: '#5a2d22', stroke: K, 'stroke-width': 1.4 });
  out += cabin({ x: 662, y: 549, wl: 24, wg: 20, hw: 11, hr: 12, side: 'l', roof: '#f0c49c', wall: '#c9976c', end: '#f8c078', seed: 5, wins: 2 });
  out += rect(688, 522, 2.5, 4, { fill: K });
  out += ground(575, 760, 549.5);

  // Silver Bend: the barn, a shed, the mine headframe and its spoil heap.
  out += scrub(1030, 1070, 612, 21, 48, '#8c8b52');
  out += poly([1066, 612, 1120, 603, 1170, 606, 1190, 612], { fill: '#f6c070' });
  out += cabin({ x: 1069, y: 604, wl: 34, wg: 23, hw: 17, hr: 17, side: 'r', roof: '#f3d7a4', wall: '#d9763f', end: '#7d6b70', seed: 6, chimney: 1098, wins: 3, drop: 4 });
  out += path('M1081 596h5v10h-5Z', { fill: '#5a2d22', stroke: K, 'stroke-width': 1.2 });
  out += poly([1116, 608, 1116, 595, 1134, 594, 1134, 610], { fill: '#e89c55', ...OUT });
  out += poly([1134, 610, 1134, 594, 1140, 589, 1147, 594, 1147, 608], { fill: '#8e7a80', ...OUT });
  out += poly([1113, 595, 1121, 588, 1140, 588, 1134, 595], { fill: '#d9a066', ...OUT });
  out += path('M1120 599h3v6h-3ZM1126 599h3v6h-3ZM1139 598h2.5v5h-2.5Z', { fill: K });
  // The headframe.
  out += poly([1160, 590, 1171, 590, 1171, 604, 1160, 603], { fill: '#f3e3c8', ...OUT, 'stroke-width': 1.6 }) + rect(1163, 594, 5, 3.5, { fill: K });
  out += timber('M1163 553L1137 588M1168 556L1143 589', 3.4);
  out += path('M1158 562l-5 8M1154 569l-6 8M1149 576l-5 8', ink(1.3));
  out += timber('M1161 552L1152 603M1180 552L1197 591M1172 552L1175 605');
  out += path('M1160 564L1178 578L1157 590M1177 564L1158 578L1176 592M1183 562L1174 575L1190 584M1156 577H1188', ink(1.9));
  out += rect(1156, 549, 28, 3.6, { fill: '#e8b878', ...OUT, 'stroke-width': 1.8 });
  out += rect(1160, 540, 20, 9.5, { fill: '#fbe6c4', ...OUT }) + path('M1163 543h4v5h-4ZM1172 543h5v5h-5Z', { fill: K });
  out += path('M1158 540Q1170 536 1182 540', ink(2.6));
  // The spoil heap, lit on the left and grey on the right.
  out += poly(rough([1166, 608, 1190, 594, 1213, 579, 1232, 588, 1250, 602, 1262, 616, 1166, 616], 1.2, 31, 7, true), { fill: '#e2a660', ...OUT });
  out += poly([1213, 581, 1226, 587, 1240, 597, 1250, 607, 1254, 612, 1200, 612, 1206, 600, 1210, 590], { fill: '#b39a88' });
  out += path('M1212 590l5 2M1218 596l6 -2M1208 600l6 1M1222 602l7 2M1232 598l5 3M1214 606l8 1M1230 608l8 -1M1240 604l5 3M1196 600l4 -2M1186 604l5 -1M1204 608l4 -1M1226 591l4 2', ink(1.4, { opacity: 0.75 }));
  out += ground(1040, 1258, 612);

  // Union Flats: a shed, the wind pump, a house, the big barn and a rail fence.
  out += path('M262 798H284M323 795H332M352 793H368M448 790H460M448 795H460', ink(1.7)) + path('M270 790V802M361 786V796M460 786V798', ink(3.2));
  out += poly([262, 802, 300, 798, 400, 798, 462, 800, 462, 806, 262, 806], { fill: '#f6c070' });
  out += cabin({ x: 284, y: 802, wl: 23, wg: 15, hw: 11, hr: 12, side: 'r', roof: '#e6d3cf', wall: '#f6dcbc', end: '#8f8588', seed: 7, wins: 2 });
  out += windmill(344, 802, 766, 20);
  out += rect(383, 770, 5.5, 9, { fill: '#c98a5a', ...OUT });
  out += poly([369, 798, 369, 788, 384, 788, 384, 799], { fill: '#f3bc7c', ...OUT });
  out += poly([384, 799, 384, 788, 390, 780, 397, 787, 397, 798], { fill: '#b9764a', ...OUT });
  out += poly([366, 788, 378, 776, 391, 778, 384, 788], { fill: '#b8704a', ...OUT });
  out += path('M373 791h3v5h-3ZM378 791h3v5h-3ZM389 791h3v5h-3Z', { fill: K });
  out += cabin({ x: 396, y: 800, wl: 30, wg: 22, hw: 16, hr: 16, side: 'r', roof: '#f2b262', wall: '#e0843f', end: '#b8683a', seed: 8, chimney: 424, wins: 2, drop: 2 });
  out += path('M409 791h3.5v10h-3.5Z', { fill: '#5a2d22', stroke: K, 'stroke-width': 1.2 }) + rect(416, 789, 4, 6, { fill: '#fbe6c4', stroke: K, 'stroke-width': 1.2 });
  out += path('M280 803.5H330M372 801H398', ink(1.6));
  return out;
}

const LABEL: Face = { ...FACES.slab, weight: 29, serif: 11, serifWeight: 15, gap: 26 };

/** A town's name plate with the white dot that marks the place itself. */
function place(name: string, x: number, y: number, w: number, h: number, tx0: number, tx1: number, base: number, dx: number, dy: number, seed: number): string {
  return paper(x, y, w, h, { fill: '#fbe6c2', seed, notch: 5, rough: 1.1, shadow: 2, strokeWidth: 2.4 })
    + fitText(name, tx0, tx1, base, 16, LABEL)
    + circle(dx, dy, 8, { fill: '#fdf4e4', stroke: K, 'stroke-width': 3.6 });
}

function places(): string {
  return place('DRY FORK', 246, 286, 152, 38, 262, 381, 313, 322, 329, 11)
    + place('CORVALLIS', 950, 316, 164, 38, 968, 1096, 343, 1032, 360, 12)
    + place('GALLOWS CREEK', 556, 549, 225, 40, 571, 765, 577, 655, 596, 13)
    + place('SILVER BEND', 1036, 612, 188, 38, 1053, 1208, 640, 1128, 658, 14)
    + place('UNION FLATS', 284, 804, 188, 38, 301, 456, 831, 377, 848, 15);
}

/** The red pin stuck where the trouble is, and the turquoise arrow that is the player. */
function markers(): string {
  let out = line(630, 442, 634, 446, ink(4, { opacity: 0.25 }));
  out += line(651, 372, 628, 440, ink(4.5));
  out += line(651.5, 374, 630, 437, ink(1.5, { stroke: PIN }));
  out += circle(653, 362, 14, { fill: PIN, stroke: K, 'stroke-width': 3 });
  out += circle(648, 357, 5, { fill: PIN_LIGHT });
  out += poly([533, 626, 523, 669, 513, 654, 492, 658], { fill: ARROW, stroke: K, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  return out;
}

const HAND: Face = { ...FACES.italicBold, weight: 15 };
const ROSE: Face = { ...FACES.italicBold, weight: 21 };

/** The compass rose and the scale of miles on the blank part of the sheet. */
function roseAndScale(): string {
  const cx = 1256.5, cy = 914.5;
  let arcs = '';
  for (let q = 0; q < 4; q++) {
    const a0 = (q * Math.PI) / 2 + 0.16, a1 = ((q + 1) * Math.PI) / 2 - 0.16;
    arcs += `M${n(cx + Math.cos(a0) * 56.5)} ${n(cy + Math.sin(a0) * 56.5)}A56.5 56.5 0 0 1 ${n(cx + Math.cos(a1) * 56.5)} ${n(cy + Math.sin(a1) * 56.5)}`;
  }
  let out = path(arcs, ink(2.3));
  const point = (a: number, len: number, half: number, light: string, darkFill: string) => {
    const tx = cx + Math.cos(a) * len, ty = cy + Math.sin(a) * len;
    const lx = cx + Math.cos(a - Math.PI / 2) * half + Math.cos(a) * half, ly = cy + Math.sin(a - Math.PI / 2) * half + Math.sin(a) * half;
    const rx = cx + Math.cos(a + Math.PI / 2) * half + Math.cos(a) * half, ry = cy + Math.sin(a + Math.PI / 2) * half + Math.sin(a) * half;
    return poly([cx, cy, lx, ly, tx, ty], { fill: darkFill, stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' })
      + poly([cx, cy, rx, ry, tx, ty], { fill: light, stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
  };
  for (let i = 0; i < 4; i++) out += point(Math.PI / 4 + (i * Math.PI) / 2, 47, 6.5, i % 2 ? '#8a3a22' : '#f3c06c', i % 2 ? '#f3c06c' : '#8a3a22');
  // The four long points: the dark half is on the left of north and south, on the upper side of west.
  out += point(0, 69, 10, '#7c3a20', '#f6cc7c') + point(Math.PI / 2, 65, 10, '#f6cc7c', '#7c3a20')
    + point(Math.PI, 71, 10, '#7c3a20', '#f6cc7c') + point(-Math.PI / 2, 66, 10, '#f6cc7c', '#7c3a20');
  out += path(`M${cx - 4} ${cy - 30}l1 12M${cx + 22} ${cy + 4}l12 1M${cx + 3} ${cy + 20}l1 14M${cx - 34} ${cy - 3}l14 -1`, ink(1, { opacity: 0.55 }));
  out += text('N', cx, 840, 23, { face: ROSE, anchor: 'middle', fill: K });
  out += text('S', cx, 1007, 22, { face: ROSE, anchor: 'middle', fill: K });
  out += text('W', 1168, 925, 22, { face: ROSE, anchor: 'middle', fill: K });
  out += text('E', 1341, 925, 22, { face: ROSE, anchor: 'middle', fill: K });
  // The scale bar.
  const y = 1058.5;
  out += line(1007.5, y, 1272, y, ink(3, { 'stroke-linecap': 'butt' }));
  out += path(`M1007.5 ${y - 9}V${y + 9}M1272 ${y - 9}V${y + 9}M1077 ${y - 6.5}V${y + 6.5}M1145 ${y - 6.5}V${y + 6.5}M1208 ${y - 6.5}V${y + 6.5}`
    + `M1042 ${y - 3}V${y + 3}M1111 ${y - 3}V${y + 3}M1176 ${y - 3}V${y + 3}M1240 ${y - 3}V${y + 3}`, ink(3, { 'stroke-linecap': 'butt' }));
  out += text('0', 1008, 1042, 14, { face: HAND, anchor: 'middle', fill: K });
  out += text('5', 1077, 1042, 14, { face: HAND, anchor: 'middle', fill: K });
  out += text('10', 1147, 1042, 14, { face: HAND, anchor: 'middle', fill: K });
  out += fitText('20 Miles', 1260, 1344, 1042, 14, HAND);
  return out;
}

/** The whole map sheet: torn paper, ruled frame and the country drawn inside it. */
function mapSheet(): string {
  const round = [22, 97, 1400, 97, 1400, 1112, 24, 1112, 13, 1108, 8, 1098, 8, 118, 12, 104];
  const sheet = rough(round, 2.6, 5, 20, true);
  let out = poly(sheet, { fill: '#7d2c1c', opacity: 0.55, transform: 'translate(3 9)' });
  // The edge of the sheet is scorched a tone darker than the margin inside it.
  out += poly(sheet, { fill: '#eeb97a', stroke: K, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += poly(rough([24, 104, 1396, 103, 1396, 1105, 26, 1106, 15, 1096, 15, 116], 2.2, 6, 16, true), { fill: MARGIN });
  // Foxing and water stains on the margin.
  out += path('M70 100q40 10 96 4q30 -3 50 6q-60 12 -110 8q-26 -2 -36 -18ZM1180 1092q50 -9 110 -2q30 4 60 14q-80 8 -170 -12ZM10 520q12 30 8 80q-2 30 6 60q-12 -40 -12 -80q0 -30 -2 -60Z'
    + 'M1384 300q8 40 4 90q-3 40 6 80q-14 -50 -12 -100q1 -40 2 -70Z', { fill: '#f1c284', opacity: 0.8 });
  // Cracks where the corners have been thumbed.
  out += path('M12 150l8 -12M24 132l8 -12M36 114l6 -8M14 1060l10 14M28 1082l10 12M1340 1098l14 -8M1360 1086l12 -10', ink(1.5, { opacity: 0.8 }));
  const f = FRAME;
  const frame = rough([61, f.y0, f.x1, f.y0, f.x1, 1054, 1347, f.y1, f.x0, f.y1, f.x0, 150], 1, 9, 40, true);
  out += `<clipPath id="mj-frame">${poly(frame)}</clipPath><clipPath id="mj-land">${path(LAND_D)}</clipPath>`;
  const land = [
    rect(0, 90, 1420, 1040, { fill: PLAIN }),
    farCountry(), mountains(), meadows(), groundMarks(), canyons(),
    river(), gorge(), trails(), bridge(), railway(), scatter(), pines(), towns(),
  ].join('');
  out += g({ 'clip-path': 'url(#mj-frame)' },
    rect(0, 90, 1420, 1040, { fill: PARCH }),
    path('M1180 150q60 -14 120 6q50 18 76 60v60q-40 -50 -90 -70q-50 -20 -106 -56ZM1010 760q60 -20 130 0q-30 30 -90 34q-40 2 -40 -34ZM1300 640q40 10 76 50v80q-30 -60 -76 -130Z'
      + 'M900 1010q80 -16 170 6q-60 30 -170 -6Z', { fill: '#f8d5a6', opacity: 0.8 }),
    g({ 'clip-path': 'url(#mj-land)' }, land),
    path(COAST_D, ink(2.2)),
    places(), markers(), roseAndScale());
  out += poly(frame, ink(2.2));
  // Small tears where the sheet has been handled.
  // Two corners of the drawing are torn: one curls over dark, one folds back pale.
  out += poly([32, 150, 37, 137, 47, 128, 61, 122, 52, 133, 46, 144], { fill: '#a06a3a', stroke: K, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
  out += poly([1376, 1054, 1363, 1060, 1358, 1070, 1362, 1074, 1352, 1078, 1347, 1086], { fill: '#fbe6c4', stroke: K, 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
  out += path('M1364 1066l6 4M1372 126l-16 -10M36 1082l12 10', ink(1.3, { opacity: 0.7 }));
  return out;
}

// ---------------------------------------------------------------------------------------------
// The journal.

const RULES_Y = [207, 276, 323, 365, 412, 459, 504, 542, 580, 618, 655, 693, 731, 791, 836, 869, 902, 938, 974, 1009, 1047];

/** One binder ring through the spine. */
function ring(y: number): string {
  const d = `M1397 ${y + 5}C1402 ${y - 5} 1430 ${y - 6} 1440 ${y + 1}`;
  return path(d, ink(15)) + path(d, ink(10.5, { stroke: '#b98a54' }))
    + path(`M1406 ${y - 1.5}Q1420 ${y - 5} 1432 ${y - 2}`, ink(2.4, { stroke: '#e6c08d' }))
    + ellipse(1440, y + 1.5, 3.4, 5, { fill: '#5a3a26', stroke: K, 'stroke-width': 1.6 })
    + path(`M1399 ${y + 10}q-1 6 3 9`, ink(2.4, { opacity: 0.5 }));
}

const TYPE: Face = { ...FACES.type, weight: 13, serifWeight: 9 };
const WIRE: Face = { ...FACES.slab, weight: 26, serif: 10, serifWeight: 16, gap: 24 };

/** The telegram taped to the page, set a few degrees off square. */
function telegram(): string {
  const x = 1491, y = 700, w = 452, h = 284;
  let out = paper(x, y, w, h, { fill: '#fbe0b2', seed: 21, notch: 6, rough: 1.8, shadow: 5, strokeWidth: 2 });
  out += rect(x + 6, y + 6, w - 12, h - 12, { rx: 6, fill: 'none', stroke: '#eab676', 'stroke-width': 9, opacity: 0.6 });
  // Scorched corners, and the creases where it was folded.
  out += path(`M${x + 3} ${y + h - 3}h60q-30 -8 -42 -22q-10 -12 -18 -40ZM${x + w - 3} ${y + 3}h-70q36 6 50 22q12 14 20 44Z`, { fill: '#e4a868', opacity: 0.7 });
  out += path(`M${x + w - 64} ${y + 4}q22 18 60 30M${x + 60} ${y + h - 24}q120 -10 250 -6M${x + 8} ${y + h - 40}l26 34`, ink(1, { opacity: 0.45 }));
  out += fitText('WESTERN UNION', 1626, 1836, 739, 18, WIRE);
  out += fitText('TELEGRAM', 1648, 1810, 766, 22, WIRE);
  // Sparks either side of the heading.
  out += poly([1570, 752, 1598, 757, 1592, 761, 1626, 766, 1594, 764, 1600, 760], { fill: K });
  out += poly([1890, 744, 1862, 753, 1869, 756, 1836, 764, 1868, 760, 1861, 756], { fill: K });
  out += line(1520, 779, 1916, 779, ink(1.6));
  out += fitText('NO. 42718', 1526, 1600, 801, 12, TYPE);
  out += fitText('RIVERDALE, T. / JAN 14', 1734, 1914, 801, 12, TYPE);
  out += line(1520, 813, 1918, 813, ink(1.3));
  out += fitText('STOCK TAKEN LAST NIGHT STOP', 1524, 1847, 845, 14, TYPE);
  out += fitText('THREE HORSES BRANDED BAR-T STOP', 1524, 1896, 874, 14, TYPE);
  out += fitText('BELIEVE HEADED NORTH STOP', 1524, 1831, 903, 14, TYPE);
  out += fitText('PLEASE RECOVER STOP', 1524, 1752, 932, 14, TYPE);
  out += fitText('— BAR-T RANCH', 1735, 1896, 966, 14, TYPE);
  const tape = (cx: number, cy: number, tw: number, th: number, rot: number, seed: number) =>
    g({ transform: `rotate(${rot} ${cx} ${cy})` },
      poly([...rough([cx - tw / 2, cy - th / 2, cx + tw / 2, cy - th / 2], 1.2, seed, 12),
        cx + tw / 2 - 3, cy - th * 0.33, cx + tw / 2 + 1, cy - th * 0.17, cx + tw / 2 - 3, cy, cx + tw / 2 + 1, cy + th * 0.17, cx + tw / 2 - 3, cy + th * 0.33,
        ...rough([cx + tw / 2, cy + th / 2, cx - tw / 2, cy + th / 2], 1.2, seed + 1, 12),
        cx - tw / 2 + 3, cy + th * 0.3, cx - tw / 2 - 1, cy + th * 0.1, cx - tw / 2 + 3, cy - th * 0.1, cx - tw / 2 - 1, cy - th * 0.3],
        { fill: '#f0cc92', stroke: K, 'stroke-width': 1.5, opacity: 0.88, 'stroke-linejoin': 'round' }),
      path(`M${cx - tw * 0.3} ${cy - th * 0.2}l${tw * 0.25} ${th * 0.3}M${cx + tw * 0.05} ${cy - th * 0.3}l${tw * 0.2} ${th * 0.5}`, ink(1, { stroke: '#fbe6c0' })));
  out += tape(1510, 716, 104, 36, -21, 3) + tape(1912, 986, 108, 38, -22, 4);
  return g({ transform: 'rotate(-4.6 1717 842)' }, out);
}

function journal(): string {
  let out = rect(1408, 101, 592, 1032, { rx: 30, fill: '#7d2c1c', opacity: 0.5 });
  out += rect(1404, 95, 592, 1032, { rx: 30, fill: LEATHER, stroke: LEATHER_DARK, 'stroke-width': 4 });
  out += rect(1410, 101, 580, 1020, { rx: 26, fill: 'none', stroke: LEATHER_DARK, 'stroke-width': 1.5, 'stroke-dasharray': '2 7', opacity: 0.7 });
  // The stack of pages under the open one.
  out += rect(1398, 100, 14, 1022, { fill: '#653320', stroke: K, 'stroke-width': 1.6 });
  out += path('M1404 130V1090', ink(1.2, { opacity: 0.5, 'stroke-dasharray': '30 14' }));
  out += rect(1424, 110, 560, 1008, { rx: 32, fill: '#d9ae78', stroke: K, 'stroke-width': 1.8 });
  out += rect(1422, 108, 560, 1008, { rx: 32, fill: '#e9c692', stroke: K, 'stroke-width': 1.2 });
  out += rect(1420, 106, 562, 1008, { rx: 32, fill: PAGE_EDGE, stroke: K, 'stroke-width': 1.6 });
  out += rect(1417, 103, 560, 1006, { rx: 32, fill: '#efcd9c', stroke: K, 'stroke-width': 1.4 });
  out += rect(1414, 100, 558, 1004, { rx: 32, fill: PAGE, stroke: K, 'stroke-width': 2.4 });
  out += rect(1431, 116, 526, 974, { rx: 22, fill: 'none', stroke: K, 'stroke-width': 1.2, opacity: 0.7, 'stroke-dasharray': '34 7 5 7' });
  out += path('M1440 150q20 -20 60 -22q-30 14 -40 40ZM1880 1020q40 10 66 44q-40 -10 -66 -44ZM1436 900q10 40 8 90q-12 -40 -8 -90Z', { fill: '#efcb9a', opacity: 0.5 });
  out += poly([1930, 1104, 1972, 1062, 1972, 1080, 1950, 1104], { fill: '#fdebcc', stroke: K, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
  out += poly([1948, 100, 1972, 126, 1966, 104], { fill: '#fdebcc', stroke: K, 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
  // Ruled lines, broken where the name plate sits.
  let d = '';
  for (const y of RULES_Y) d += y === 207 ? `M1468 ${y}H1556M1866 ${y}H1944` : `M1468 ${y}H1944`;
  out += path(d, { fill: 'none', stroke: RULED, 'stroke-width': 1.5 });
  out += ring(256) + ring(508) + ring(1008);
  out += plaque(1567, 142, 289, 55, 'JOURNAL', { size: 31, seed: 6 });
  // The entries, in the rider's own hand.
  const hand: Face = { ...FACES.italic, weight: 12.5 };
  const bold: Face = { ...FACES.italicBold, weight: 15 };
  out += fitText('Job:', 1497, 1562, 262, 23, bold);
  out += fitText('Recover stolen stock —', 1578, 1929, 262, 23, hand);
  out += fitText('3 horses, Bar-T Ranch.', 1497, 1861, 310.5, 23, hand);
  out += fitText('Clue:', 1498, 1569, 401, 23, hand);
  out += fitText('paint-horse tracks', 1594, 1886, 401, 23, hand);
  out += fitText('heading north from', 1498, 1819, 447, 23, hand);
  out += fitText('Gallows Creek.', 1498, 1737, 491, 23, hand);
  out += telegram();
  return out;
}

export function render(): string {
  return svgDoc([
    rect(0, 0, 2000, 1131, { fill: BG }),
    rect(0, 1108, 2000, 23, { fill: BG_DARK }),
    mapSheet(),
    journal(),
    logoPlaque(),
    compass(),
    plaque(1478, 18, 500, 58, 'THE MAP AND JOURNAL', { size: 31, stars: false, seed: 4 }),
  ]);
}
