// Boarding the train: the rider gallops along a canyon trestle beside the locomotive and reaches
// for the rail of the first car. Design: Same-art-direction-as-the-reference-exac10.png
import {
  EVENING, INK, PAPER, PAPER_LIGHT, circle, compass, dSmooth, ellipse, g, horsePanel, line, logoPlaque, n, objectiveCard,
  paper, path, pine, poly, rect, riderBack, ridge, rng, skyBands, svgDoc, text,
} from '@dustline/render';
import type { SkyPalette } from '@dustline/render';

const P: SkyPalette = EVENING;
const IRON = '#4f4650', IRON_LIT = '#6f6472', IRON_DARK = '#33262c';
const BRASS = '#f0a93c', BRASS_LIT = '#f9cf6a', BRASS_DARK = '#b9742c';
const RED_LIT = '#d0563e', RED_MID = '#a83a36', RED_DARK = '#7a2c30';
const WOOD_LIT = '#e3a468', WOOD = '#c27e48', WOOD_SIDE = '#9a5a3a', WOOD_DARK = '#643a2c';
const SMOKE_SHADE = '#7d6184';

/** Path data for a full circle. */
function dCircle(cx: number, cy: number, r: number): string {
  return `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
}

/** Scalloped heaps along a flat base: the lit part of a cloud. */
function heaps(x: number, y: number, w: number, h: number, seed: number, fill: string, flat = true): string {
  const r = rng(seed * 577 + 19);
  const count = Math.max(3, Math.round(w / (h * 0.62)));
  let d = '';
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const env = 0.35 + 0.65 * Math.sin(Math.PI * t);
    const rad = h * (0.36 + r() * 0.2) * env;
    d += dCircle(x + w * t + (r() - 0.5) * w * 0.04, y - rad * (flat ? 0.78 : 0.3), rad);
  }
  if (flat) d += `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w * 0.9)} ${n(y - h * 0.25)}L${n(x + w * 0.1)} ${n(y - h * 0.25)}Z`;
  const body = path(d, { fill });
  if (!flat) return body;
  const c = `tr-h${seed}`;
  return `<clipPath id="${c}"><rect x="${n(x - h)}" y="${n(y - h * 2)}" width="${n(w + 2 * h)}" height="${n(h * 2)}"/></clipPath>`
    + g({ 'clip-path': `url(#${c})` }, body);
}

/** A small flat-bottomed cloud with a purple streak beneath. */
function wisp(x: number, y: number, w: number, h: number, seed: number): string {
  return path(dSmooth([x - w * 0.1, y + h * 0.1, x + w * 0.3, y - h * 0.1, x + w * 0.9, y - h * 0.06, x + w * 1.14, y + h * 0.16, x + w * 0.6, y + h * 0.3, x + w * 0.1, y + h * 0.28], true), { fill: P.cloudShade })
    + heaps(x, y, w, h, seed, P.cloudLit)
    + poly([x - w * 0.08, y - 1, x + w * 1.05, y - 1, x + w * 0.9, y + h * 0.1, x + w * 0.1, y + h * 0.08], { fill: P.cloudLit });
}

function sky(): string {
  let out = skyBands(P);
  out += wisp(40, 190, 230, 50, 1) + wisp(10, 318, 170, 46, 2) + wisp(1580, 344, 200, 44, 3) + wisp(1950, 352, 90, 20, 4);
  // the bank on the right
  out += path(dSmooth([1230, 236, 1330, 222, 1480, 200, 1640, 190, 1800, 196, 1850, 216, 1924, 240, 1800, 250, 1640, 258, 1560, 268, 1360, 268, 1250, 252], true), { fill: P.cloudShade });
  out += heaps(1390, 206, 270, 150, 5, P.cloudLit) + heaps(1250, 228, 190, 76, 6, P.cloudLit) + heaps(1600, 200, 230, 92, 7, P.cloudLit)
    + heaps(1160, 236, 130, 30, 8, P.cloudLit);
  out += poly([1150, 238, 1230, 226, 1500, 222, 1300, 238], { fill: P.cloudLit });
  out += path(dSmooth([1566, 150, 1580, 116, 1604, 104, 1628, 122, 1640, 150, 1610, 164, 1584, 162], true), { fill: P.cloudShade });
  out += path(dSmooth([1480, 216, 1600, 206, 1760, 206, 1840, 222, 1700, 232, 1560, 236], true), { fill: P.cloudShade });
  return out;
}

/** Billows strung along a path: `spine` is x, y, radius triples. */
function billows(spine: number[], fill: string, seed: number): string {
  const r = rng(seed * 419 + 3);
  let d = '';
  for (let i = 0; i < spine.length - 3; i += 3) {
    const x0 = spine[i]!, y0 = spine[i + 1]!, r0 = spine[i + 2]!, x1 = spine[i + 3]!, y1 = spine[i + 4]!, r1 = spine[i + 5]!;
    const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / ((r0 + r1) * 0.42)));
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const rad = (r0 + (r1 - r0) * t) * (0.82 + r() * 0.36);
      d += dCircle(x0 + (x1 - x0) * t + (r() - 0.5) * rad * 0.5, y0 + (y1 - y0) * t + (r() - 0.5) * rad * 0.6, rad);
    }
  }
  const m = spine.length;
  d += dCircle(spine[m - 3]!, spine[m - 2]!, spine[m - 1]!);
  return path(d, { fill });
}

/** The locomotive's smoke, rolling back over the train. */
function smoke(): string {
  return billows([420, 150, 40, 470, 150, 56, 560, 190, 62, 680, 232, 66, 800, 262, 66, 930, 290, 62, 1040, 286, 56, 1130, 300, 50,
    1210, 346, 40, 1270, 396, 28, 1316, 440, 16, 1336, 462, 8], SMOKE_SHADE, 1)
    + billows([470, 124, 44, 560, 118, 54, 660, 124, 58, 760, 150, 50, 850, 150, 54, 950, 138, 62, 1040, 160, 54, 1090, 214, 40], P.cloudLit, 2)
    + billows([1120, 262, 34, 1180, 296, 34, 1236, 340, 28, 1280, 386, 20, 1312, 426, 12], P.cloudLit, 3)
    + billows([640, 190, 30, 720, 214, 30], SMOKE_SHADE, 4) + billows([880, 214, 26, 960, 232, 30], SMOKE_SHADE, 5);
}

/** One wall of the canyon: a grassy cap, a lit face with a pale band, a shaded foot and cracks. */
function cliffBlock(x0: number, x1: number, top: number, base: number, seed: number, o: { cap?: boolean; trees?: number; shadeLeft?: number } = {}): string {
  const r = rng(seed * 263 + 7);
  const steps = Math.max(2, Math.round((x1 - x0) / 46));
  const rim: number[] = [];
  for (let i = 0; i <= steps; i++) rim.push(x0 + ((x1 - x0) * i) / steps, top + (r() - 0.5) * 14);
  const face = [...rim, x1 + 8, base, x0 - 8, base];
  let out = poly(face, { fill: P.rockLit, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  const h = base - top;
  const band = (k0: number, k1: number, fill: string, opacity = 1) => {
    const p: number[] = [];
    for (let i = 0; i <= steps; i++) p.push(rim[i * 2]!, rim[i * 2 + 1]! + h * k0);
    for (let i = steps; i >= 0; i--) p.push(rim[i * 2]! + (i === steps ? 4 : 0), rim[i * 2 + 1]! + h * k1 + (i % 2 ? 6 : -4));
    return poly(p, { fill, opacity });
  };
  out += band(0.16, 0.24, P.rockStripe, 0.9) + band(0.5, 1, P.rockSide) + band(0.8, 1, P.rockShadow, 0.7);
  let cracks = '', facets = '';
  for (let i = 0; i < steps; i++) {
    const x = rim[i * 2]! + (r() * 0.6 + 0.2) * ((x1 - x0) / steps);
    cracks += `M${n(x)} ${n(top + 8)}L${n(x + (r() - 0.5) * 8)} ${n(top + h * (0.4 + r() * 0.5))}`;
    if (i % 2 === seed % 2) {
      const xa = rim[i * 2]!, xb = rim[i * 2 + 2]!;
      facets += `M${n(xa + (xb - xa) * 0.55)} ${n(top + 6)}L${n(xb)} ${n(top + 6)}L${n(xb + 3)} ${n(base)}L${n(xa + (xb - xa) * 0.7)} ${n(base)}Z`;
    }
  }
  out += path(facets, { fill: P.rockShadow, opacity: 0.4 }) + path(cracks, { fill: 'none', stroke: P.rockShadow, 'stroke-width': 2, opacity: 0.8 });
  if (o.shadeLeft) out += poly([x0 - 8, base, x0, top + 4, x0 + o.shadeLeft, top + 6, x0 + o.shadeLeft * 0.7, base], { fill: P.shadow, opacity: 0.75 });
  if (o.cap !== false) {
    const cap: number[] = [];
    for (let i = 0; i <= steps; i++) cap.push(rim[i * 2]!, rim[i * 2 + 1]! + 7 + (i % 2) * 5);
    for (let i = steps; i >= 0; i--) cap.push(rim[i * 2]! + (i === 0 ? -6 : i === steps ? 6 : 0), rim[i * 2 + 1]! - 9 - (i % 3) * 3);
    out += path(dSmooth(cap, true), { fill: P.ground, stroke: INK, 'stroke-width': 1.2 });
    for (let i = 0; i < (o.trees ?? 0); i++) out += pine(x0 + (x1 - x0) * (0.12 + 0.76 * r()), top - 2 + r() * 6, 16 + r() * 22, P);
  }
  return out;
}

/** Far ranges and the canyon the bridge crosses. */
function land(): string {
  const [d0, d1, d2, d3] = P.distant as [string, string, string, string];
  let out = '';
  // far ranges
  out += ridge([-10, 410, 30, 372, 60, 366, 128, 368, 150, 384, 230, 400, 420, 404, 700, 410, 820, 392, 900, 380, 1000, 392, 1150, 404,
    1300, 396, 1380, 380, 1440, 360, 1500, 380, 1600, 398, 1760, 388, 1900, 400, 2010, 392], 520, d0);
  out += poly([1404, 376, 1440, 360, 1484, 376, 1462, 374, 1448, 382, 1436, 372, 1420, 382], { fill: P.cloudLit });
  out += ridge([-10, 430, 200, 416, 420, 430, 800, 424, 1000, 410, 1200, 424, 1400, 404, 1600, 420, 1800, 412, 2010, 420], 520, d1);
  out += ridge([1250, 450, 1420, 440, 1640, 452, 1800, 470, 2010, 470], 520, d2) + ridge([-10, 446, 240, 440, 300, 460], 520, d2);
  // mesas on the right
  out += poly([1340, 470, 1372, 436, 1420, 426, 1600, 426, 1650, 440, 1680, 474], { fill: '#d97a6c' })
    + poly([1352, 452, 1668, 452, 1680, 474, 1340, 474], { fill: '#a8607a' }) + poly([1366, 442, 1656, 442, 1662, 449, 1358, 449], { fill: P.rockStripe, opacity: 0.7 });
  out += poly([1664, 484, 1684, 440, 1726, 436, 1740, 484], { fill: P.rockLit }) + poly([1706, 438, 1726, 436, 1740, 484, 1712, 484], { fill: P.rockSide });
  out += poly([1740, 440, 1766, 372, 1800, 360, 1920, 356, 1958, 366, 1990, 430, 2010, 440, 2010, 480, 1700, 480], { fill: P.rockLit });
  out += poly([1752, 420, 1990, 420, 2000, 436, 1744, 436], { fill: P.rockStripe })
    + poly([1900, 357, 1920, 356, 1958, 366, 1990, 430, 1940, 430, 1920, 380], { fill: P.rockSide })
    + poly([1740, 440, 2010, 440, 2010, 480, 1700, 480], { fill: P.rockSide }) + poly([1640, 470, 1760, 456, 2010, 462, 2010, 500, 1600, 500], { fill: d3, opacity: 0.8 });
  // haze and the canyon's depths
  out += rect(-10, 468, 1700, 60, { fill: d2 }) + rect(-10, 500, 2020, 640, { fill: '#b9523f' });
  // strata of the far canyon wall, seen through the trestle
  out += poly([1000, 700, 2010, 640, 2010, 760, 1000, 800], { fill: P.rockSide }) + poly([1000, 800, 2010, 760, 2010, 790, 1000, 826], { fill: P.rockStripe, opacity: 0.55 })
    + poly([1000, 900, 2010, 880, 2010, 1140, 1000, 1140], { fill: P.rockShadow }) + poly([1000, 1010, 2010, 1000, 2010, 1140, 1000, 1140], { fill: '#7d4257' });
  out += path('M1180 720L1190 900M1370 716L1362 880M1560 700L1570 890M1700 690L1694 830M1260 900L1270 1131M1480 896L1470 1131M1620 900L1630 1131', { fill: 'none', stroke: P.rockShadow, 'stroke-width': 3, opacity: 0.7 });
  out += poly([1500, 520, 1700, 500, 2010, 492, 2010, 700, 1500, 700], { fill: '#a8607a' });
  // far rim on the right
  out += poly([1560, 520, 1700, 496, 1860, 470, 2010, 458, 2010, 520, 1800, 530], { fill: P.rockLit }) + poly([1700, 496, 1860, 470, 2010, 458, 2010, 474, 1860, 486, 1720, 508], { fill: P.ground });
  for (const [x, y, h] of [[1900, 474, 20], [1930, 470, 26], [1962, 466, 22], [1986, 464, 28]] as const) out += pine(x, y, h, P);
  out += cliffBlock(1836, 2020, 512, 640, 1, { trees: 0 });
  out += poly([1880, 640, 2010, 630, 2010, 700, 1900, 690], { fill: P.ground });
  for (const [x, y, h] of [[1930, 664, 30], [1962, 676, 36], [1990, 660, 30], [1906, 660, 20]] as const) out += pine(x, y, h, P);
  out += cliffBlock(1770, 1900, 650, 860, 2, { shadeLeft: 30 }) + cliffBlock(1880, 2020, 700, 900, 3, { trees: 2 });
  out += cliffBlock(1940, 2020, 830, 1010, 4, { trees: 2 });
  // left side, behind the engine
  out += poly([-10, 470, 240, 462, 260, 520, -10, 560], { fill: P.ground });
  for (const [x, y, h] of [[10, 486, 30], [36, 482, 24], [60, 500, 22], [8, 520, 26], [90, 498, 18]] as const) out += pine(x, y, h, P);
  out += cliffBlock(-10, 250, 556, 800, 5, { trees: 0 }) + poly([-10, 780, 120, 770, 140, 800, -10, 830], { fill: P.ground });
  for (const [x, y, h] of [[14, 800, 26], [40, 808, 30], [70, 804, 22]] as const) out += pine(x, y, h, P);
  out += cliffBlock(-10, 140, 826, 1000, 6, { cap: false });
  return out;
}

/** The canyon wall nearest the camera, the river far below, and the pillar the bridge stands on. */
function nearCanyon(): string {
  let out = '';
  out += path(dSmooth([1790, 956, 1830, 972, 1880, 1010, 1930, 1070, 1968, 1140, 1850, 1140, 1846, 1080, 1820, 1020, 1790, 980], true), { fill: '#8fa3d4' });
  out += path('M1806 974L1850 1010M1840 1024L1880 1070M1870 1080L1900 1128M1858 1050L1872 1100M1890 1040L1924 1090', { fill: 'none', stroke: P.waterLit, 'stroke-width': 4, 'stroke-linecap': 'round' });
  out += cliffBlock(1904, 2020, 944, 1150, 7, { trees: 1 }) + cliffBlock(1652, 1790, 826, 1150, 8, { trees: 3, shadeLeft: 24 });
  out += poly([1700, 1090, 1790, 1074, 1850, 1110, 1860, 1140, 1690, 1140], { fill: P.ground, stroke: INK, 'stroke-width': 1.2 });
  for (const [x, y, h] of [[1770, 1086, 30], [1806, 1096, 36], [1836, 1112, 30]] as const) out += pine(x, y, h, P);
  return out;
}

/** Height of a line given as x,y pairs at a given x. */
function at(pts: number[], x: number): number {
  for (let i = 0; i < pts.length - 2; i += 2) {
    if (x <= pts[i + 2]!) return pts[i + 1]! + ((pts[i + 3]! - pts[i + 1]!) * (x - pts[i]!)) / (pts[i + 2]! - pts[i]!);
  }
  return pts[pts.length - 1]!;
}

/** The rail the train's near wheels run on. */
const RAIL = [-20, 950, 200, 912, 430, 872, 700, 826, 1000, 782, 1140, 760, 1390, 716, 1500, 696, 1620, 674, 1750, 657, 1900, 642, 2010, 634];
/** The guard timber between the track and the walkway. */
const GUARD = [-20, 1010, 300, 950, 700, 874, 960, 822, 1200, 762, 1420, 708, 1600, 678, 1770, 655, 1900, 643, 2010, 635];
/** The outer edge of the deck. */
const EDGE = [760, 1150, 960, 1012, 1085, 900, 1230, 802, 1500, 724, 1700, 682, 1880, 652, 1960, 640, 2010, 636];

/** A square timber from one point to another, with a lit face and a shaded one. */
function beam(x0: number, y0: number, x1: number, y1: number, w: number, fill = WOOD, lit = WOOD_LIT): string {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = (-(y1 - y0) / len) * (w / 2), ny = ((x1 - x0) / len) * (w / 2);
  const sw = Math.max(1, Math.min(3.5, w / 9));
  return poly([x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny], { fill, stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round' })
    + poly([x0 - nx, y0 - ny, x1 - nx, y1 - ny, x1 - nx * 0.3, y1 - ny * 0.3, x0 - nx * 0.3, y0 - ny * 0.3], { fill: lit, opacity: w > 8 ? 1 : 0 });
}

/** The timber bents under the deck from x0 to x1: posts, sills and cross braces. */
function bents(posts: number[], from: number, to: number): string {
  let out = '';
  for (let i = from; i < to; i++) {
    const x = posts[i]!, next = posts[i + 1]!;
    const gap = next - x;
    const w = Math.max(5, gap * 0.3);
    const top = at(EDGE, x) + gap * 0.3;
    const tier = gap * 1.5;
    // braces to the next post
    if (i + 1 < posts.length - 1) {
      const top2 = at(EDGE, next) + (posts[i + 2]! - next) * 0.3;
      for (let k = 0, y = top + tier * 0.25; y < 1150 && k < 6; k++, y += tier) {
        const y2 = top2 + (posts[i + 2]! - next) * 1.5 * (k + 0.25);
        out += beam(x, y + tier * 0.8, next, y2, w * 0.5, WOOD_SIDE, WOOD) + beam(x, y, next, y2 + (posts[i + 2]! - next) * 1.2, w * 0.56, WOOD, WOOD_LIT);
        out += beam(x - w * 0.6, y + tier * 0.9, next + w * 0.3, y2 + (posts[i + 2]! - next) * 1.36, w * 0.5, WOOD_SIDE, WOOD);
      }
    }
    // the post, with a shaded side face
    out += poly([x - w * 0.5, top, x + w * 0.5, top, x + w * 0.5, 1150, x - w * 0.5, 1150], { fill: WOOD, stroke: INK, 'stroke-width': Math.max(1, Math.min(4, w / 9)), 'stroke-linejoin': 'round' })
      + poly([x - w * 0.5, top, x - w * 0.1, top, x - w * 0.1, 1150, x - w * 0.5, 1150], { fill: WOOD_SIDE })
      + poly([x + w * 0.22, top, x + w * 0.5, top, x + w * 0.5, 1150, x + w * 0.22, 1150], { fill: WOOD_LIT, opacity: 0.9 });
    out += rect(x - w * 0.5, top, w, Math.max(4, w * 0.5), { fill: WOOD_DARK, opacity: 0.6 });
  }
  return out;
}

const POSTS = [1150, 1310, 1420, 1516, 1596, 1664, 1720, 1766, 1804, 1836, 1862, 1884, 1902, 1916];

/** The deck: track bed, guard timber, plank walkway and the edge beam. */
function deck(): string {
  let out = '';
  const xs = (pts: number[]) => pts.slice();
  const rev = (pts: number[]) => { const o: number[] = []; for (let i = pts.length - 2; i >= 0; i -= 2) o.push(pts[i]!, pts[i + 1]!); return o; };
  // track bed and ties
  out += poly([-20, 800, 2010, 620, ...rev(GUARD)], { fill: '#7a4634' });
  let ties = '';
  for (let x = -10; x < 1900;) {
    const s = Math.max(0.12, (1960 - x) / 1960);
    const y0 = at(RAIL, x) - 30 * s, y1 = at(GUARD, x + 26 * s);
    ties += `M${n(x)} ${n(y0)}L${n(x + 26 * s)} ${n(y1)}L${n(x + 26 * s + 24 * s)} ${n(at(GUARD, x + 50 * s))}L${n(x + 24 * s)} ${n(at(RAIL, x + 24 * s) - 30 * s)}Z`;
    x += 58 * s;
  }
  out += path(ties, { fill: '#a8663c', stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
  out += path(dSmooth(xs(RAIL)), { fill: 'none', stroke: INK, 'stroke-width': 9 }) + path(dSmooth(xs(RAIL)), { fill: 'none', stroke: '#8a7f8a', 'stroke-width': 4 });
  // walkway planks
  out += poly([...GUARD, ...rev(EDGE), -20, 1150], { fill: WOOD });
  out += poly([-20, 1010, 300, 950, 700, 874, 960, 822, 1085, 900, 960, 1012, 760, 1150, -20, 1150], { fill: '#b06c40' });
  let planks = '';
  for (let x = 40; x < 1880;) {
    const s = Math.max(0.1, (1960 - x) / 1960);
    const gx = x, gy = at(GUARD, gx);
    const ex = x < 700 ? x - 200 : x + 150 * s * s + 40 * s, ey = x < 700 ? 1150 : at(EDGE, ex);
    planks += `M${n(gx)} ${n(gy)}L${n(ex)} ${n(ey)}`;
    x += 64 * s * (x < 700 ? 1.1 : 1);
  }
  out += path(planks, { fill: 'none', stroke: WOOD_DARK, 'stroke-width': 2, opacity: 0.7 });
  out += poly([1000, 830, 1230, 770, 1420, 716, 1500, 724, 1230, 802, 1085, 900], { fill: WOOD_LIT, opacity: 0.45 });
  // guard timber
  const g2 = GUARD.map((v, i) => (i % 2 ? v + Math.max(2, 16 * Math.max(0.1, (1960 - GUARD[i - 1]!) / 1960)) : v));
  out += poly([...GUARD, ...rev(g2)], { fill: WOOD_SIDE, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += path(dSmooth(xs(GUARD)), { fill: 'none', stroke: WOOD_LIT, 'stroke-width': 3 });
  return out;
}

/** The edge beam of the deck and the blocks bolted along it. */
function fascia(): string {
  let out = '';
  const th = (x: number) => Math.max(4, 54 * Math.pow(Math.max(0.05, (1960 - x) / 1000), 1.5));
  const low: number[] = [];
  for (let i = EDGE.length - 2; i >= 0; i -= 2) low.push(EDGE[i]! + th(EDGE[i]!) * 0.1, EDGE[i + 1]! + th(EDGE[i]!));
  out += poly([...EDGE, ...low], { fill: WOOD_SIDE, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  const low2: number[] = [];
  for (let i = EDGE.length - 2; i >= 0; i -= 2) low2.push(EDGE[i]! + 1, EDGE[i + 1]! + th(EDGE[i]!) * 0.28);
  out += poly([...EDGE, ...low2], { fill: WOOD_LIT, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  for (let x = 1000; x < 1880;) {
    const t = th(x), y = at(EDGE, x);
    const w = t * 0.62;
    out += poly([x, y + t * 0.2, x + w, at(EDGE, x + w) + t * 0.2, x + w, at(EDGE, x + w) + t * 1.5, x, y + t * 1.5], { fill: WOOD, stroke: INK, 'stroke-width': Math.max(1, Math.min(3, t / 14)), 'stroke-linejoin': 'round' })
      + poly([x, y + t * 0.2, x + w * 0.4, at(EDGE, x + w * 0.4) + t * 0.2, x + w * 0.4, at(EDGE, x + w * 0.4) + t * 1.5, x, y + t * 1.5], { fill: WOOD_SIDE })
      + circle(x + w * 0.7, y + t * 0.7, Math.max(0.8, t * 0.07), { fill: INK });
    x += t * 2.3;
  }
  return out;
}

interface Side { x0: number; t0: number; b0: number; x1: number; t1: number; b1: number }

/** A point on the side of a car: `t` runs along it with true foreshortening, `v` from eave to sill. */
function sidePt(c: Side, t: number, v: number): [number, number] {
  const rho = (c.b1 - c.t1) / (c.b0 - c.t0);
  const a = 1 / rho - 1;
  const s = Math.abs(1 - rho) < 0.01 ? t : (1 - 1 / (1 + t * a)) / (1 - rho);
  const top = c.t0 + (c.t1 - c.t0) * s, bot = c.b0 + (c.b1 - c.b0) * s;
  return [c.x0 + (c.x1 - c.x0) * s, top + (bot - top) * v];
}

function sideQuad(c: Side, ta: number, tb: number, va: number, vb: number, a: Record<string, string | number>): string {
  return poly([...sidePt(c, ta, va), ...sidePt(c, tb, va), ...sidePt(c, tb, vb), ...sidePt(c, ta, vb)], a);
}

/** Wheels under a car at the given positions along it. */
function carWheels(c: Side, ts: number[]): string {
  let out = '';
  const h0 = c.b0 - c.t0;
  out += sideQuad(c, -0.02, 1.02, 1, 1.1, { fill: IRON_DARK, stroke: INK, 'stroke-width': 1.5 });
  for (const t of ts) {
    const [x, y] = sidePt(c, t, 1);
    const [, yt] = sidePt(c, t, 0);
    const r = (y - yt) * 0.105;
    out += rect(x - r * 2.6, y + r * 0.5, r * 5.2, r * 1.3, { fill: IRON_DARK }) ;
    for (const k of [-1.25, 1.25]) {
      out += ellipse(x + k * r, y + r * 1.25, r * 0.82, r, { fill: IRON, stroke: INK, 'stroke-width': Math.max(1, (r / 22) * 3.5) })
        + ellipse(x + k * r, y + r * 1.25, r * 0.5, r * 0.62, { fill: IRON_LIT }) + ellipse(x + k * r, y + r * 1.25, r * 0.2, r * 0.25, { fill: IRON_DARK });
    }
  }
  void h0;
  return out;
}

/** A passenger silhouette in a window. */
function passenger(x: number, y: number, s: number): string {
  return path(`M${n(x - 7 * s)} ${n(y)}C${n(x - 7 * s)} ${n(y - 9 * s)} ${n(x - 4 * s)} ${n(y - 11 * s)} ${n(x - 3 * s)} ${n(y - 13 * s)}L${n(x - 4 * s)} ${n(y - 19 * s)}L${n(x - 8 * s)} ${n(y - 19.5 * s)}L${n(x - 8 * s)} ${n(y - 21 * s)}L${n(x - 4 * s)} ${n(y - 21.5 * s)}L${n(x - 3.4 * s)} ${n(y - 26 * s)}L${n(x + 3.4 * s)} ${n(y - 26 * s)}L${n(x + 4 * s)} ${n(y - 21.5 * s)}L${n(x + 8 * s)} ${n(y - 21 * s)}L${n(x + 8 * s)} ${n(y - 19.5 * s)}L${n(x + 4 * s)} ${n(y - 19 * s)}L${n(x + 3 * s)} ${n(y - 13 * s)}C${n(x + 4 * s)} ${n(y - 11 * s)} ${n(x + 7 * s)} ${n(y - 9 * s)} ${n(x + 7 * s)} ${n(y)}Z`, { fill: '#33222a' });
}

/** A passenger car: maroon body, cream window band, dark roof. */
function coach(c: Side, windows: number, roof: number[], seed: number): string {
  const sw = Math.max(1.5, (c.b0 - c.t0) / 70);
  const ol = { stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round' } as const;
  let out = carWheels(c, windows > 8 ? [0.1, 0.86] : [0.16, 0.84]);
  out += sideQuad(c, 0, 1, 0, 1, { fill: RED_MID, ...ol });
  out += sideQuad(c, 0, 1, 0.1, 0.52, { fill: '#f6e3b4', ...ol, 'stroke-width': sw * 0.6 });
  out += sideQuad(c, 0, 1, 0.9, 1, { fill: RED_DARK });
  out += sideQuad(c, 0, 1, 0.56, 0.6, { fill: RED_LIT });
  let seams = '';
  for (let i = 1; i < windows; i++) {
    const [xa, ya] = sidePt(c, i / windows, 0.62), [xb, yb] = sidePt(c, i / windows, 0.9);
    seams += `M${n(xa)} ${n(ya)}L${n(xb)} ${n(yb)}`;
  }
  out += path(seams, { fill: 'none', stroke: RED_DARK, 'stroke-width': Math.max(1, sw * 0.6) });
  const r = rng(seed * 61 + 1);
  for (let i = 0; i < windows; i++) {
    const ta = (i + 0.2) / windows, tb = (i + 0.8) / windows;
    out += sideQuad(c, ta, tb, 0.15, 0.47, { fill: '#5a4a5e', stroke: INK, 'stroke-width': Math.max(1, sw * 0.7), 'stroke-linejoin': 'round' });
    out += sideQuad(c, ta, tb, 0.15, 0.24, { fill: '#8a7690' });
    if (r() < 0.75) {
      const [px, py] = sidePt(c, (ta + tb) / 2, 0.465);
      const [, pt] = sidePt(c, (ta + tb) / 2, 0.15);
      out += passenger(px, py, (py - pt) / 34);
    }
  }
  out += poly(roof, { fill: RED_DARK, ...ol });
  const m = roof.length / 2;
  const half = roof.slice(0, m + (m % 2));
  void half;
  return out;
}

/** The train's cars behind the tender, far to near. */
function cars(): string {
  const ol = { stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' } as const;
  let out = '';
  // last car
  const last: Side = { x0: 1757, t0: 586, b0: 644, x1: 1792, t1: 592, b1: 641 };
  out += carWheels(last, [0.5]) + sideQuad(last, 0, 1, 0, 1, { fill: '#5f5266', ...ol }) + poly([1744, 580, 1757, 578, 1794, 586, 1794, 593, 1757, 587, 1746, 588], { fill: IRON_DARK, ...ol })
    + poly([1746, 588, 1757, 587, 1757, 644, 1746, 642], { fill: IRON_DARK, ...ol });
  // express car
  const ex: Side = { x0: 1640, t0: 563, b0: 649, x1: 1752, t1: 581, b1: 642 };
  out += carWheels(ex, [0.2, 0.82]);
  out += poly([1612, 556, 1640, 563, 1640, 649, 1612, 645], { fill: '#8a5a2c', ...ol });
  out += sideQuad(ex, 0, 1, 0, 1, { fill: '#e0a03a', ...ol }) + sideQuad(ex, 0, 1, 0.86, 1, { fill: '#b9782c' });
  out += sideQuad(ex, 0.08, 0.93, 0.14, 0.74, { fill: '#eab04a', stroke: '#8a5a2c', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += g({ transform: 'translate(1702 611) skewY(8.4)' }, text('EXPRESS', 0, 0, 14, { anchor: 'middle', fill: '#5a3420', maxWidth: 84 }));
  out += poly([1596, 548, 1612, 544, 1642, 550, 1756, 569, 1756, 583, 1640, 564, 1610, 557, 1598, 558], { fill: '#6a4030', ...ol });
  // second coach
  const c2: Side = { x0: 1445, t0: 536, b0: 658, x1: 1622, t1: 572, b1: 649 };
  out += poly([1418, 522, 1445, 536, 1445, 658, 1418, 652], { fill: RED_DARK, ...ol });
  out += coach(c2, 12, [1400, 512, 1410, 498, 1450, 502, 1622, 556, 1626, 574, 1445, 537, 1404, 526], 2);
  // first coach
  const c1: Side = { x0: 1105, t0: 432, b0: 688, x1: 1432, t1: 527, b1: 658 };
  out += rect(1396, 640, 40, 20, { fill: IRON_DARK });
  // front bogie under the platform
  for (const [x, y, r] of [[1016, 754, 24], [1064, 748, 23]] as const) {
    out += ellipse(x, y, r * 0.85, r, { fill: IRON, stroke: INK, 'stroke-width': 3.5 }) + ellipse(x, y, r * 0.5, r * 0.6, { fill: IRON_LIT }) + ellipse(x, y, r * 0.2, r * 0.24, { fill: IRON_DARK });
  }
  out += coach(c1, 9, [925, 402, 938, 376, 1000, 366, 1110, 383, 1428, 503, 1436, 528, 1105, 433, 1000, 421], 1);
  out += path('M940 380L1000 372L1110 389L1428 509', { fill: 'none', stroke: '#c0605a', 'stroke-width': 4, 'stroke-linejoin': 'round' });
  // chimney on the roof
  out += rect(1328, 462, 14, 22, { fill: IRON_DARK, ...ol }) + rect(1325, 458, 20, 6, { fill: IRON_DARK, ...ol });
  // end wall with the open door
  const o3 = { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' } as const;
  out += poly([995, 420, 1105, 432, 1105, 688, 995, 674], { fill: RED_MID, ...o3 });
  out += poly([1004, 432, 1090, 440, 1090, 672, 1004, 664], { fill: BRASS, ...o3 }) + poly([1012, 442, 1082, 448, 1082, 670, 1012, 664], { fill: '#2e2228', ...o3, 'stroke-width': 2.5 });
  out += circle(1098, 452, 5, { fill: BRASS_LIT, stroke: INK, 'stroke-width': 2 });
  // platform and steps
  out += poly([984, 672, 1108, 686, 1108, 706, 984, 692], { fill: IRON, ...o3 }) + poly([1034, 700, 1084, 706, 1084, 722, 1034, 716], { fill: IRON_DARK, ...o3 })
    + poly([1040, 722, 1082, 727, 1082, 740, 1040, 735], { fill: IRON, ...o3 });
  // brass grab rails
  const railD = 'M1046 688L1046 534C1046 518 1076 518 1076 534M1094 690L1094 548C1094 536 1076 530 1076 546';
  out += path(railD, { fill: 'none', stroke: INK, 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
    + path(railD, { fill: 'none', stroke: BRASS, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
    + circle(1046, 690, 7, { fill: BRASS, stroke: INK, 'stroke-width': 2.5 }) + circle(1094, 692, 7, { fill: BRASS, stroke: INK, 'stroke-width': 2.5 });
  return out;
}

/** The tender with its heap of coal. */
function tender(): string {
  const ol = { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' } as const;
  let out = '';
  const r = rng(77);
  let coal = '';
  for (let i = 0; i < 46; i++) {
    const x = 836 + r() * 150, y = 446 - Math.sin(((x - 830) / 160) * Math.PI) * 34 * r() + (x - 830) * 0.14;
    const q = 9 + r() * 9;
    coal += `M${n(x - q)} ${n(y + q * 0.4)}L${n(x - q * 0.4)} ${n(y - q * 0.7)}L${n(x + q * 0.6)} ${n(y - q * 0.6)}L${n(x + q)} ${n(y + q * 0.3)}L${n(x + q * 0.2)} ${n(y + q * 0.8)}Z`;
  }
  out += path(dSmooth([826, 446, 860, 412, 920, 404, 972, 430, 1004, 470, 900, 470], true), { fill: '#2e2630', ...ol });
  out += path(coal, { fill: '#3a3040', stroke: '#1f181e', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  out += poly([826, 438, 1006, 466, 1006, 700, 826, 720], { fill: '#6a5f6e', ...ol });
  out += poly([826, 438, 1006, 466, 1006, 482, 826, 456], { fill: IRON, ...ol, 'stroke-width': 2.5 });
  out += poly([842, 474, 992, 496, 992, 660, 842, 672], { fill: '#756a7a', stroke: IRON, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += path('M900 484L900 666M950 490L950 662', { fill: 'none', stroke: IRON, 'stroke-width': 2.5 });
  return out;
}

/** A spoked driving wheel, foreshortened. */
function driver(cx: number, cy: number, rx: number, ry: number, spokes = 10): string {
  let d = '';
  for (let i = 0; i < spokes; i++) {
    const a = (i * 2 * Math.PI) / spokes + 0.3;
    d += `M${n(cx)} ${n(cy)}L${n(cx + Math.cos(a) * rx * 0.86)} ${n(cy + Math.sin(a) * ry * 0.86)}`;
  }
  return ellipse(cx, cy, rx, ry, { fill: '#3a2e36', stroke: INK, 'stroke-width': 4 })
    + ellipse(cx, cy, rx * 0.86, ry * 0.9, { fill: 'none', stroke: '#8a7f8c', 'stroke-width': rx * 0.22 })
    + path(d, { fill: 'none', stroke: '#8a7f8c', 'stroke-width': rx * 0.16 })
    + ellipse(cx, cy, rx * 0.26, ry * 0.24, { fill: '#8a7f8c', stroke: INK, 'stroke-width': 2.5 });
}

/** A brass rod with an ink outline. */
function brassRod(d: string, w = 7): string {
  return path(d, { fill: 'none', stroke: INK, 'stroke-width': w + 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
    + path(d, { fill: 'none', stroke: BRASS, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
}

/** The locomotive, bearing down on the left of the screen. */
function locomotive(): string {
  const ol = { stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' } as const;
  const thin = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' } as const;
  let out = '';
  // shadow on the deck
  out += poly([0, 870, 440, 846, 760, 800, 1000, 770, 1000, 800, 700, 860, 420, 920, 0, 990], { fill: '#4a2c2c', opacity: 0.6 });
  // running gear
  out += poly([430, 560, 800, 556, 800, 760, 430, 800], { fill: IRON_DARK, ...ol });
  out += driver(700, 700, 50, 96) + driver(604, 712, 56, 104) + driver(478, 792, 44, 56, 8);
  out += path('M604 700L720 688', { fill: 'none', stroke: INK, 'stroke-width': 20, 'stroke-linecap': 'round' })
    + path('M604 700L720 688', { fill: 'none', stroke: '#9a8f9c', 'stroke-width': 12, 'stroke-linecap': 'round' })
    + circle(604, 700, 12, { fill: '#9a8f9c', ...thin }) + circle(704, 690, 11, { fill: '#9a8f9c', ...thin });
  // cylinder block
  out += path(dSmooth([440, 600, 470, 586, 548, 588, 574, 610, 578, 700, 560, 728, 470, 732, 442, 712], true), { fill: '#5f5562', ...ol });
  out += path(dSmooth([500, 592, 548, 590, 572, 612, 576, 700, 560, 724, 520, 726, 536, 660], true), { fill: IRON_DARK, opacity: 0.6 });
  out += path('M574 652L640 650', { fill: 'none', stroke: INK, 'stroke-width': 14 }) + path('M574 652L640 650', { fill: 'none', stroke: '#9a8f9c', 'stroke-width': 7 });
  // cab
  out += poly([596, 330, 746, 362, 746, 566, 596, 548], { fill: RED_MID, ...ol });
  out += poly([746, 362, 822, 384, 822, 570, 746, 566], { fill: RED_LIT, ...ol });
  out += poly([622, 362, 654, 368, 654, 444, 622, 440], { fill: '#2e2228', ...thin }) + poly([672, 366, 732, 378, 732, 474, 672, 466], { fill: '#2e2228', ...thin });
  out += poly([756, 382, 802, 394, 802, 482, 756, 478], { fill: '#f3c98a', ...thin }) + poly([756, 382, 770, 386, 770, 480, 756, 478], { fill: '#2e2228' });
  out += poly([754, 494, 806, 498, 806, 560, 754, 558], { fill: RED_MID, stroke: RED_DARK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  // the engineer
  out += path('M678 468C680 442 690 436 696 432L694 420L684 419L684 414L694 412L696 402L714 404L715 414L724 416L724 421L716 421L715 434C722 438 728 446 730 474Z', { fill: '#1f161a' });
  out += path(dSmooth([584, 318, 660, 306, 760, 322, 836, 366, 842, 388, 760, 366, 596, 336], true), { fill: RED_DARK, ...ol });
  out += path('M600 320C660 312 750 326 830 370', { fill: 'none', stroke: '#c0605a', 'stroke-width': 4 });
  // boiler
  out += poly([300, 358, 420, 352, 600, 398, 700, 424, 706, 548, 440, 566, 330, 582], { fill: IRON, ...ol });
  out += poly([300, 358, 420, 352, 600, 398, 700, 424, 700, 446, 600, 420, 420, 376, 310, 380], { fill: IRON_LIT });
  out += poly([400, 520, 704, 506, 706, 548, 440, 566, 340, 580], { fill: IRON_DARK });
  for (const [x, t, b] of [[492, 372, 558], [572, 392, 552], [650, 412, 548]] as const) {
    const d = `M${x} ${t}C${x + 26} ${t + 40} ${x + 28} ${b - 50} ${x + 8} ${b}`;
    out += path(d, { fill: 'none', stroke: INK, 'stroke-width': 15 }) + path(d, { fill: 'none', stroke: BRASS, 'stroke-width': 9 });
  }
  // running board
  out += poly([440, 524, 750, 540, 750, 560, 440, 546], { fill: IRON_LIT, ...thin }) + poly([440, 538, 750, 554, 750, 562, 440, 548], { fill: IRON_DARK });
  // dome
  out += rect(480, 300, 110, 74, { fill: IRON, ...ol }) + rect(560, 300, 30, 74, { fill: IRON_DARK });
  out += path(dSmooth([470, 306, 474, 286, 500, 272, 534, 268, 568, 272, 594, 286, 598, 306], false) + 'Z', { fill: BRASS, ...ol });
  out += path(dSmooth([486, 292, 506, 278, 534, 274, 540, 284, 512, 290], true), { fill: BRASS_LIT });
  out += rect(470, 302, 128, 12, { rx: 4, fill: BRASS_DARK, ...thin });
  out += rect(514, 256, 40, 16, { rx: 3, fill: BRASS, ...thin }) + ellipse(534, 252, 9, 7, { fill: BRASS, ...thin });
  // smokestack
  out += rect(354, 270, 84, 96, { fill: IRON, ...ol }) + rect(354, 270, 22, 96, { fill: IRON_LIT }) + rect(414, 270, 24, 96, { fill: IRON_DARK })
    + rect(354, 270, 84, 96, { fill: 'none', ...ol });
  out += rect(346, 264, 100, 16, { rx: 3, fill: IRON_DARK, ...thin });
  out += poly([358, 266, 320, 184, 492, 184, 434, 266], { fill: IRON, ...ol });
  out += poly([358, 266, 320, 184, 366, 184, 382, 266], { fill: IRON_LIT }) + poly([434, 266, 492, 184, 448, 184, 414, 266], { fill: IRON_DARK });
  out += poly([358, 266, 320, 184, 492, 184, 434, 266], { fill: 'none', ...ol });
  out += poly([320, 184, 316, 170, 346, 140, 462, 138, 494, 170, 492, 184], { fill: IRON_DARK, ...ol });
  out += poly([318, 170, 346, 142, 410, 140, 400, 170], { fill: IRON });
  // headlamp
  out += poly([240, 356, 352, 350, 362, 366, 250, 374], { fill: BRASS, ...thin });
  out += path(dSmooth([258, 356, 252, 300, 270, 280, 330, 276, 356, 296, 360, 352], false) + 'Z', { fill: IRON, ...ol });
  out += poly([330, 277, 356, 296, 360, 352, 336, 353], { fill: IRON_DARK });
  out += ellipse(294, 318, 33, 36, { fill: BRASS, ...ol }) + ellipse(292, 318, 24, 27, { fill: '#fde79a', ...thin });
  // smokebox front
  out += ellipse(300, 470, 118, 118, { fill: IRON_DARK, ...ol });
  out += ellipse(288, 470, 112, 116, { fill: IRON, ...ol });
  out += path('M288 354A112 116 0 0 0 288 586A130 116 0 0 1 288 354Z', { fill: IRON_LIT });
  out += ellipse(290, 470, 74, 78, { fill: 'none', stroke: IRON_DARK, 'stroke-width': 5 });
  let rivets = '';
  for (let i = 0; i < 22; i++) {
    const a = (i * 2 * Math.PI) / 22;
    rivets += dCircle(288 + Math.cos(a) * 97, 470 + Math.sin(a) * 101, 4.2);
  }
  out += path(rivets, { fill: IRON_DARK, stroke: INK, 'stroke-width': 1.2 });
  out += ellipse(290, 470, 42, 44, { fill: BRASS_DARK, ...ol }) + ellipse(286, 470, 36, 39, { fill: BRASS, ...thin }) + ellipse(280, 462, 18, 20, { fill: BRASS_LIT, opacity: 0.6 });
  // saddle and frame under the smokebox
  out += poly([196, 570, 440, 560, 440, 612, 150, 616], { fill: IRON_DARK, ...ol });
  // brass stays and handrails
  out += brassRod('M204 472L150 616', 9) + brassRod('M440 470L414 612', 9) + brassRod('M440 470L716 516', 7) + brassRod('M388 334L640 420', 7);
  out += brassRod('M430 350L428 366M520 380L518 398M620 414L618 430', 5);
  out += circle(204, 470, 9, { fill: BRASS, ...thin }) + circle(440, 468, 10, { fill: BRASS, ...thin }) + circle(388, 334, 8, { fill: BRASS_LIT, ...thin });
  // pilot beam and cowcatcher
  out += poly([100, 612, 444, 600, 448, 632, 96, 646], { fill: IRON, ...ol }) + poly([100, 612, 444, 600, 445, 610, 99, 623], { fill: IRON_LIT });
  out += rect(132, 600, 26, 22, { fill: BRASS, ...thin }) + rect(402, 590, 26, 22, { fill: BRASS, ...thin });
  out += poly([106, 644, 440, 632, 434, 852, -20, 896, -20, 850], { fill: '#33202a', ...ol });
  let slats = '';
  for (let i = 0; i < 11; i++) {
    const tx = 118 + i * 29.5, bx = -8 + i * 40.5;
    const ty = 646 - i * 1.1, by = 884 - i * 4;
    slats += `M${n(tx)} ${n(ty)}L${n(tx + 15)} ${n(ty - 0.6)}L${n(bx + 26)} ${n(by - 2.6)}L${n(bx)} ${n(by)}Z`;
  }
  out += path(slats, { fill: RED_LIT, stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  out += poly([-20, 872, 434, 838, 436, 862, -20, 904], { fill: RED_MID, ...ol }) + poly([-20, 850, 106, 644, 124, 644, -20, 880], { fill: RED_MID, ...ol });
  out += poly([76, 668, 96, 646, 60, 650, 64, 700], { fill: IRON, ...thin });
  return out;
}

/** The player's arm stretched toward the grab rail, drawn over the rider. */
function reach(): string {
  const ol = { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' } as const;
  return path(dSmooth([896, 566, 940, 556, 996, 556, 1014, 560, 1016, 580, 990, 586, 940, 592, 900, 604], true), { fill: '#b98b3b', ...ol })
    + path(dSmooth([906, 588, 950, 580, 1010, 574, 1012, 582, 950, 592, 904, 602], true), { fill: '#8b6427' })
    + path(dSmooth([1014, 560, 1034, 554, 1046, 562, 1040, 572, 1044, 580, 1030, 582, 1016, 580], true), { fill: '#e7b08a', ...ol, 'stroke-width': 2.5 });
}

/** Dust kicked up along the deck behind the horse. */
function dust(): string {
  return heaps(370, 1010, 360, 170, 21, '#eabf8e', false) + heaps(400, 1100, 360, 200, 22, '#f6ddb2', false) + heaps(430, 960, 230, 130, 23, '#fbebcb', false)
    + heaps(540, 1120, 220, 150, 24, '#fbebcb', false);
}

/** The prompt at the bottom of the screen: a key cap and what holding it does. */
function prompt(): string {
  let out = paper(795, 1033, 448, 65, { seed: 13, inner: 4 });
  out += line(826, 1066, 872, 1066, { stroke: INK, 'stroke-width': 2.5 }) + line(1202, 1066, 1222, 1066, { stroke: INK, 'stroke-width': 2.5 });
  out += rect(889, 1041, 50, 50, { rx: 7, fill: PAPER_LIGHT, stroke: INK, 'stroke-width': 3.5 }) + rect(893, 1045, 42, 42, { rx: 5, fill: 'none', stroke: INK, 'stroke-width': 1, opacity: 0.5 });
  out += text('E', 914, 1077, 22, { anchor: 'middle' });
  out += text('Hold E to board', 961, 1075, 23, { face: 'italicBold', weight: 19, maxWidth: 232 });
  void PAPER;
  return out;
}

export function render(): string {
  return svgDoc([
    sky(), land(), smoke(),
    bents(POSTS, 5, POSTS.length - 1), nearCanyon(), bents(POSTS, 0, 5),
    deck(), fascia(), cars(), tender(), locomotive(),
    dust(), poly([700, 1010, 980, 930, 1090, 950, 1010, 1040, 820, 1131, 640, 1131], { fill: '#6e3f2e', opacity: 0.45 }), riderBack(868, 1052, 0.85, undefined, { dust: false, shadow: false }), reach(),
    logoPlaque(), compass(), objectiveCard('REACH RIVERDALE', 'Follow the trail to town.'), horsePanel({ stamina: 0.86, gait: 'Canter' }),
    prompt(),
  ]);
}
