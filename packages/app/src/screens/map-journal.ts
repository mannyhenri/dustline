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
const PLAIN = '#fdb950';
const PLAIN_LIGHT = '#fec65c';
const PLAIN_SHADE = '#f7a44c';
const MESA_LIT = '#f58a50';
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
const PINE = '#6c7544';
const PINE_DARK = '#3d4832';
const TRUNK = '#6a4530';
const WATER = '#8fb1c6';
const WATER_LIGHT = '#e4ece6';
const LAKE = '#8cb1cc';
const LEATHER = '#7a4d30';
const LEATHER_DARK = '#4f2f20';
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
  463, 985, 485, 969, 511, 954, 538, 931, 577, 927, 623, 931, 652, 920, 664, 898, 700, 885, 758, 896, 815, 911, 865, 919,
  892, 938, 915, 954, 913, 962, 885, 971, 846, 981, 796, 985, 758, 1000, 738, 1011, 700, 1021, 669, 1027, 635, 1042,
  611, 1040, 577, 1023, 538, 1008, 500, 996, 473, 989,
];

const RAIL = curve([
  20, 884, 100, 878, 170, 856, 230, 836, 290, 828, 380, 827, 480, 826, 540, 802, 590, 778, 640, 768, 700, 768, 760, 768,
  830, 760, 880, 722, 930, 688, 990, 673, 1060, 672, 1128, 658, 1200, 664, 1258, 642, 1310, 602, 1390, 538,
], 4);

/** The far country along the top-left: lilac sky, purple hills and two red buttes. */
function farCountry(): string {
  let out = rect(20, 110, 760, 100, { fill: FAR_SKY });
  out += poly([150, 122, 330, 128, 420, 150, 520, 170, 640, 176, 700, 190, 150, 190], { fill: '#bfb1c8' });
  out += poly([200, 150, 290, 142, 350, 160, 400, 172, 450, 180, 640, 184, 640, 196, 200, 196], { fill: FAR_HILL });
  out += poly(rough([20, 192, 300, 186, 420, 196, 520, 190, 620, 198, 620, 240, 20, 240], 3, 77, 16, true), { fill: PLAIN });
  out += poly([32, 122, 180, 126, 300, 150, 380, 180, 32, 180], { fill: '#e79a5c' });
  // The buttes.
  out += poly([345, 192, 395, 168, 432, 160, 440, 135, 508, 134, 518, 160, 532, 150, 537, 128, 558, 128, 566, 156, 600, 176, 640, 192], { fill: FAR_MESA });
  out += poly([490, 135, 508, 134, 518, 160, 532, 150, 537, 128, 545, 128, 548, 160, 600, 184, 640, 192, 520, 192, 500, 165], { fill: FAR_MESA_SHADE, opacity: 0.75 });
  out += polyline([395, 168, 432, 160, 440, 135, 508, 134, 518, 160, 532, 150, 537, 128, 558, 128, 566, 156, 600, 176], ink(1.4));
  out += path('M452 137L450 158M470 136L470 160M488 136L490 158M545 130L546 152', ink(1, { opacity: 0.6 }));
  out += polyline([200, 150, 290, 142, 350, 160, 400, 176], ink(1.2, { opacity: 0.7 }));
  return out;
}

/** A snow-capped mountain: lit left face, hatched right face. */
function mountain(px: number, py: number, lx: number, rx: number, by: number, seed: number, snow = 0.45, body = MTN): string {
  const r = rng(seed);
  const kx = lx + (px - lx) * 0.55 + (r() - 0.5) * 10, ky = py + (by - py) * 0.5 + (r() - 0.5) * 8;
  let out = poly([lx, by, kx, ky, px, py, rx, by], { fill: body });
  out += poly([px, py, rx, by, px + (rx - px) * 0.18, by, px - 3, py + (by - py) * 0.45], { fill: MTN_SHADE });
  if (snow > 0) {
    const s = snow;
    const l = [px + (kx - px) * s * 1.6, py + (ky - py) * s * 1.6];
    const rr = [px + (rx - px) * s * 0.75, py + (by - py) * s * 0.75];
    const cap = [px, py, l[0]!, l[1]!];
    const teeth = 5;
    for (let i = 1; i < teeth; i++) {
      const t = i / teeth;
      cap.push(l[0]! + (rr[0]! - l[0]!) * t, l[1]! + (rr[1]! - l[1]!) * t + (i % 2 ? -1 : 1) * (by - py) * 0.07 * (0.6 + r()));
    }
    cap.push(rr[0]!, rr[1]!);
    out += poly(cap, { fill: SNOW });
    out += poly([px, py, rr[0]!, rr[1]!, px + (rr[0]! - px) * 0.35, rr[1]! - 2, px - 2, py + (rr[1]! - py) * 0.7], { fill: SNOW_SHADE });
  }
  // Hatching down the shaded face.
  let d = '';
  const hatch = Math.max(4, Math.round((rx - px) / 11));
  for (let i = 1; i < hatch; i++) {
    const t = i / hatch;
    const x = px + (rx - px) * t, y = py + (by - py) * t;
    const len = (by - y) * (0.35 + r() * 0.3);
    d += `M${n(x - 2)} ${n(y + 5)}L${n(x - 2 - len * 0.45)} ${n(y + 5 + len)}`;
  }
  out += path(d, ink(1, { opacity: 0.55 }));
  out += polyline([lx, by, kx, ky, px, py, rx, by], ink(1.8));
  out += line(px, py, px - 3, py + (by - py) * 0.45, ink(1, { opacity: 0.6 }));
  return out;
}

function mountains(): string {
  let out = rect(740, 110, 650, 170, { fill: '#fbdcae' });
  out += poly(rough([596, 110, 640, 124, 622, 140, 668, 150, 700, 172, 760, 190, 760, 110], 3, 81, 10, true), { fill: '#fbdcae' });
  // Loose blue cloud marks in the sky.
  out += path('M870 128l8 -4l5 5l9 -3M1020 126l10 2l6 -5M1150 128l9 -3l6 4M1210 140l10 -4l8 4l7 -6M760 150l8 -3l5 4', ink(2, { stroke: '#7f93b8' }));
  // The far range, bluer and smaller.
  out += mountain(631, 136, 560, 700, 215, 1, 0.5, '#c2b2c2');
  out += mountain(700, 140, 640, 780, 220, 2, 0.5, '#c2b2c2');
  out += mountain(735, 168, 680, 800, 230, 3, 0.5, '#bcaec4');
  out += mountain(1238, 159, 1180, 1320, 215, 4, 0.6, '#a9a6c8');
  out += mountain(1292, 172, 1250, 1345, 210, 5, 0.5, '#a9a6c8');
  // The main range.
  out += mountain(846, 138, 720, 960, 262, 6, 0.42);
  out += mountain(969, 146, 880, 1060, 262, 7, 0.4);
  out += mountain(1133, 138, 1060, 1250, 255, 8, 0.42);
  out += mountain(1061, 125, 930, 1200, 268, 9, 0.45);
  // Bare foothills in front.
  out += mountain(660, 195, 560, 760, 262, 10, 0, '#b3a0a8');
  out += mountain(935, 196, 800, 1040, 275, 11, 0, '#c4a78f');
  out += mountain(1167, 205, 1080, 1260, 262, 12, 0, '#d2b092');
  out += mountain(1262, 196, 1215, 1330, 230, 13, 0, '#c4a78f');
  // The plain laps up against the feet of the range.
  out += poly(rough([560, 262, 700, 256, 800, 268, 900, 260, 1000, 270, 1100, 258, 1180, 262, 1230, 232, 1350, 222, 1350, 310, 560, 310], 4, 83, 14, true), { fill: PLAIN_LIGHT });
  return out;
}

interface Mesa { x: number; y: number; w: number; h: number; d: number; seed: number; shade?: number }

/** A flat-topped mesa seen from above and in front: sunlit top, cracked cliff, talus below. */
function mesa(m: Mesa): string {
  const { x, y, w, h } = m;
  const d = Math.min(m.d, w * 0.17);
  const r = rng(m.seed * 131 + 7);
  const j = (a: number) => (r() - 0.5) * 2 * a;
  const steps = Math.max(4, Math.round(w / 22));
  // The front rim, bowed and broken into bays.
  const rim: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    rim.push(x + w * t + (i && i < steps ? j(3) : 0), y + Math.sin(t * Math.PI) * Math.min(10, w * 0.05) + j(2.5));
  }
  // The foot of the cliff.
  const foot: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    foot.push(x - w * 0.12 + w * 1.24 * t + j(3), y + h + Math.sin(t * Math.PI) * Math.min(12, w * 0.06) + j(3));
  }
  const back: number[] = [];
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    back.push(x + w * t + j(3), y - d * Math.sin(t * Math.PI) ** 0.35 + j(2));
  }
  const skirtH = h * 0.42 + 8;
  const skirt = [x - w * 0.05, y + h - 4, x - w * 0.16, y + h + skirtH * 0.6, x + w * 0.1, y + h + skirtH, x + w * 0.6, y + h + skirtH * 1.05,
    x + w * 1.22, y + h + skirtH * 0.8, x + w * 1.05, y + h - 4];
  let out = poly(skirt, { fill: MESA_SKIRT });
  out += poly([x + w * 0.6, y + h, x + w * 1.05, y + h - 4, x + w * 1.22, y + h + skirtH * 0.8, x + w * 0.6, y + h + skirtH * 1.05], { fill: MESA_SIDE, opacity: 0.55 });
  // A low ledge half way down the talus.
  const ledge = rough([x - w * 0.1, y + h + skirtH * 0.42, x + w * 0.3, y + h + skirtH * 0.55, x + w * 0.7, y + h + skirtH * 0.55, x + w * 1.13, y + h + skirtH * 0.4], 2, m.seed + 50, 12);
  out += polyline(ledge, ink(1.2, { opacity: 0.6 }));
  // Dashed hatching on the talus.
  let hd = '';
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const fx = x + w * t, fy = y + h + 6 + r() * 4;
    hd += `M${n(fx)} ${n(fy)}l${n(-6 - r() * 5)} ${n(skirtH * (0.35 + r() * 0.3))}`;
  }
  out += path(hd, ink(1, { opacity: 0.45, 'stroke-dasharray': '5 4' }));
  out += polyline([skirt[2]!, skirt[3]!, skirt[4]!, skirt[5]!, skirt[6]!, skirt[7]!, skirt[8]!, skirt[9]!], ink(1.2, { opacity: 0.55 }));
  // The cliff, with a shaded end.
  out += poly([...rim, ...reversed(foot)], { fill: MESA_LIT });
  const cut = Math.min(0.9, (m.shade ?? 0.7) + 0.1);
  const ci = Math.round(steps * cut);
  out += poly([...rim.slice(ci * 2), ...reversed(foot.slice(ci * 2))], { fill: MESA_SHADOW });
  if (ci > 1) {
    const a = Math.max(0, ci - 2);
    out += poly([rim[a * 2]!, rim[a * 2 + 1]!, rim[ci * 2]!, rim[ci * 2 + 1]!, foot[ci * 2]!, foot[ci * 2 + 1]!, foot[a * 2]! + 4, foot[a * 2 + 1]!], { fill: MESA_SIDE });
  }
  // Cracks and crevices.
  let cracks = '', dark = '';
  for (let i = 1; i < steps; i++) {
    const rx = rim[i * 2]!, ry = rim[i * 2 + 1]!, fx = foot[i * 2]!, fy = foot[i * 2 + 1]!;
    const depth = 0.55 + r() * 0.45;
    cracks += `M${n(rx)} ${n(ry)}L${n(rx + (fx - rx) * depth + j(2))} ${n(ry + (fy - ry) * depth)}`;
    if (r() < 0.45 && i < ci) dark += `M${n(rx)} ${n(ry)}L${n(rx + 5 + r() * 4)} ${n(ry + 1)}L${n(rx + (fx - rx) * 0.8 + 2)} ${n(ry + (fy - ry) * (0.6 + r() * 0.3))}Z`;
  }
  out += path(dark, { fill: MESA_SHADOW, opacity: 0.85 });
  out += path(cracks, ink(1.2, { opacity: 0.75 }));
  out += polyline(aside(rim, () => h * 0.45), ink(1, { opacity: 0.5, 'stroke-dasharray': '7 5' }));
  out += polyline(foot, ink(1.6));
  out += line(rim[0]!, rim[1]!, foot[0]!, foot[1]!, ink(2));
  out += line(rim[steps * 2]!, rim[steps * 2 + 1]!, foot[steps * 2]!, foot[steps * 2 + 1]!, ink(2));
  // The top.
  out += poly([...rim, ...back], { fill: PLAIN_LIGHT, stroke: K, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  return out;
}

const MESAS: Mesa[] = [
  { x: 16, y: 168, w: 168, h: 50, d: 22, seed: 1, shade: 0.78 },
  { x: 196, y: 208, w: 92, h: 22, d: 10, seed: 2 },
  { x: 14, y: 268, w: 190, h: 98, d: 62, seed: 3, shade: 0.62 },
  { x: 128, y: 352, w: 176, h: 40, d: 34, seed: 4, shade: 0.8 },
  { x: 288, y: 455, w: 84, h: 74, d: 14, seed: 5, shade: 0.55 },
  { x: 415, y: 460, w: 55, h: 28, d: 10, seed: 6 },
  { x: 16, y: 495, w: 244, h: 96, d: 40, seed: 7, shade: 0.72 },
  { x: 188, y: 560, w: 158, h: 78, d: 22, seed: 8, shade: 0.66 },
  { x: 14, y: 650, w: 216, h: 72, d: 26, seed: 9, shade: 0.7 },
  { x: 230, y: 682, w: 36, h: 28, d: 6, seed: 10 },
  { x: 208, y: 876, w: 62, h: 58, d: 10, seed: 11, shade: 0.6 },
  { x: 184, y: 890, w: 26, h: 46, d: 5, seed: 12 },
  { x: 296, y: 925, w: 28, h: 32, d: 5, seed: 13 },
  { x: 14, y: 930, w: 140, h: 82, d: 20, seed: 14, shade: 0.5 },
  { x: 173, y: 996, w: 250, h: 24, d: 22, seed: 15, shade: 0.8 },
  { x: 290, y: 1058, w: 212, h: 22, d: 14, seed: 16, shade: 0.75 },
  { x: 20, y: 1040, w: 150, h: 40, d: 12, seed: 17 },
  { x: 606, y: 806, w: 66, h: 20, d: 10, seed: 21, shade: 0.6 },
  { x: 636, y: 826, w: 40, h: 14, d: 6, seed: 22, shade: 0.6 },
];

/** Orange slopes and shadows that tie the mesas into canyon country. */
function slopes(): string {
  let out = '';
  out += poly([20, 150, 200, 158, 300, 222, 330, 250, 250, 262, 330, 352, 400, 392, 300, 408, 20, 400], { fill: PLAIN_SHADE });
  out += poly([20, 440, 280, 440, 400, 452, 480, 500, 440, 540, 380, 560, 400, 640, 300, 660, 280, 730, 20, 740], { fill: PLAIN_SHADE });
  out += poly([20, 900, 150, 905, 190, 950, 340, 962, 440, 1000, 520, 1050, 560, 1100, 20, 1100], { fill: MESA_SKIRT });
  out += poly([20, 215, 190, 215, 250, 240, 20, 250], { fill: MESA_SKIRT });
  // The river canyon by the bridge.
  out += poly([722, 636, 752, 640, 766, 664, 760, 690, 748, 700, 752, 668], { fill: MESA_LIT, stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
  out += poly([716, 776, 742, 778, 752, 800, 736, 822, 722, 812], { fill: MESA_LIT, stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
  return out;
}

/** The green country under the pines. */
function meadows(): string {
  let out = '';
  out += poly(rough([410, 222, 470, 190, 560, 180, 640, 220, 760, 250, 840, 262, 900, 270, 880, 300, 850, 340,
    800, 356, 700, 400, 640, 440, 560, 452, 520, 420, 440, 420, 400, 380, 470, 330, 440, 270], 5, 31, 18, true), { fill: MEADOW });
  out += poly(rough([780, 400, 900, 370, 1060, 380, 1180, 390, 1150, 440, 1100, 470, 1020, 500, 960, 560, 880, 600, 800, 590, 760, 520, 800, 470], 5, 32, 18, true), { fill: MEADOW });
  out += poly(rough([500, 250, 640, 250, 760, 290, 820, 330, 700, 360, 560, 340, 480, 300], 5, 33, 18, true), { fill: MEADOW_DARK, opacity: 0.6 });
  out += poly(rough([840, 420, 1000, 410, 1060, 450, 960, 500, 860, 500], 5, 34, 18, true), { fill: MEADOW_DARK, opacity: 0.55 });
  out += poly(rough([760, 800, 860, 790, 880, 840, 800, 870, 740, 850], 4, 35, 16, true), { fill: MEADOW, opacity: 0.8 });
  out += poly(rough([590, 650, 700, 645, 720, 690, 620, 700], 4, 36, 16, true), { fill: MEADOW, opacity: 0.7 });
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
  out += poly(ribbon(RIVER, (t) => riverWidth(t) + 9), { fill: PLAIN_LIGHT, opacity: 0.8 });
  out += poly(curve([...LAKE_SHAPE, LAKE_SHAPE[0]!, LAKE_SHAPE[1]!], 6), { fill: LAKE, stroke: K, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += poly(band, { fill: WATER, stroke: K, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
  // The mouth: water runs into the lake without a line across it.
  out += poly([650, 900, 700, 890, 712, 915, 690, 928, 655, 924], { fill: LAKE });
  out += poly(ribbon(RIVER.slice(-60), (t) => riverWidth(0.9 + t * 0.1) - 3), { fill: WATER });
  // Light running down the stream.
  out += polyline(aside(RIVER, (t) => riverWidth(t) * 0.22), ink(2, { stroke: WATER_LIGHT, 'stroke-dasharray': '16 9' }));
  out += polyline(aside(RIVER, (t) => -riverWidth(t) * 0.24), ink(1.6, { stroke: WATER_LIGHT, 'stroke-dasharray': '10 14', 'stroke-dashoffset': 8 }));
  // Shoreline and ripples on the lake.
  out += polyline([478, 984, 512, 958, 542, 937, 578, 933, 622, 937, 650, 928], ink(2.5, { stroke: WATER_LIGHT }));
  out += polyline([720, 896, 760, 903, 814, 917, 862, 925, 888, 942, 904, 956], ink(2.5, { stroke: WATER_LIGHT }));
  out += path('M560 968h46M640 955h60M700 975h70M610 1000h52M760 950h64M820 965h46M560 1002h30M690 998h36M740 936h40M596 946h20', ink(2, { stroke: WATER_LIGHT, opacity: 0.8 }));
  out += ellipse(575, 946, 13, 5, { fill: MEADOW, stroke: K, 'stroke-width': 1.3 });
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
  let out = polyline(RAIL, ink(13, { stroke: PARCH, opacity: 0.9 }));
  // Ties.
  const a = aside(RAIL, () => 6.5), b = aside(RAIL, () => -6.5);
  let d = '';
  for (let i = 1; i < RAIL.length / 2; i += 4) d += `M${n(a[i * 2]!)} ${n(a[i * 2 + 1]!)}L${n(b[i * 2]!)} ${n(b[i * 2 + 1]!)}`;
  out += path(d, ink(3, { 'stroke-linecap': 'butt' }));
  out += polyline(aside(RAIL, () => 3), ink(1.8));
  out += polyline(aside(RAIL, () => -3), ink(1.8));
  return out;
}

/** The trestle bridge that carries the railway over the river. */
function bridge(): string {
  const x0 = 640, x1 = 762, y = 768;
  let out = '';
  let d = '';
  for (let x = x0 + 10; x < x1; x += 20) d += `M${n(x)} ${y + 6}L${n(x)} ${y + 34}`;
  for (let x = x0 + 10; x < x1 - 20; x += 20) d += `M${n(x)} ${y + 8}L${n(x + 20)} ${y + 30}M${n(x + 20)} ${y + 8}L${n(x)} ${y + 30}`;
  out += path(d, ink(3.4));
  out += path(d, ink(1.6, { stroke: WOOD }));
  out += rect(x0, y + 3, x1 - x0, 6, { fill: WOOD, stroke: K, 'stroke-width': 1.8 });
  return out;
}

/** A map pine: a toothed green cone with a dark side. */
function mapPine(x: number, y: number, h: number, seed: number): string {
  const r = rng(seed);
  const w = h * 0.34;
  const tiers = 4;
  const left: number[] = [], right: number[] = [];
  const top = y - h, base = y - h * 0.1;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const yy = base - (base - top) * t;
    const wi = w * (1 - t * 0.82) * (0.85 + r() * 0.3);
    left.push(x - wi, yy, x - wi * 0.5, yy - ((base - top) / tiers) * 0.95);
    right.push(x + wi * 0.5, yy - ((base - top) / tiers) * 0.95, x + wi, yy);
  }
  const rightDown: number[] = [];
  for (let i = right.length - 4; i >= 0; i -= 4) rightDown.push(right[i]!, right[i + 1]!, right[i + 2]!, right[i + 3]!);
  let out = rect(x - h * 0.025, y - h * 0.12, h * 0.05, h * 0.12, { fill: TRUNK });
  out += poly([...left, x, top, ...rightDown], { fill: PINE, stroke: K, 'stroke-width': 1, 'stroke-linejoin': 'round' });
  out += poly([x, top, ...rightDown, x + w * 0.1, base], { fill: PINE_DARK, opacity: 0.8 });
  return out;
}

/** Pine stands as [centre x, centre y, half width, half height, count, tree height]. */
const STANDS: number[][] = [
  [520, 238, 105, 42, 34, 50], [650, 268, 120, 50, 40, 54], [770, 300, 80, 50, 26, 54], [860, 268, 50, 26, 8, 42],
  [596, 380, 56, 48, 12, 50], [470, 402, 66, 34, 11, 48], [560, 478, 30, 22, 4, 42],
  [180, 418, 150, 20, 15, 46], [300, 440, 40, 12, 3, 36],
  [900, 420, 110, 52, 30, 52], [1010, 440, 60, 40, 10, 50], [1130, 404, 52, 34, 8, 54], [836, 506, 72, 50, 12, 50],
  [910, 562, 50, 24, 5, 46], [842, 622, 30, 14, 3, 42], [944, 636, 36, 14, 4, 44],
  [652, 672, 48, 24, 7, 50], [420, 690, 40, 16, 4, 40], [284, 650, 46, 16, 5, 38], [780, 688, 20, 14, 2, 40],
  [62, 836, 30, 16, 4, 44], [986, 744, 44, 32, 5, 52], [800, 826, 80, 44, 14, 54], [600, 884, 46, 22, 6, 44],
  [440, 912, 70, 26, 9, 46], [884, 930, 50, 20, 4, 40], [800, 1000, 50, 14, 5, 40], [562, 1040, 56, 18, 6, 40],
  [940, 870, 24, 14, 2, 40], [300, 280, 30, 14, 2, 36],
];

/** Places where no tree may stand: town plates and drawings, water, the rose. */
const CLEAR: number[][] = [
  [240, 220, 405, 335], [945, 232, 1120, 365], [550, 480, 790, 600], [1030, 540, 1260, 665], [270, 720, 480, 860],
  [620, 345, 690, 380],
];

function pines(): string {
  const r = rng(909);
  const trees: number[][] = [];
  for (const [cx, cy, rx, ry, count, h] of STANDS as [number, number, number, number, number, number][]) {
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2, k = Math.sqrt(r());
      const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
      const hh = h * (0.62 + r() * 0.36);
      if (CLEAR.some(([x0, y0, x1, y1]) => x > x0! && x < x1! && y > y0! && y < y1! + hh * 0.5)) continue;
      trees.push([x, y, hh, Math.floor(r() * 1e6)]);
    }
  }
  trees.sort((a, b) => a[1]! - b[1]!);
  return trees.map(([x, y, h, s]) => mapPine(x!, y!, h!, s!)).join('');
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

/** A small building seen from the front: walls, a pitched roof, door and windows. */
function house(x: number, y: number, w: number, h: number, roof = ROOF, wall = WALL): string {
  const wy = y - h * 0.52;
  let out = rect(x, wy, w, h * 0.52, { fill: wall, stroke: K, 'stroke-width': 1.4 });
  out += poly([x - 2.5, wy, x + w * 0.14, y - h, x + w * 0.86, y - h, x + w + 2.5, wy], { fill: roof, stroke: K, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
  let d = '';
  const count = Math.max(2, Math.round(w / 9));
  for (let i = 0; i < count; i++) {
    const wx = x + (w / count) * (i + 0.5);
    d += `M${n(wx - 1.6)} ${n(wy + h * 0.12)}h3.2v${n(h * 0.22)}h-3.2Z`;
  }
  out += path(d, { fill: K });
  out += path(`M${n(x + w * 0.2)} ${n(y - h * 0.8)}L${n(x + w * 0.8)} ${n(y - h * 0.8)}`, ink(0.8, { opacity: 0.5 }));
  return out;
}

/** A water tank on a braced stand. */
function waterTower(x: number, y: number, s: number): string {
  const top = y - s * 2.6;
  let out = path(`M${n(x - s * 0.42)} ${n(top + s)}L${n(x - s * 0.62)} ${n(y)}M${n(x + s * 0.42)} ${n(top + s)}L${n(x + s * 0.62)} ${n(y)}`
    + `M${n(x - s * 0.46)} ${n(top + s * 1.2)}L${n(x + s * 0.56)} ${n(y - s * 0.4)}M${n(x + s * 0.46)} ${n(top + s * 1.2)}L${n(x - s * 0.56)} ${n(y - s * 0.4)}`
    + `M${n(x - s * 0.52)} ${n(y - s * 0.8)}L${n(x + s * 0.52)} ${n(y - s * 0.8)}M${n(x)} ${n(top + s)}L${n(x)} ${n(y)}`, ink(1.5));
  out += rect(x - s * 0.5, top + s * 0.18, s, s * 0.85, { fill: WOOD, stroke: K, 'stroke-width': 1.4 });
  out += path(`M${n(x - s * 0.5)} ${n(top + s * 0.45)}h${n(s)}M${n(x - s * 0.5)} ${n(top + s * 0.75)}h${n(s)}`, ink(0.9));
  out += poly([x - s * 0.58, top + s * 0.18, x, top - s * 0.12, x + s * 0.58, top + s * 0.18], { fill: '#6b4a3a', stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
  return out;
}

/** The fan of a wind pump. */
function fan(x: number, y: number, rad: number): string {
  let d = '';
  const blades = 12;
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2, b = a + (Math.PI * 2) / blades * 0.6;
    d += `M${n(x + Math.cos(a) * rad * 0.25)} ${n(y + Math.sin(a) * rad * 0.25)}L${n(x + Math.cos(a) * rad)} ${n(y + Math.sin(a) * rad)}`
      + `L${n(x + Math.cos(b) * rad)} ${n(y + Math.sin(b) * rad)}L${n(x + Math.cos(b) * rad * 0.25)} ${n(y + Math.sin(b) * rad * 0.25)}Z`;
  }
  return path(d, { fill: '#c9803f', stroke: K, 'stroke-width': 1.1, 'stroke-linejoin': 'round' }) + circle(x, y, rad * 0.14, { fill: K });
}

/** A wind pump on a lattice tower. */
function windmill(x: number, y: number, h: number, rad: number): string {
  const top = y - h;
  let d = `M${n(x - h * 0.2)} ${n(y)}L${n(x)} ${n(top)}L${n(x + h * 0.2)} ${n(y)}`;
  for (let i = 1; i < 4; i++) {
    const t = i / 4, w = h * 0.2 * t, yy = top + h * t;
    d += `M${n(x - w)} ${n(yy)}L${n(x + w)} ${n(yy)}L${n(x - w * 1.3)} ${n(Math.min(y, yy + h * 0.25))}`;
  }
  return path(d, ink(1.4)) + fan(x, top, rad);
}

function towns(): string {
  let out = '';
  // Dry Fork.
  out += ellipse(378, 286, 34, 7, { fill: MEADOW_DARK });
  out += waterTower(377, 284, 21);
  out += house(262, 284, 40, 26, ROOF) + house(318, 284, 42, 25, ROOF_GREY, '#f6dfc0') + house(298, 284, 24, 30, '#c79a6a', '#fbe3bd');
  out += line(250, 284, 392, 284, ink(1.4));
  // Corvallis.
  out += boulder(952, 316, 32, 20, MEADOW_DARK) + boulder(1100, 316, 28, 16, MEADOW_DARK);
  out += house(968, 316, 34, 30, ROOF, '#c98a5a') + house(998, 316, 28, 20, ROOF, '#d79a66');
  out += house(1042, 316, 44, 28, ROOF_BLUE, '#fbe6c4');
  out += rect(1025, 270, 18, 46, { fill: '#fdf0d6', stroke: K, 'stroke-width': 1.4 });
  out += poly([1022, 271, 1034, 238, 1046, 271], { fill: ROOF_BLUE, stroke: K, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
  out += path('M1034 238V228M1030.5 232H1037.5', ink(1.5)) + path('M1032 280h4v9h-4ZM1031 304h6v12h-6Z', { fill: K });
  out += line(955, 316, 1105, 316, ink(1.4));
  // Gallows Creek.
  out += fan(680, 484, 14) + line(680, 484, 680, 512, ink(1.2));
  out += waterTower(733, 549, 19);
  out += house(585, 549, 56, 32, '#c9803f', '#f6d7a8') + house(664, 549, 44, 24, ROOF, '#f6d7a8');
  out += windmill(653, 549, 40, 9);
  out += line(575, 549, 760, 549, ink(1.4));
  // Silver Bend: the mine.
  out += poly([1176, 612, 1200, 590, 1218, 580, 1236, 592, 1256, 612], { fill: '#bfa58a', stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
  out += path('M1200 600l6 -4M1216 594l8 4M1228 604l8 -2M1206 606l6 0', ink(1, { opacity: 0.6 }));
  out += path('M1142 610L1160 552M1186 610L1168 552M1150 584h28M1146 598L1180 572M1182 598L1150 572M1164 552V610M1128 610L1158 558', ink(1.8));
  out += rect(1153, 541, 22, 12, { fill: WALL, stroke: K, 'stroke-width': 1.4 }) + circle(1164, 547, 3.5, { fill: 'none', stroke: K, 'stroke-width': 1.2 });
  out += house(1068, 610, 58, 36, '#d9c7a8', '#c9774a') + house(1112, 610, 34, 20, '#d9c7a8', '#c9774a');
  out += boulder(1046, 612, 34, 20, MEADOW_DARK);
  out += line(1040, 611, 1256, 611, ink(1.4));
  // Union Flats.
  out += windmill(340, 798, 54, 20);
  out += house(278, 798, 40, 20, '#cfcfd0', '#b9a9a0') + house(362, 798, 28, 22, ROOF, '#c98a5a') + house(388, 798, 56, 36, '#d59a5a', '#c98a5a');
  out += path('M266 798V788M454 798V788M266 792H280M444 792H456M318 792H332M348 792H362', ink(1.1));
  out += line(262, 798, 460, 798, ink(1.4));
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
const ROSE: Face = { ...FACES.italicBold, weight: 18 };

/** The compass rose and the scale of miles on the blank part of the sheet. */
function roseAndScale(): string {
  const cx = 1256.5, cy = 914.5;
  let out = circle(cx, cy, 56.5, ink(1.6));
  const point = (a: number, len: number, half: number, light: string, darkFill: string) => {
    const tx = cx + Math.cos(a) * len, ty = cy + Math.sin(a) * len;
    const lx = cx + Math.cos(a - Math.PI / 2) * half + Math.cos(a) * half, ly = cy + Math.sin(a - Math.PI / 2) * half + Math.sin(a) * half;
    const rx = cx + Math.cos(a + Math.PI / 2) * half + Math.cos(a) * half, ry = cy + Math.sin(a + Math.PI / 2) * half + Math.sin(a) * half;
    return poly([cx, cy, lx, ly, tx, ty], { fill: darkFill, stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' })
      + poly([cx, cy, rx, ry, tx, ty], { fill: light, stroke: K, 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
  };
  for (let i = 0; i < 4; i++) out += point(Math.PI / 4 + (i * Math.PI) / 2, 46, 7, '#f1c27c', '#7c3f28');
  for (let i = 0; i < 4; i++) out += point((i * Math.PI) / 2, i % 2 ? 67 : 71, 9, '#f6d08c', '#8a4528');
  out += text('N', cx, 841.5, 22, { face: ROSE, anchor: 'middle', fill: K });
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
  const sheet = rough([8, 97, 1400, 97, 1400, 1112, 8, 1112], 2.6, 5, 20, true);
  let out = poly(sheet, { fill: '#7d2c1c', opacity: 0.55, transform: 'translate(3 9)' });
  out += poly(sheet, { fill: MARGIN, stroke: K, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  const f = FRAME;
  const frame = rough([f.x0, f.y0, f.x1, f.y0, f.x1, f.y1, f.x0, f.y1], 1, 9, 40, true);
  out += `<clipPath id="mj-frame">${poly(frame)}</clipPath><clipPath id="mj-land">${path(LAND_D)}</clipPath>`;
  const land = [
    rect(0, 90, 1420, 1040, { fill: PLAIN }),
    farCountry(), mountains(), meadows(), slopes(), groundMarks(),
    [...MESAS].sort((a, b) => a.y + a.h - (b.y + b.h)).map(mesa).join(''),
    river(), trails(), bridge(), railway(), scatter(), pines(), towns(),
  ].join('');
  out += g({ 'clip-path': 'url(#mj-frame)' },
    rect(0, 90, 1420, 1040, { fill: PARCH }),
    g({ 'clip-path': 'url(#mj-land)' }, land),
    path(COAST_D, ink(2.2)),
    places(), markers(), roseAndScale());
  out += poly(frame, ink(2.2));
  // Small tears where the sheet has been handled.
  out += path('M36 126l18 -12l14 4M1372 126l-16 -10M1372 1082l-14 12l-10 -2M36 1082l12 10', ink(1.4, { opacity: 0.7 }));
  return out;
}

// ---------------------------------------------------------------------------------------------
// The journal.

const RULES_Y = [207, 276, 323, 365, 412, 459, 504, 542, 580, 618, 655, 693, 731, 791, 836, 869, 902, 938, 974, 1009, 1047];

/** One binder ring through the spine. */
function ring(y: number): string {
  return path(`M1400 ${y + 2}C1404 ${y - 9} 1436 ${y - 9} 1440 ${y + 1}C1436 ${y + 9} 1404 ${y + 9} 1400 ${y + 2}Z`, { fill: 'none', stroke: K, 'stroke-width': 8.5 })
    + path(`M1400 ${y + 2}C1404 ${y - 9} 1436 ${y - 9} 1440 ${y + 1}C1436 ${y + 9} 1404 ${y + 9} 1400 ${y + 2}Z`, { fill: 'none', stroke: '#b77744', 'stroke-width': 5 });
}

const TYPE: Face = { ...FACES.type, weight: 13, serifWeight: 9 };
const WIRE: Face = { ...FACES.slab, weight: 26, serif: 10, serifWeight: 16, gap: 24 };

/** The telegram taped to the page, set a few degrees off square. */
function telegram(): string {
  const x = 1491, y = 700, w = 452, h = 284;
  let out = paper(x, y, w, h, { fill: '#fbe0b2', seed: 21, notch: 6, rough: 1.8, shadow: 5, strokeWidth: 2 });
  out += rect(x + 6, y + 6, w - 12, h - 12, { fill: 'none', stroke: '#e9c08a', 'stroke-width': 6, opacity: 0.5 });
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
      poly(rough([cx - tw / 2, cy - th / 2, cx + tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2, cx - tw / 2, cy + th / 2], 1.6, seed, 9, true),
        { fill: '#f3cf94', stroke: K, 'stroke-width': 1.3, opacity: 0.9, 'stroke-linejoin': 'round' }),
      path(`M${cx - tw * 0.3} ${cy - th * 0.2}l${tw * 0.25} ${th * 0.3}M${cx + tw * 0.05} ${cy - th * 0.3}l${tw * 0.2} ${th * 0.5}`, ink(1, { stroke: '#fbe6c0' })));
  out += tape(1510, 716, 104, 36, -21, 3) + tape(1912, 986, 108, 38, -22, 4);
  return g({ transform: 'rotate(-4.6 1717 842)' }, out);
}

function journal(): string {
  let out = rect(1408, 101, 592, 1032, { rx: 30, fill: '#7d2c1c', opacity: 0.5 });
  out += rect(1404, 95, 592, 1032, { rx: 30, fill: LEATHER, stroke: LEATHER_DARK, 'stroke-width': 4 });
  out += rect(1410, 101, 580, 1020, { rx: 26, fill: 'none', stroke: LEATHER_DARK, 'stroke-width': 1.5, 'stroke-dasharray': '2 7', opacity: 0.7 });
  // The stack of pages under the open one.
  out += rect(1420, 106, 562, 1008, { rx: 32, fill: PAGE_EDGE, stroke: K, 'stroke-width': 1.6 });
  out += rect(1417, 103, 560, 1006, { rx: 32, fill: '#efcd9c', stroke: K, 'stroke-width': 1.4 });
  out += rect(1414, 100, 558, 1004, { rx: 32, fill: PAGE, stroke: K, 'stroke-width': 2.4 });
  out += rect(1431, 116, 526, 974, { rx: 22, fill: 'none', stroke: K, 'stroke-width': 1, opacity: 0.6 });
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
