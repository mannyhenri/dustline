// Storm: a rearing horse on a muddy trail as lightning strikes behind the ranch.
// Design: Same-art-direction-as-the-reference-exac11.png
import { INK, circle, compass, dSmooth, ellipse, g, line, n, paper, path, poly, rect, rng, svgDoc, text, textWidth } from '@dustline/render';

/** The storm outline: near black with a little plum in it. */
const OUT = '#1c1419';
const FIR = '#2b2530';

const ol = (w: number) => ({ stroke: OUT, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }) as const;
/** A smooth closed shape with an outline. */
const blob = (p: number[], fill: string, w = 3) => path(dSmooth(p, true), { fill, ...ol(w) });
/** A smooth closed shape without an outline. */
const flat = (p: number[], fill: string, opacity?: number) => path(dSmooth(p, true), { fill, opacity });
/** An angular shape with an outline. */
const cut = (p: number[], fill: string, w = 3) => poly(p, { fill, ...ol(w) });
/** An angular shape without an outline. */
const shard = (p: number[], fill: string, opacity?: number) => poly(p, { fill, opacity });
/** Ink lines. */
const ink = (d: string, w = 2.5, stroke: string = OUT, opacity?: number) =>
  path(d, { fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity });

/** A cloud outline: arcs that belly outward between points given clockwise. */
function puffPath(p: number[], k = 0.62, seg = 46): string {
  const r = rng(Math.round(p[0]! * 7 + p[1]! * 13 + p.length));
  const q: number[] = [];
  const count = p.length / 2;
  for (let i = 0; i < count; i++) {
    const x0 = p[i * 2]!, y0 = p[i * 2 + 1]!, x1 = p[((i + 1) % count) * 2]!, y1 = p[((i + 1) % count) * 2 + 1]!;
    const len = Math.hypot(x1 - x0, y1 - y0), parts = Math.max(1, Math.round(len / seg));
    q.push(x0, y0);
    for (let j = 1; j < parts; j++) {
      const t = j / parts + (r() - 0.5) * 0.3 / parts, off = (r() - 0.35) * seg * 0.3;
      q.push(x0 + (x1 - x0) * t + ((y1 - y0) / len) * off, y0 + (y1 - y0) * t - ((x1 - x0) / len) * off);
    }
  }
  let d = `M${n(q[0]!)} ${n(q[1]!)}`;
  const m = q.length / 2;
  for (let i = 1; i <= m; i++) {
    const x0 = q[(i - 1) * 2]!, y0 = q[(i - 1) * 2 + 1]!, x1 = q[(i % m) * 2]!, y1 = q[(i % m) * 2 + 1]!;
    const rad = Math.max(3, Math.hypot(x1 - x0, y1 - y0) * k);
    d += `A${n(rad)} ${n(rad)} 0 0 1 ${n(x1)} ${n(y1)}`;
  }
  return d + 'Z';
}
const puff = (p: number[], fill: string, rim?: string, k?: number, seg?: number) =>
  path(puffPath(p, k, seg), rim ? { fill, stroke: rim, 'stroke-width': 7, 'stroke-linejoin': 'round' } : { fill });

/** The banded sunset behind the storm. */
function sky(): string {
  const bands: [number, string][] = [
    [0, '#a4443d'], [80, '#d05b3f'], [166, '#ed7847'], [243, '#ac7391'], [286, '#9e5c7d'], [352, '#7a5580'],
    [400, '#5d4f74'], [446, '#544c6e'], [492, '#5d5a7e'], [540, '#605c83'],
  ];
  let out = '';
  for (let i = 0; i < bands.length; i++) {
    const [y, fill] = bands[i]!;
    const y1 = i + 1 < bands.length ? bands[i + 1]![0] : 760;
    out += rect(0, y, 2000, y1 - y + 1, { fill });
  }
  return out;
}

/**
 * A heaped outline. `p` holds x, y, bulge triples: each point is reached from the one before by a
 * curve that swells outward (to the left of travel, so clockwise shapes swell out) by `bulge`
 * times the distance; 0 gives a straight edge.
 */
function heapPath(p: number[]): string {
  let d = `M${n(p[0]!)} ${n(p[1]!)}`;
  const m = p.length / 3;
  for (let i = 1; i <= m; i++) {
    const x0 = p[(i - 1) * 3]!, y0 = p[(i - 1) * 3 + 1]!, x1 = p[(i % m) * 3]!, y1 = p[(i % m) * 3 + 1]!, b = p[(i % m) * 3 + 2]!;
    if (!b) { d += `L${n(x1)} ${n(y1)}`; continue; }
    const dx = x1 - x0, dy = y1 - y0, ox = dy * b * 1.33, oy = -dx * b * 1.33;
    d += `C${n(x0 + dx * 0.15 + ox)} ${n(y0 + dy * 0.15 + oy)} ${n(x0 + dx * 0.85 + ox)} ${n(y0 + dy * 0.85 + oy)} ${n(x1)} ${n(y1)}`;
  }
  return d + 'Z';
}
const heap = (p: number[], fill: string, opacity?: number) => path(heapPath(p), { fill, opacity });
/** A lit heap: the pale rim of light along its top, then the body of the cloud a little lower. */
const litHeap = (p: number[], fill: string, rim = 10) =>
  heap(p, '#ecdff3') + g({ transform: `translate(1.5 ${rim})` }, heap(p, fill));

/**
 * A ragged cloud band: the outline through `p` (x, y pairs, clockwise) broken into short scallops
 * of uneven length and swell, so its edges read as torn cloud rather than a smooth lobe.
 */
function scallopPath(p: number[], seed: number, seg = 34, swell = 0.2): string {
  const r = rng(seed), m = p.length / 2, t: number[] = [];
  for (let i = 0; i < m; i++) {
    const x0 = p[i * 2]!, y0 = p[i * 2 + 1]!, x1 = p[((i + 1) % m) * 2]!, y1 = p[((i + 1) % m) * 2 + 1]!;
    const len = Math.hypot(x1 - x0, y1 - y0), parts = Math.max(1, Math.round(len / seg));
    for (let j = 1; j <= parts; j++) {
      const f = j === parts ? 1 : (j + (r() - 0.5) * 0.5) / parts, off = j === parts ? 0 : (r() - 0.5) * seg * 0.22;
      t.push(x0 + (x1 - x0) * f + ((y1 - y0) / len) * off, y0 + (y1 - y0) * f - ((x1 - x0) / len) * off, swell * (0.4 + r() * 1.1));
    }
  }
  return heapPath(t);
}
const scallop = (p: number[], fill: string, seed: number, seg?: number, swell?: number, opacity?: number) =>
  path(scallopPath(p, seed, seg, swell), { fill, opacity });

/** The thunderhead: its lit crown, the lobes inside it, the dark belly, the purple glow and the rain shaft. */
function thunderhead(): string {
  const LIT = '#8a809f', MID = '#6f6a8a', DARK = '#4d4c69', GLOW = '#7d5a8c';
  let out = '';
  // the rain shaft under the cloud: pale where the bolt lights it, hung with two ragged dark curtains
  out += shard([600, 430, 1700, 430, 1800, 640, 560, 640], '#6e6792');
  out += shard([760, 556, 1640, 556, 1720, 640, 700, 640], '#7b74a2');
  out += shard([1000, 596, 1130, 578, 1380, 578, 1500, 596, 1560, 640, 960, 640], '#8983b7');
  const s = rng(61);
  const curtain = (x0: number, x1: number, y: (x: number) => number, fill: string) => {
    let d = `M${x0} 420`;
    for (let x = x0; x <= x1; x += 26) {
      const h = y(x) + (s() - 0.5) * 22;
      d += `L${n(x)} ${n(h - 16 - s() * 10)}L${n(x + 5)} ${n(h + 8)}L${n(x + 15)} ${n(h - 4)}`;
    }
    return path(d + `L${x1} 420Z`, { fill });
  };
  out += curtain(640, 1690, (x) => (x < 1300 ? 540 : 522) - Math.abs(x - 1150) * 0.03, '#5d597f');
  out += curtain(680, 1660, (x) => (x < 1300 ? 488 : 472) - Math.abs(x - 1150) * 0.02, '#4b4967');
  let fall = '';
  for (let i = 0; i < 30; i++) {
    const x = 720 + s() * 960, y = 530 + s() * 50, h = 30 + s() * 50, w = 6 + s() * 10;
    fall += `M${n(x)} ${n(y)}l${n(w)} 0l${n(-w * 0.5 - h * 0.2)} ${n(h)}Z`;
  }
  out += path(fall, { fill: '#5d597f', opacity: 0.6 });
  // the crown against the sunset: a rim of light in small scallops, the body of the cloud just under it
  const RIM = '#ecdff3';
  const rimmed = (p: number[], fill: string, seed: number, drop = 8, seg = 30) =>
    scallop(p, RIM, seed, seg, 0.24) + g({ transform: `translate(1.5 ${drop})` }, scallop(p, fill, seed, seg, 0.24));
  out += rimmed([255, 296, 300, 286, 350, 277, 392, 264, 430, 254, 470, 240, 510, 237, 550, 243, 592, 250, 612, 232, 645, 214, 666, 196, 690, 180, 730, 170,
    770, 165, 802, 172, 822, 182, 836, 160, 862, 140, 900, 133, 940, 126, 962, 113, 1000, 110, 1040, 120, 1070, 137, 1100, 125, 1130, 101, 1165, 84,
    1200, 77, 1240, 77, 1270, 86, 1300, 99, 1322, 111, 1350, 107, 1362, 90, 1384, 76, 1412, 64, 1442, 60, 1482, 61, 1522, 69, 1552, 84, 1586, 97,
    1612, 109, 1626, 135, 1650, 140, 1680, 124, 1720, 123, 1760, 134, 1790, 155, 1801, 192, 1832, 197, 1870, 196, 1902, 205, 1932, 222, 1962, 236,
    1990, 246, 1800, 264, 400, 302], LIT, 41, 11);
  // thick light where the banks turn up toward the sun on the left
  out += scallop([596, 250, 614, 232, 646, 215, 667, 197, 690, 182, 706, 178, 694, 198, 672, 216, 650, 236, 624, 248], RIM, 43, 26);
  out += scallop([1004, 200, 1014, 178, 1036, 151, 1062, 136, 1090, 130, 1066, 150, 1046, 172, 1030, 200], RIM, 45, 26);
  out += scallop([1100, 128, 1130, 102, 1165, 86, 1200, 80, 1214, 92, 1180, 106, 1150, 124, 1124, 140], RIM, 46, 26);
  out += scallop([470, 267, 540, 252, 620, 238, 700, 234, 722, 242, 640, 251, 560, 263], RIM, 47, 26, 0.12);
  // shaded faces turned from the light
  out += scallop([890, 182, 910, 152, 950, 136, 1000, 140, 1012, 166, 980, 186, 930, 191], MID, 49, 28);
  out += scallop([1290, 202, 1280, 150, 1310, 114, 1350, 113, 1400, 121, 1410, 181, 1380, 206], MID, 53, 28);
  out += scallop([1508, 92, 1560, 93, 1610, 116, 1630, 150, 1660, 181, 1700, 231, 1690, 263, 1560, 263, 1530, 200, 1520, 140], MID, 55, 30);
  // lobes standing in front, each with its own thin rim
  out += rimmed([735, 238, 740, 197, 770, 181, 800, 183, 825, 197, 832, 238], LIT, 59, 7, 26);
  out += rimmed([700, 252, 720, 227, 760, 215, 810, 221, 840, 207, 880, 201, 920, 205, 960, 219, 1000, 237, 1000, 258, 700, 258], LIT, 61, 7, 28);
  out += rimmed([1146, 258, 1160, 226, 1190, 206, 1232, 195, 1262, 200, 1284, 222, 1286, 258], LIT, 63, 6, 26);
  out += rimmed([1410, 202, 1414, 140, 1430, 106, 1470, 91, 1500, 101, 1512, 150, 1510, 202], '#9086a6', 65, 3, 28);
  out += rimmed([1650, 227, 1660, 171, 1685, 147, 1725, 141, 1765, 153, 1788, 179, 1796, 227], '#7a7393', 67, 4, 28);
  // the dark belly, heaped along its top and combed into fingers along its bottom
  out += heap([255, 291, 0, 318, 284, 0.1, 360, 283, 0.1, 450, 291, 0.08, 540, 287, 0.08, 548, 274, 0.3, 600, 264, 0.2, 660, 275, 0.15, 732, 270, 0.15,
    780, 266, 0.15, 812, 256, 0.3, 840, 242, 0.25, 872, 234, 0.2, 905, 242, 0.2, 960, 246, 0.15, 1020, 232, 0.2, 1068, 204, 0.3, 1100, 200, 0.2,
    1140, 196, 0.2, 1200, 205, 0.2, 1280, 215, 0.15, 1340, 235, 0.15, 1400, 262, 0.15, 1500, 258, 0.15, 1560, 270, 0.15, 1630, 282, 0.15,
    1700, 268, 0.15, 1780, 258, 0.15, 1860, 262, 0.12, 1930, 254, 0.1, 1990, 246, 0.05,
    1940, 264, 0.05, 1905, 272, 0.1, 1870, 298, 0.15, 1800, 318, 0.12, 1760, 326, 0.1, 1812, 341, 0.04, 1740, 357, 0.04, 1700, 372, 0.12,
    1650, 380, 0.1, 1640, 398, 0.2, 1620, 440, 0.12, 1560, 470, 0.15, 1480, 482, 0.12, 1400, 478, 0.12, 1340, 466, 0.1, 1250, 452, 0.1,
    1134, 446, 0.12, 1080, 446, 0.15, 1020, 452, 0.15, 960, 474, 0.15, 900, 486, 0.15, 840, 470, 0.15, 780, 462, 0.12, 768, 444, 0.2,
    720, 432, 0.15, 684, 414, 0.15, 660, 399, 0.12, 624, 402, 0.1, 576, 390, 0.12, 540, 384, 0.1, 528, 372, 0.15, 492, 360, 0.1, 474, 354, 0.05,
    516, 347, 0.04, 450, 339, 0.04, 408, 333, 0.06, 360, 321, 0.06, 450, 315, 0.03, 354, 306, 0.03, 276, 300, 0.05], DARK);
  // lit banks low on the right, in front of the belly
  out += litHeap([1124, 242, 0, 1160, 222, 0.15, 1220, 204, 0.15, 1298, 219, 0.12, 1340, 200, 0.2, 1388, 189, 0.15, 1436, 174, 0.2, 1520, 180, 0.15,
    1568, 216, 0.15, 1628, 231, 0.08, 1544, 222, 0.06, 1460, 228, 0.08, 1388, 222, 0.08, 1310, 234, 0.08, 1220, 240, 0.08, 1160, 246, 0.06], '#6c6686', 3);
  out += litHeap([1724, 242, 0, 1760, 222, 0.2, 1820, 207, 0.15, 1880, 204, 0.12, 1912, 216, 0.15, 1942, 229, 0.12, 1988, 244, 0.08,
    1940, 252, 0.05, 1850, 249, 0.06, 1790, 258, 0.08, 1736, 248, 0.06], LIT, 5);
  // purple light inside the belly: ragged bands lying level, parted by dark strips
  const SOFT = '#6f5583';
  out += scallop([846, 322, 880, 298, 940, 287, 1010, 293, 1080, 285, 1140, 291, 1152, 318, 1100, 340, 1000, 347, 900, 343, 850, 336], GLOW, 3);
  out += scallop([556, 386, 600, 364, 680, 352, 760, 346, 840, 352, 884, 367, 960, 371, 1060, 367, 1140, 373, 1122, 393, 1020, 388, 930, 397, 840, 391,
    760, 380, 680, 391, 600, 399], SOFT, 5);
  out += scallop([600, 372, 680, 356, 760, 350, 836, 356, 800, 368, 720, 366, 650, 376], GLOW, 6, 30);
  out += scallop([1090, 312, 1140, 298, 1200, 289, 1290, 271, 1380, 259, 1460, 251, 1560, 255, 1630, 269, 1672, 291, 1640, 305, 1590, 301, 1470, 287, 1424, 301,
    1440, 322, 1380, 327, 1280, 325, 1200, 330, 1110, 330], GLOW, 7);
  out += scallop([1110, 354, 1180, 347, 1300, 345, 1420, 349, 1500, 341, 1580, 331, 1660, 335, 1722, 345, 1700, 354, 1640, 357, 1560, 353, 1480, 372,
    1380, 385, 1260, 387, 1160, 381], GLOW, 9);
  // dark strips of cloud across the light
  out += scallop([860, 350, 940, 344, 1040, 348, 1120, 352, 1100, 364, 1000, 366, 900, 362], DARK, 11, 30);
  out += scallop([1462, 304, 1520, 289, 1576, 300, 1570, 326, 1520, 335, 1480, 324], DARK, 13, 28);
  out += scallop([1130, 334, 1200, 331, 1300, 329, 1400, 331, 1430, 340, 1340, 346, 1240, 345, 1150, 345], DARK, 15, 30);
  out += scallop([1010, 310, 1070, 303, 1120, 311, 1082, 323, 1020, 323], '#684e7c', 17, 26);
  out += scallop([1230, 290, 1300, 281, 1372, 286, 1340, 300, 1260, 302], '#684e7c', 19, 26);
  // the base under the light, a shade paler than the belly
  out += scallop([700, 404, 800, 398, 920, 402, 1040, 396, 1100, 408, 1090, 440, 1010, 470, 900, 480, 800, 466, 740, 440], '#494663', 21, 36);
  out += scallop([1150, 392, 1260, 390, 1400, 392, 1520, 384, 1620, 392, 1610, 440, 1540, 470, 1420, 480, 1300, 468, 1200, 452, 1140, 430], '#555173', 23, 36);
  // the pale glow where the bolt leaves the cloud, in three close steps
  out += scallop([1150, 368, 1210, 355, 1300, 347, 1400, 351, 1472, 361, 1440, 375, 1380, 383, 1280, 387, 1200, 381], '#9478b0', 25, 30, 0.15);
  out += scallop([1196, 367, 1250, 355, 1316, 349, 1384, 355, 1420, 366, 1370, 378, 1290, 381, 1230, 377], '#b497cb', 27, 26, 0.15);
  out += scallop([1246, 365, 1280, 354, 1326, 351, 1366, 358, 1380, 367, 1340, 376, 1280, 376], '#d6c0ea', 29, 22, 0.15);
  out += scallop([1284, 362, 1304, 354, 1332, 355, 1348, 364, 1320, 372, 1292, 370], '#f6eefc', 31, 18, 0.15);
  // light spilling down the rain under the glow
  out += shard([1200, 386, 1392, 384, 1420, 470, 1340, 530, 1200, 500], '#8a80a8', 0.6);
  out += scallop([1150, 354, 1210, 342, 1262, 340, 1230, 350, 1180, 360], DARK, 33, 26);
  out += scallop([1380, 342, 1440, 338, 1500, 348, 1440, 354, 1396, 351], DARK, 35, 26);
  return out;
}

/** The lightning bolt and its branches. */
function lightning(): string {
  // the main stroke as a centre line with a width at each kink
  const c = [1313, 362, 21, 1303, 400, 11, 1292, 426, 8, 1309, 446, 8, 1314, 470, 8, 1296, 520, 6.5, 1262, 545, 6, 1250, 580, 5.5, 1232, 595, 5, 1240, 610, 5, 1230, 640, 5.5, 1222, 658, 7];
  const L: string[] = [], R: string[] = [];
  let mid = '';
  for (let i = 0; i < c.length; i += 3) {
    L.push(`${n(c[i]! - c[i + 2]!)} ${c[i + 1]!}`);
    R.unshift(`${n(c[i]! + c[i + 2]!)} ${c[i + 1]!}`);
    mid += `${i ? 'L' : 'M'}${c[i]!} ${c[i + 1]!}`;
  }
  const left = 'M1290 435L1258 445L1240 444L1218 452L1196 478L1168 482L1150 490L1130 510L1112 516L1100 527M1218 452L1198 450L1180 453M1196 478L1185 500L1178 508L1170 525';
  const right = 'M1296 520L1305 545L1322 570L1326 586L1335 602M1322 570L1318 585M1364 364L1358 384L1352 400';
  let out = '';
  out += ink(mid, 30, '#b9a2e0', 0.35) + ink(left, 8, '#b9a2e0', 0.35) + ink(right, 7, '#b9a2e0', 0.35);
  out += path(`M${L.join('L')}L${R.join('L')}Z`, { fill: '#ffffff', stroke: '#e6d8fb', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += ink(left, 2.5, '#ffffff') + ink(right, 2.5, '#ffffff');
  return out;
}

/** A dark fir with ragged tiers. */
function fir(x: number, y: number, h: number, fill: string = FIR): string {
  const w = h * 0.2;
  let d = `M${n(x)} ${n(y - h)}`;
  const tiers = 6;
  for (let i = 1; i <= tiers; i++) d += `L${n(x + w * (i / tiers) + w * 0.25)} ${n(y - h + (h * 0.92 * i) / tiers)}L${n(x + w * (i / tiers) * 0.45)} ${n(y - h + (h * 0.92 * i) / tiers - h * 0.03)}`;
  d += `L${n(x + 2)} ${n(y)}L${n(x - 2)} ${n(y)}`;
  for (let i = tiers; i >= 1; i--) d += `L${n(x - w * (i / tiers) * 0.45)} ${n(y - h + (h * 0.92 * i) / tiers - h * 0.03)}L${n(x - w * (i / tiers) - w * 0.25)} ${n(y - h + (h * 0.92 * i) / tiers)}`;
  return path(d + 'Z', { fill, stroke: fill, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
}

/** Far ranges, snow peaks, the small mesa and the twin-spired butte. */
function farLand(): string {
  const SNOW = '#b9aad6';
  let out = '';
  // the snow range
  out += shard([380, 660, 392, 580, 425, 556, 487, 533, 522, 550, 560, 562, 620, 588, 700, 604, 800, 600, 860, 584, 905, 568, 935, 580, 965, 573, 1000, 590, 1080, 606, 1140, 595, 1200, 610, 1300, 618, 1420, 612, 1500, 604, 1560, 600, 1640, 612, 1740, 600, 1790, 584, 1832, 568, 1880, 588, 1935, 573, 1975, 590, 2000, 594, 2000, 680, 380, 680], '#706ba2');
  const snow = (p: number[]) => shard(p, SNOW);
  out += snow([404, 566, 425, 556, 487, 533, 522, 550, 560, 562, 580, 570, 540, 566, 524, 578, 500, 562, 476, 572, 452, 560, 430, 570]);
  out += snow([880, 580, 905, 568, 922, 576, 940, 578, 965, 573, 985, 584, 960, 582, 948, 592, 930, 582, 910, 588, 896, 578]);
  out += snow([1090, 604, 1140, 595, 1180, 604, 1200, 610, 1160, 606, 1140, 612, 1125, 602, 1105, 608]);
  out += snow([1750, 598, 1790, 584, 1832, 568, 1850, 578, 1836, 584, 1846, 594, 1820, 588, 1800, 600, 1780, 596]);
  out += snow([1890, 590, 1935, 573, 1975, 590, 1950, 588, 1930, 596, 1915, 588]);
  out += shard([1490, 612, 1530, 604, 1570, 602, 1610, 610, 1560, 612, 1520, 618], '#8f88bc');
  // the nearer dark ridge and the violet flats below it
  out += shard([0, 700, 0, 640, 520, 628, 700, 634, 880, 618, 1000, 626, 1100, 620, 1200, 628, 1300, 636, 1500, 626, 1640, 618, 1860, 628, 2000, 620, 2000, 700], '#646095');
  out += shard([880, 700, 880, 664, 1040, 656, 1200, 662, 1440, 666, 1600, 670, 1800, 662, 2000, 658, 2000, 700], '#6a5488');
  // small mesa left of the house: slotted cliff on a spreading skirt
  out += shard([900, 676, 960, 662, 990, 652, 1090, 652, 1130, 662, 1190, 678], '#876699');
  out += shard([930, 674, 1000, 665, 1120, 669, 1180, 678], '#7a5c90');
  out += shard([990, 654, 992, 627, 1040, 624, 1082, 628, 1090, 654], '#8c6094');
  out += shard([992, 627, 1040, 624, 1082, 628, 1082, 632, 992, 631], '#b088b4');
  for (const x of [1004, 1022, 1046, 1066]) out += shard([x, 632, x + 7, 632, x + 6, 650, x - 1, 650], '#6a548a');
  // the butte: a lit left slope, a main spire and a thin second one
  out += shard([1470, 676, 1520, 664, 1570, 650, 1620, 628, 1648, 612, 1706, 610, 1730, 622, 1750, 640, 1800, 656, 1700, 668, 1560, 676], '#9d5f86');
  out += shard([1530, 662, 1570, 650, 1620, 628, 1648, 612, 1670, 614, 1640, 634, 1590, 652], '#d7959f');
  out += shard([1648, 612, 1706, 610, 1740, 625, 1700, 640, 1640, 634, 1670, 614], '#c0707e');
  out += shard([1706, 610, 1730, 622, 1750, 640, 1800, 656, 1740, 656, 1700, 640], '#74487a');
  out += shard([1648, 612, 1654, 578, 1662, 570, 1700, 572, 1704, 585, 1706, 612], '#b4607a');
  out += shard([1648, 612, 1654, 578, 1662, 570, 1676, 571, 1672, 612], '#dc8a86') + shard([1690, 572, 1700, 572, 1704, 585, 1706, 612, 1692, 612], '#74487a');
  out += shard([1714, 620, 1716, 592, 1730, 591, 1734, 622], '#a8567a') + shard([1714, 620, 1716, 592, 1722, 592, 1721, 620], '#dc8a86');
  out += shard([1380, 700, 1460, 686, 1600, 678, 1760, 674, 1900, 678, 2000, 672, 2000, 700], '#6b5684');
  out += shard([1880, 664, 2000, 658, 2000, 668, 1900, 672], '#8a5080') + shard([1440, 682, 1520, 670, 1590, 666, 1500, 680], '#96688e');
  // the plain begins: a mauve band with dark tree lines
  out += rect(0, 690, 2000, 60, { fill: '#7a677e' });
  out += shard([560, 696, 760, 688, 1000, 692, 1000, 704, 560, 706], '#605884');
  const r = rng(77);
  const trees = (x0: number, x1: number, y: number, h: number) => {
    let d = `M${x0} ${y + 16}`;
    for (let x = x0; x <= x1; x += 11) d += `L${n(x)} ${n(y + r() * h)}L${n(x + 5)} ${n(y - h * 0.6 + r() * h)}`;
    return path(d + `L${x1} ${y + 16}Z`, { fill: '#4f4d70' });
  };
  out += trees(1690, 2004, 706, 9) + trees(900, 1130, 709, 7) + trees(1470, 1700, 714, 5);
  return out;
}

/** The stepped red mesa on the left: two cliff blocks, their ledges, firs and the talus below. */
function mesa(): string {
  const FACE = '#86474e', LIT = '#cb665d', EDGE = '#e88163', SH = '#483b4e', SH2 = '#4d4261', MAUVE = '#683f57', BAND = '#8c656d', LEDGE = '#d59178';
  const crack = (d: string) => ink(d, 1.2, '#3a2c40', 0.8);
  let out = '';
  // talus apron with its streaks, and the far tree band at its foot
  out += shard([0, 630, 330, 640, 420, 664, 500, 668, 560, 690, 0, 704], '#7d4f6a');
  out += shard([90, 656, 260, 650, 400, 670, 470, 676, 250, 670], '#915f72');
  out += shard([230, 664, 420, 678, 300, 682], '#504566') + shard([0, 676, 180, 672, 330, 690, 0, 696], '#504566');
  const rt = rng(58);
  let band = 'M96 724';
  for (let x = 96; x <= 452; x += 9) band += `L${n(x)} ${n(690 + rt() * 7)}L${n(x + 4)} ${n(683 + rt() * 8)}`;
  out += path(band + 'L452 724Z', { fill: '#64527a' });
  // the second, lower block on the right
  out += shard([262, 470, 310, 468, 360, 479, 378, 494, 385, 540, 396, 586, 410, 606, 330, 600, 290, 560], '#584361');
  out += shard([316, 482, 346, 486, 352, 530, 338, 562, 322, 540], '#bb5c5e');
  out += shard([352, 490, 378, 496, 385, 540, 396, 586, 372, 584, 360, 540], '#ac5c69');
  out += shard([372, 494, 379, 495, 386, 540, 380, 540], EDGE);
  out += shard([262, 470, 310, 468, 360, 479, 378, 494, 360, 486, 310, 476, 264, 477], '#d98a70');
  out += crack('M300 478L304 540M340 488L336 520M364 496L370 560M282 476L286 530M326 484L330 556M350 492L356 580');
  out += ink('M318 508L350 512M320 536L352 542M356 520L382 526', 1, '#e9967c', 0.7);
  out += shard([335, 588, 410, 605, 420, 622, 345, 602], '#c98478');
  out += shard([330, 600, 420, 622, 470, 652, 520, 668, 330, 652], '#8b4a5c');
  out += shard([395, 628, 450, 648, 500, 664, 440, 656], '#cf6e5a');
  // the top block: dull front, a brighter panel, the shadowed corner and the lit right edge
  out += shard([0, 374, 75, 368, 100, 362, 150, 360, 200, 365, 228, 378, 248, 392, 256, 425, 264, 468, 280, 520, 292, 550, 200, 536, 120, 512, 0, 480], FACE);
  out += shard([100, 366, 170, 364, 186, 420, 205, 480, 215, 536, 125, 512, 105, 440], '#a8524f');
  out += shard([170, 364, 205, 368, 240, 390, 250, 440, 270, 520, 282, 548, 226, 538, 205, 480, 186, 420], SH);
  out += shard([240, 388, 249, 392, 257, 425, 265, 468, 281, 520, 292, 550, 283, 548, 271, 520, 256, 470, 248, 425], EDGE);
  out += shard([28, 380, 38, 380, 36, 470, 30, 474], SH, 0.55) + shard([92, 372, 101, 372, 104, 440, 98, 500, 94, 440], SH, 0.6);
  out += shard([140, 368, 148, 368, 152, 430, 146, 430], MAUVE, 0.8) + shard([56, 386, 66, 384, 68, 432, 58, 432], MAUVE, 0.7);
  out += shard([0, 434, 100, 432, 190, 436, 190, 452, 100, 448, 0, 452], BAND);
  out += shard([190, 436, 250, 448, 256, 462, 190, 452], '#6f6184') + shard([250, 448, 258, 450, 263, 465, 255, 462], '#f0bfa6');
  out += shard([0, 374, 75, 368, 100, 362, 150, 360, 200, 365, 228, 378, 248, 392, 240, 391, 205, 373, 150, 367, 100, 369, 75, 375, 0, 382], '#d9755a');
  out += shard([150, 368, 205, 372, 212, 400, 216, 432, 190, 434, 160, 432], '#c25f50') + shard([0, 384, 60, 380, 92, 376, 96, 430, 0, 432], '#964a4e');
  out += shard([243, 392, 249, 393, 257, 425, 265, 468, 281, 520, 290, 548, 286, 548, 274, 520, 260, 470, 251, 425], '#f3b592');
  out += crack('M128 372L132 432M70 452L72 500M160 452L172 520M222 400L236 470M12 384L14 430M44 380L48 428M112 370L110 410L116 432M178 372L182 402L176 432M200 376L206 430M130 456L136 508M226 470L240 530M100 396L128 398M20 410L56 408M150 400L176 398');
  out += ink('M0 404L92 400M100 412L168 408M0 462L110 474M130 480L200 498', 1, '#5e3644', 0.7);
  const rc = rng(12);
  let scrub = 'M74 368';
  for (let x = 76; x <= 216; x += 6) scrub += `L${n(x)} ${n(361 + (x > 150 ? (x - 150) * 0.2 : (150 - x) * 0.1) - rc() * 5)}L${n(x + 3)} ${n(364 + (x > 150 ? (x - 150) * 0.2 : (150 - x) * 0.1))}`;
  out += path(scrub + 'L218 380L74 372Z', { fill: FIR });
  out += fir(8, 374, 40) + fir(28, 372, 32) + fir(48, 372, 26) + fir(62, 371, 18);
  // the lower step: mauve on the left, a shadowed block with lit panels on the right
  out += shard([0, 478, 50, 490, 120, 512, 124, 590, 160, 650, 0, 650], MAUVE);
  out += shard([122, 514, 200, 538, 290, 560, 336, 580, 345, 602, 352, 656, 160, 650, 124, 590], SH2);
  out += shard([122, 516, 158, 540, 168, 628, 160, 650, 124, 590], '#8a4a58');
  out += shard([158, 548, 205, 552, 228, 620, 215, 640, 168, 628], LIT) + shard([250, 566, 288, 572, 296, 612, 262, 604], LIT);
  out += shard([215, 640, 228, 620, 300, 640, 352, 656, 300, 655], '#c96a5a');
  out += shard([0, 560, 60, 566, 110, 600, 150, 650, 0, 650], '#774660');
  out += crack('M40 500L44 560M84 510L88 580M186 552L196 626M270 570L276 606M316 580L324 640M172 556L180 620M208 560L218 612M236 566L246 640M140 530L150 600');
  out += ink('M160 580L224 590M166 606L226 618M252 584L292 592M240 624L340 648M20 590L100 612', 1.2, '#f0a384', 0.7);
  out += shard([0, 470, 50, 482, 120, 504, 200, 527, 205, 539, 120, 516, 50, 494, 0, 482], LEDGE);
  out += shard([200, 527, 290, 548, 332, 570, 338, 582, 290, 561, 205, 539], '#c07868');
  // firs standing on the ledge
  out += fir(6, 482, 40) + fir(28, 487, 58) + fir(68, 497, 72) + fir(95, 507, 55) + fir(135, 519, 50) + fir(160, 527, 55) + fir(188, 533, 24) + fir(48, 492, 36) + fir(112, 512, 34);
  return out;
}

/** A near fir with a few lighter boughs on its windward side. */
function nearFir(x: number, y: number, h: number): string {
  let out = fir(x, y, h, '#30332d');
  const w = h * 0.2;
  for (const t of [0.4, 0.6, 0.8]) out += shard([x - w * t * 0.9, y - h + h * 0.92 * t, x - w * t * 0.2, y - h + h * 0.92 * t - h * 0.07, x, y - h + h * 0.92 * t - h * 0.01], '#565848');
  return out;
}

/** One blade of dry grass bent by the wind: a curved wedge from its root to its tip. */
function blade(x: number, y: number, h: number, a: number, fill: string, w = 0.1): string {
  const dx = Math.cos(a) * h, dy = Math.sin(a) * h;
  return path(`M${n(x - h * w)} ${n(y)}Q${n(x + dx * 0.15)} ${n(y - dy * 0.75)} ${n(x + dx)} ${n(y - dy)}Q${n(x + dx * 0.5)} ${n(y - dy * 0.4)} ${n(x + h * w)} ${n(y)}Z`, { fill });
}

/** The windblown grass bank, firs, boulders and tall grass on the left. */
function leftSlope(): string {
  const G1 = '#c08f58', G2 = '#b48253', G3 = '#a67750', GD = '#3a3030';
  let out = '';
  // dark undergrowth and the firs growing out of it
  out += shard([0, 690, 60, 700, 140, 735, 230, 776, 330, 812, 420, 846, 470, 870, 440, 940, 0, 900], '#373234');
  out += nearFir(15, 702, 85) + nearFir(65, 708, 132) + nearFir(40, 704, 60) + nearFir(105, 730, 100) + nearFir(140, 752, 86) + nearFir(170, 768, 74);
  out += nearFir(212, 794, 82) + nearFir(150, 764, 46) + nearFir(242, 806, 58) + nearFir(275, 816, 42) + nearFir(320, 834, 54) + nearFir(365, 846, 40) + nearFir(294, 824, 30);
  // the top edge of the grass bank
  const edge: number[] = [0, 704, 45, 708, 80, 724, 110, 745, 160, 770, 230, 800, 300, 818, 380, 842, 455, 862];
  const top = (x: number) => {
    for (let i = 0; i + 3 < edge.length; i += 2) if (x <= edge[i + 2]!) return edge[i + 1]! + ((x - edge[i]!) / (edge[i + 2]! - edge[i]!)) * (edge[i + 3]! - edge[i + 1]!);
    return 862;
  };
  out += shard([...edge, 470, 880, 430, 935, 330, 1015, 250, 1060, 140, 1100, 60, 1131, 0, 1131], '#4c3c36');
  const r = rng(31);
  const rows: [number, string][] = [];
  for (let i = 0; i < 300; i++) {
    const x = -10 + r() * 470, y = top(x) + 6 + r() * r() * 150, c = r(), h = 34 + r() * 40, a = 0.45 + r() * 0.5;
    if (x > 470 - Math.max(0, y - 880) * 1.3) continue;
    rows.push([y, blade(x, y, h, a, c < 0.36 ? GD : c < 0.56 ? G1 : c < 0.82 ? G2 : G3, 0.085)]);
  }
  rows.sort((p, q) => p[0] - q[0]);
  for (const row of rows) out += row[1];
  // the grey stone up the bank, half sunk in the grass
  out += cut([45, 752, 70, 742, 100, 739, 130, 754, 148, 788, 120, 800, 52, 798], '#53424a', 3);
  out += shard([100, 739, 130, 754, 148, 788, 132, 776, 114, 752], '#b08a94');
  for (let i = 0; i < 9; i++) out += blade(40 + i * 13, 806 + r() * 6, 30 + r() * 20, 0.5 + r() * 0.4, i % 3 ? G2 : G1);
  // the big boulder: lit left facet, dark right face and the wet lavender ridge
  out += cut([-6, 884, 45, 860, 85, 848, 125, 832, 190, 840, 232, 852, 262, 900, 290, 950, 310, 985, 314, 1012, -6, 1012], '#564456', 5);
  out += shard([170, 855, 190, 842, 232, 854, 262, 900, 290, 950, 310, 985, 312, 1010, 180, 1010, 170, 985, 150, 900], '#4c3d50');
  out += shard([232, 854, 262, 900, 290, 950, 310, 985, 312, 1010, 250, 1010, 235, 985, 215, 930, 225, 890, 215, 862], '#42354a');
  out += shard([45, 862, 85, 850, 125, 835, 170, 855, 150, 900, 60, 886], '#665670');
  out += shard([85, 848, 125, 832, 190, 840, 232, 852, 244, 888, 264, 904, 300, 964, 308, 990, 282, 962, 246, 917, 226, 892, 214, 862, 186, 849, 126, 841, 88, 853], '#dbb7e7');
  out += ink('M170 855L150 900L170 985M190 880L200 920M215 930L235 985M60 886L40 930', 3);
  out += cut([312, 1010, 322, 972, 345, 962, 380, 975, 400, 995, 412, 1010], '#504151', 4);
  out += shard([345, 962, 380, 975, 408, 1007, 384, 990, 356, 973], '#dbb7e7');
  // tall grass in the near corner, standing in front of the boulder
  const tall: [number, string][] = [];
  for (let i = 0; i < 170; i++) {
    const x = -20 + r() * 350, y = 1000 + r() * 140, c = r(), h = 60 + r() * 100, a = 0.75 + r() * 0.55;
    const tx = x + Math.cos(a) * h, ty = y - Math.sin(a) * h;
    if (x > 330 - (y - 1015) * 2.3 || ty < 888 + Math.max(0, tx - 120) * 0.85) continue;
    tall.push([y, blade(x, y, h, a, c < 0.36 ? GD : c < 0.66 ? G1 : c < 0.88 ? G2 : G3, 0.075)]);
  }
  tall.sort((p, q) => p[0] - q[0]);
  for (const t of tall) out += t[1];
  return out;
}

/** The wet plain: lavender-grey flats on the left, trampled brown earth by the herd, and puddles. */
function plain(): string {
  let out = '';
  out += rect(0, 722, 2000, 409, { fill: '#554a55' });
  out += shard([0, 722, 2000, 722, 2000, 752, 1500, 748, 1100, 752, 700, 748, 0, 756], '#8a7078');
  out += shard([300, 754, 700, 748, 1100, 752, 1320, 750, 1280, 772, 1000, 780, 700, 784, 300, 780], '#807082');
  out += shard([300, 780, 700, 784, 1000, 780, 1280, 772, 1300, 800, 1000, 812, 700, 816, 300, 812], '#62556a');
  out += shard([330, 812, 700, 816, 1000, 812, 900, 850, 760, 930, 560, 985, 400, 1000], '#665b66');
  out += shard([600, 900, 900, 850, 1200, 860, 1200, 956, 940, 914, 780, 940, 660, 968], '#5c5159');
  out += shard([900, 850, 1300, 860, 1500, 880, 1500, 1003, 1300, 982, 1200, 956], '#5f5053');
  out += shard([1300, 752, 2000, 752, 2000, 776, 1300, 772], '#735c62');
  out += shard([1300, 772, 2000, 776, 2000, 832, 1300, 822], '#4c3e48');
  out += shard([1500, 800, 1900, 806, 1900, 830, 1500, 826], '#6e5650');
  // lamplight from the house lying on the wet yard
  out += flat([960, 742, 1100, 737, 1300, 736, 1500, 739, 1400, 746, 1200, 748, 1040, 747], '#d9ae94');
  out += flat([1150, 740, 1300, 737, 1380, 740, 1260, 743], '#f0d2b4');
  // thin strips of dry grass
  const strip = (p: number[]) => shard(p, '#8a6a50');
  out += strip([930, 798, 1100, 794, 1300, 797, 1300, 803, 1100, 801, 930, 805]) + strip([1400, 790, 1600, 786, 1900, 792, 2000, 790, 2000, 798, 1600, 794, 1400, 797]);
  out += strip([1180, 846, 1320, 843, 1500, 848, 1320, 851]) + strip([1200, 872, 1420, 868, 1560, 874, 1400, 878]) + strip([1560, 858, 1700, 855, 1900, 860, 1700, 865]);
  out += strip([1220, 880, 1500, 876, 1500, 884, 1300, 886]);
  // puddles: a dark rim, the lit water and a pale streak of sky
  const puddle = (p: number[], streak?: string) =>
    shard(p, '#7f76a3') + shard(p.map((v, i) => (i % 2 ? v - 2 : v)), '#b2a4c4') + (streak ? ink(streak, 3, '#efe6fa') : '');
  out += puddle([1000, 756, 1080, 754, 1160, 756, 1080, 759]);
  out += puddle([1180, 766, 1240, 762, 1300, 764, 1262, 770, 1300, 776, 1240, 780, 1200, 774, 1215, 770], 'M1200 767L1280 766M1225 775L1280 776');
  out += puddle([1085, 790, 1150, 788, 1120, 793]);
  out += puddle([1020, 832, 1080, 826, 1130, 828, 1160, 822, 1250, 824, 1330, 822, 1290, 830, 1230, 834, 1180, 832, 1140, 840, 1080, 836], 'M1140 829L1240 828');
  out += puddle([1205, 854, 1260, 851, 1305, 855, 1262, 861], 'M1230 855L1280 855');
  out += puddle([1320, 902, 1380, 896, 1420, 893, 1500, 896, 1540, 902, 1480, 906, 1500, 912, 1420, 910, 1380, 906], 'M1390 900L1480 900');
  out += puddle([1745, 884, 1800, 872, 1900, 870, 1990, 874, 2010, 884, 1960, 888, 1900, 884, 1860, 894, 1800, 890], 'M1820 878L1960 878');
  return out;
}

/** The ranch: fence, house, windmill and shed. */
function ranch(): string {
  const WOOD = '#3a3040';
  let out = '';
  // fence behind
  for (let x = 944; x <= 1668; x += 30) out += line(x, 716, x, 737, { stroke: WOOD, 'stroke-width': 3.5 });
  out += line(940, 722, 1672, 722, { stroke: WOOD, 'stroke-width': 3 }) + line(940, 730, 1672, 730, { stroke: WOOD, 'stroke-width': 3 });
  out += shard([1090, 736, 1700, 736, 1660, 746, 1120, 746], '#3a3340', 0.7);
  // shed
  out += cut([1496, 700, 1552, 700, 1552, 728, 1496, 728], '#5a4f68', 2);
  out += cut([1490, 700, 1500, 690, 1548, 690, 1558, 700], '#8a7a9c', 2);
  // porch on the left
  out += cut([1116, 700, 1188, 692, 1188, 700, 1120, 706], '#d9c3e2', 2);
  out += rect(1122, 704, 66, 30, { fill: '#352b3a' });
  for (const x of [1124, 1146, 1168]) out += line(x, 704, x, 735, { stroke: OUT, 'stroke-width': 3 });
  out += line(1120, 720, 1188, 720, { stroke: OUT, 'stroke-width': 2 });
  // house
  out += cut([1186, 690, 1226, 660, 1266, 690, 1266, 736, 1186, 736], '#4c4154', 2.5);
  out += cut([1266, 694, 1362, 694, 1362, 736, 1266, 736], '#5a4c62', 2.5);
  out += cut([1226, 658, 1316, 658, 1366, 696, 1268, 696], '#e3cfe6', 2.5);
  out += shard([1226, 658, 1240, 658, 1280, 696, 1268, 696], '#b9a3c8');
  out += line(1186, 692, 1226, 660, { stroke: '#e3cfe6', 'stroke-width': 4, 'stroke-linecap': 'round' });
  // chimney
  out += cut([1310, 646, 1332, 646, 1332, 736, 1310, 736], '#5b4046', 2.5);
  out += rect(1307, 642, 28, 7, { fill: '#3a2a30' });
  out += ink('M1312 664h18M1312 680h18M1312 700h18M1312 716h18M1321 650v14M1321 680v20', 1.2, '#2c2026');
  // windows and door
  const win = (x: number, y: number, w: number, h: number) =>
    rect(x, y, w, h, { fill: '#f2b25c', stroke: OUT, 'stroke-width': 2 }) + line(x + w / 2, y, x + w / 2, y + h, { stroke: OUT, 'stroke-width': 1.5 }) + line(x, y + h / 2, x + w, y + h / 2, { stroke: OUT, 'stroke-width': 1.5 });
  out += win(1200, 704, 22, 20) + win(1274, 704, 18, 20);
  out += rect(1218, 674, 14, 12, { fill: '#2c2430', stroke: OUT, 'stroke-width': 1.5 });
  out += rect(1236, 706, 14, 30, { fill: '#2c2430' });
  out += rect(1336, 705, 8, 14, { fill: '#f2b25c', stroke: OUT, 'stroke-width': 1.5 });
  // windmill tower
  const T = { stroke: OUT, 'stroke-width': 3.5, 'stroke-linecap': 'round' } as const;
  out += line(1392, 600, 1374, 734, T) + line(1404, 600, 1432, 734, T) + line(1398, 600, 1402, 734, { ...T, 'stroke-width': 2.5 });
  out += ink('M1389 630L1410 630M1385 660L1416 660M1381 692L1424 692M1389 630L1416 660L1381 692L1432 734M1410 630L1385 660L1424 692L1374 734', 2);
  // tail vane
  out += line(1398, 582, 1440, 586, { stroke: OUT, 'stroke-width': 3 });
  out += cut([1426, 580, 1446, 574, 1446, 596, 1426, 589], '#8a5a5a', 2);
  // wheel
  out += circle(1398, 582, 29, { fill: '#2a222c', stroke: OUT, 'stroke-width': 2 });
  let blades = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, b = a + 0.24;
    blades += `M${n(1398 + Math.cos(a) * 8)} ${n(582 + Math.sin(a) * 8)}L${n(1398 + Math.cos(a) * 27)} ${n(582 + Math.sin(a) * 27)}L${n(1398 + Math.cos(b) * 27)} ${n(582 + Math.sin(b) * 27)}L${n(1398 + Math.cos(b) * 8)} ${n(582 + Math.sin(b) * 8)}Z`;
  }
  out += path(blades, { fill: '#d6c6e0' });
  out += circle(1398, 582, 6, { fill: '#8f7fa3', stroke: OUT, 'stroke-width': 2 });
  return out;
}

interface CowOptions {
  head?: 'left' | 'up' | 'graze' | 'turned' | 'none';
  /** Body, its lit flank, its shadow, the wet light on the back, and the face. */
  fill?: string; lit?: string; sh?: string; back?: string; face?: string;
  /** How far the near legs swing: fore then hind, in body units (negative is forward). */
  fore?: number; hind?: number;
}

/** A Hereford facing left; x, y is the middle of its back. Wet backs catch the storm light. */
function cow(x: number, y: number, s: number, o: CowOptions = {}): string {
  const fill = o.fill ?? '#77413b', lit = o.lit ?? '#93544a', sh = o.sh ?? '#463130', back = o.back ?? '#d3a9b4', face = o.face ?? '#efe2de';
  const head = o.head ?? 'left', fore = o.fore ?? -4, hind = o.hind ?? 6;
  const P = (v: number[]) => v.map((c, i) => (i % 2 ? y + c * s : x + c * s));
  const w = Math.max(1.4, 2.4 * s);
  // a leg from the body down to the hoof: a knee or hock part way, the cannon below it
  const leg = (x0: number, top: number, wide: number, swing: number, bend: number, c: string, lineW: number) =>
    curve(P([x0 - wide, top, x0 + wide, top, x0 + wide * 0.62 + bend + swing * 0.3, 62, x0 + 4.5 + swing, 83, x0 + 5 + swing, 88, x0 - 6.5 + swing, 88, x0 - 5 + swing, 82, x0 - wide * 0.62 + bend + swing * 0.3, 62]), [0, 1, 3, 4, 5, 6], c, lineW) +
    shard(P([x0 - 5.6 + swing, 83.5, x0 + 4.6 + swing, 83.5, x0 + 5 + swing, 88, x0 - 6.5 + swing, 88]), '#2a2026');
  let out = '';
  // far legs, in shadow and a step out of time with the near ones
  out += leg(-34, 40, 8, -fore * 1.4 + 4, 1, sh, 0) + leg(36, 40, 9, -hind * 1.2 - 4, 5, sh, 0);
  // tail hanging off the rump
  out += curve(P([58, 0, 64, 4, 68, 30, 67, 56, 70, 68, 64, 70, 63, 54, 63, 30, 59, 10]), [4, 5], sh, w * 0.5);
  // body: withers, level back, round rump, deep belly, brisket and chest
  out += curve(P([-56, 2, -44, -5, -10, -1, 28, -4, 54, -1, 64, 12, 63, 34, 54, 46, 24, 51, -18, 53, -48, 50, -62, 38, -64, 16]), [], fill, w);
  // shadow under the belly and over the hindquarter, light on the shoulder and ribs
  out += curve(P([-62, 30, -40, 34, -8, 38, 18, 30, 30, 10, 46, 2, 63, 10, 63, 34, 54, 46, 24, 51, -18, 53, -48, 50, -61, 40]), [0, 6], sh);
  out += curve(P([-52, 8, -30, 4, 0, 6, 22, 6, 14, 20, -10, 26, -38, 24, -54, 18]), [], lit);
  // rain shining along the spine
  out += curve(P([-50, -3, -40, -6, -10, -2, 28, -5, 52, -2, 58, 4, 36, 2, 20, 5, 4, 2, -14, 6, -30, 2, -44, 4]), [0, 5, 7, 9], back);
  // near legs
  out += leg(-47, 36, 11, fore, -1, fill, w * 0.7) + leg(49, 34, 13, hind, 5, fill, w * 0.7);
  out += shard(P([40, 36, 61, 36, 58, 58, 48, 64]), sh) + shard(P([-57, 34, -37, 34, -40, 44, -50, 47]), fill);
  if (head === 'graze') {
    // neck dropped to the grass, muzzle on the ground
    out += curve(P([-50, 0, -64, 8, -78, 34, -88, 58, -92, 70, -84, 76, -74, 70, -66, 50, -56, 34, -52, 44]), [4, 5, 9], fill, w);
    out += curve(P([-80, 46, -88, 58, -92, 70, -84, 76, -77, 68, -76, 56]), [2, 3], face);
    out += shard(P([-70, 30, -60, 24, -62, 34]), fill) + shard(P([-92, 70, -84, 76, -86, 70]), '#c99a98');
    out += curve(P([-52, 0, -64, 8, -74, 26, -64, 20, -56, 8]), [0], back);
  } else if (head !== 'none') {
    // where the poll and the muzzle sit for each carriage of the head
    const [px, py, mx, my] = head === 'up' ? [-60, -26, -91, -13] : head === 'turned' ? [-60, -10, -80, 15] : [-62, -6, -91, 17];
    const ux = (mx - px) / 32, uy = (my - py) / 32, vx = -uy, vy = ux;
    const H = (a: number, b: number) => [px + ux * a + vx * b, py + uy * a + vy * b];
    // neck from the shoulder up to the head
    out += curve(P([-42, -5, ...H(0, -4), ...H(9, 14), -65, 24, -58, 34, -44, 30]), [0, 4, 5], fill, w);
    out += shard(P([-43, -3, -56, 6, -62, 24, -57, 33, -42, 32]), fill);
    out += curve(P([-42, -5, ...H(0, -3), ...H(3, 2), -50, 2]), [0], back);
    // ears and the stub of a horn
    out += curve(P([...H(-1, 2), ...H(-12, -4), ...H(-11, 3), ...H(-2, 8)]), [1], fill, w * 0.6);
    out += curve(P([...H(1, -3), ...H(-3, -12), ...H(4, -5)]), [1], '#d9ccc4', w * 0.5);
    // the skull: poll, long white face, square muzzle, jaw and cheek
    out += curve(P([...H(-2, -3), ...H(14, -6), ...H(30, -5), ...H(34, 0), ...H(32, 8), ...H(20, 11), ...H(8, 16), ...H(-2, 12)]), [3], fill, w);
    if (head !== 'turned') {
      out += curve(P([...H(2, -4.5), ...H(14, -6), ...H(30, -5), ...H(34, 0), ...H(32, 8), ...H(22, 10), ...H(14, 4), ...H(6, 5)]), [3], face);
      out += curve(P([...H(28, -5), ...H(34, 0), ...H(32, 8), ...H(27, 8)]), [1], '#d7a7a6');
      out += circle(P(H(31, -1))[0]!, P(H(31, -1))[1]!, Math.max(0.7, 1.1 * s), { fill: '#3a2a30' });
    } else {
      out += curve(P([...H(10, -5.5), ...H(30, -5), ...H(34, 0), ...H(32, 8), ...H(24, 9), ...H(20, 0)]), [2], lit);
      out += curve(P([...H(27, -5), ...H(34, 0), ...H(32, 8), ...H(27, 8)]), [1], '#3a2a30');
    }
    out += circle(P(H(12, 1))[0]!, P(H(12, 1))[1]!, Math.max(1, 1.9 * s), { fill: OUT });
    out += ink(`M${P(H(24, 10)).map(n).join(' ')}L${P(H(33, 7)).map(n).join(' ')}`, Math.max(0.8, s * 1.2));
  }
  return out;
}

/** The herd bunched in front of the ranch, and the fence beside it. */
function herd(): string {
  const DUSK: CowOptions = { fill: '#5a4650', lit: '#6a525c', sh: '#40343e', back: '#a593b4', face: '#b9a8be' };
  const DIM: CowOptions = { fill: '#62403f', lit: '#74494a', sh: '#41333a', back: '#b9a0b6', face: '#d8c8cc' };
  let out = '';
  out += flat([1270, 852, 1420, 846, 1600, 858, 1750, 876, 1880, 862, 1870, 880, 1740, 896, 1560, 884, 1380, 872], '#3b2c33', 0.75);
  // the back of the bunch, dim in the rain
  out += cow(1408, 762, 0.5, { ...DUSK, head: 'turned', fore: 2 }) + cow(1474, 768, 0.55, { ...DUSK, head: 'none' });
  out += cow(1824, 760, 0.62, { ...DUSK, head: 'turned', hind: 2 });
  out += cow(1636, 754, 0.6, { ...DIM, head: 'up', fore: -8 }) + cow(1688, 768, 0.55, { ...DIM, head: 'none' });
  out += cow(1772, 764, 0.66, { ...DIM, head: 'up', fore: 3, hind: 10 });
  out += cow(1556, 770, 0.56, { ...DIM, fore: 4 });
  out += cow(1318, 774, 0.62, { ...DUSK, head: 'graze', fore: -8, hind: 2 });
  out += cow(1682, 786, 0.62, { fill: '#6c3f3c', head: 'turned', fore: 6 });
  // the near animals
  out += cow(1404, 784, 0.7, { fill: '#84493e', lit: '#b97769', head: 'graze', fore: 4, hind: 12 });
  out += cow(1830, 790, 0.72, { ...DIM, face: '#efe2de', fore: -6, hind: 0 });
  out += cow(1556, 786, 0.95, { fore: 6, hind: -4 });
  out += cow(1712, 803, 1.02, { fore: -10, hind: 10 });
  // right-hand fence and two small bushes
  for (const x of [1895, 1940, 1985]) out += line(x, 778, x, 808, { stroke: '#3a3040', 'stroke-width': 4 });
  out += line(1862, 789, 2000, 789, { stroke: '#3a3040', 'stroke-width': 3 }) + line(1862, 800, 2000, 800, { stroke: '#3a3040', 'stroke-width': 3 });
  out += sagebrush(1890, 842, 44, 22, 7) + sagebrush(1940, 842, 32, 16, 8);
  return out;
}

/** Grey sagebrush: a dark heart with fans of ragged fronds, the outer ones catching the light. */
function sagebrush(cx: number, base: number, w: number, h: number, seed: number): string {
  const r = rng(seed * 17 + 3);
  const frond = (x: number, y: number, len: number, a: number, fill: string) => {
    const ux = Math.cos(a), uy = -Math.sin(a), px = -uy, py = ux;
    const m = 6, L: string[] = [], R: string[] = [];
    for (let i = 0; i < m; i++) {
      const t = i / m, wl = len * 0.3 * (1 - t * 0.75) * (i % 2 ? 0.45 : 1), wr = len * 0.3 * (1 - t * 0.75) * (i % 2 ? 1 : 0.45);
      L.push(`${n(x + ux * len * t + px * wl)} ${n(y + uy * len * t + py * wl)}`);
      R.unshift(`${n(x + ux * len * t - px * wr)} ${n(y + uy * len * t - py * wr)}`);
    }
    return path(`M${L.join('L')}L${n(x + ux * len)} ${n(y + uy * len)}L${R.join('L')}Z`, { fill });
  };
  const fan = (count: number, reach: number, fills: string[], lift: number) => {
    let o = '';
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count * 2 - 1 + (r() - 0.5) * 0.2;
      o += frond(cx + u * w * 0.36, base - lift - r() * h * 0.15, h * reach * (1 - Math.abs(u) * 0.45) * (0.75 + r() * 0.4), Math.PI / 2 - u * 0.75 + (r() - 0.5) * 0.3, fills[i % fills.length]!);
    }
    return o;
  };
  let out = '';
  let mass = `M${n(cx - w * 0.5)} ${n(base)}`;
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, y = base - Math.sin(t * Math.PI) * h * 0.62 - 4;
    mass += `L${n(cx - w * 0.5 + t * w)} ${n(y - r() * h * 0.12)}L${n(cx - w * 0.5 + (t + 0.04) * w)} ${n(y + h * 0.08)}`;
  }
  out += path(mass + `L${n(cx + w * 0.5)} ${n(base)}Z`, { fill: '#2f292b' });
  out += fan(14, 0.95, ['#645e5e', '#55504f'], h * 0.1);
  out += fan(7, 0.6, ['#2f292b'], h * 0.05);
  out += fan(13, 0.7, ['#8d8c7c', '#7b796d', '#8d8c7c', '#645e5e'], h * 0.32);
  out += fan(6, 0.34, ['#2f292b', '#3b3536'], 0);
  return out;
}

/** The muddy trail, its puddles, stones, brush and grass along the bottom of the frame. */
function foreground(): string {
  const MUD = '#5a3e43', MUDD = '#3b2a2e', LAV = '#dcc6ee', G1 = '#c08f58', G2 = '#b48253', G3 = '#a67750', GD = '#3a3030';
  const r = rng(91);
  const grass = (count: number, at: (t: number) => [number, number, number, number]) => {
    const rows: [number, string][] = [];
    for (let i = 0; i < count; i++) {
      const [x, y, h, a] = at(r());
      const c = r();
      rows.push([y, blade(x, y, h, a, c < 0.38 ? GD : c < 0.66 ? G1 : c < 0.88 ? G2 : G3, 0.08)]);
    }
    rows.sort((p, q) => p[0] - q[0]);
    return rows.map((row) => row[1]).join('');
  };
  let out = '';
  // brush and a grass tuft behind the mound
  out += sagebrush(1086, 936, 96, 52, 5) + sagebrush(980, 932, 180, 78, 1);
  out += grass(16, (t) => [1118 + t * 84, 950 + r() * 6, 26 + r() * 30, 0.8 + r() * 0.6]);
  // the trail: a mound of churned mud that falls away to the right
  out += shard([-20, 1096, 140, 1100, 250, 1060, 330, 1012, 430, 998, 560, 982, 662, 968, 730, 954, 782, 940, 880, 928, 940, 914, 1000, 924, 1030, 938, 1100, 944, 1200, 956, 1300, 982, 1500, 1003, 1700, 1012, 2010, 1022, 2010, 1140, -20, 1140], MUD);
  out += flat([300, 1112, 600, 1090, 900, 1066, 1300, 1092, 1560, 1140, 300, 1140], '#4d363a');
  out += flat([430, 1076, 560, 1064, 700, 1060, 770, 1074, 650, 1098, 500, 1104], MUDD);
  out += flat([470, 1112, 620, 1106, 720, 1120, 600, 1134, 480, 1130], MUDD, 0.8);
  out += flat([700, 976, 800, 962, 900, 955, 1000, 962, 900, 974, 780, 986], MUDD, 0.6);
  out += flat([1230, 1000, 1400, 1012, 1500, 1030, 1340, 1034], MUDD, 0.55);
  out += ink('M560 1010q80 -14 150 -22M930 1056q60 -6 110 0M1320 1050q70 2 130 22M380 1040q60 -10 100 -12', 3, '#2f2024', 0.7);
  // rain water lying along the crest of the mound, with dark stones showing through
  out += shard([662, 972, 730, 955, 782, 941, 880, 929, 870, 937, 790, 950, 735, 964], '#bda6cf');
  out += shard([880, 929, 940, 915, 1000, 925, 1030, 938, 990, 936, 950, 928, 900, 940], LAV);
  out += shard([1020, 940, 1100, 945, 1160, 955, 1202, 958, 1150, 963, 1090, 953, 1030, 948], LAV);
  out += shard([1080, 966, 1160, 972, 1190, 980, 1110, 977], '#bda6cf') + shard([800, 954, 860, 948, 900, 952, 840, 958], '#bda6cf');
  out += shard([900, 940, 950, 928, 990, 936, 1030, 948, 1000, 953, 930, 950], '#4a3a4c') + shard([1030, 950, 1090, 953, 1112, 966, 1050, 966], '#4a3a4c');
  // puddles: a dark rim, the lit water and a pale streak of sky
  const puddle = (p: number[], streak: string) =>
    shard(p, '#6f6694') + shard(p.map((v, i) => (i % 2 ? v - 3 : v)), '#8b80ab') + ink(streak, 3, '#cdbfe4');
  out += puddle([700, 1026, 755, 1012, 820, 1004, 900, 1005, 960, 990, 1040, 985, 1075, 990, 1010, 998, 1070, 1005, 1000, 1012, 950, 1025, 880, 1030, 800, 1022, 760, 1028], 'M900 1012L990 1004M965 993L1040 989');
  out += puddle([1050, 1040, 1120, 1030, 1200, 1030, 1240, 1036, 1205, 1046, 1266, 1058, 1200, 1064, 1235, 1074, 1290, 1086, 1200, 1100, 1130, 1105, 980, 1100, 1030, 1088, 1080, 1075, 1110, 1065, 1070, 1055], 'M1110 1040L1200 1038M1130 1066L1200 1058M1090 1090L1200 1088');
  out += puddle([655, 1095, 720, 1088, 790, 1095, 760, 1108, 720, 1115, 670, 1105], 'M690 1098L750 1098');
  out += puddle([960, 1042, 985, 1038, 1010, 1043, 985, 1048], 'M975 1042L995 1042');
  // the sky's white light zigzagging down the water
  const GLARE = '#f1e6fb';
  out += shard([905, 1007, 960, 1001, 1000, 993, 1040, 988, 1062, 991, 1012, 999, 1044, 1004, 992, 1009, 1012, 1016, 944, 1021, 962, 1012, 902, 1013], GLARE);
  out += shard([1150, 1034, 1232, 1036, 1202, 1046, 1252, 1057, 1200, 1062, 1240, 1073, 1182, 1080, 1222, 1090, 1140, 1097, 1162, 1085, 1122, 1077, 1160, 1067, 1130, 1056, 1172, 1046], GLARE);
  out += shard([690, 1095, 740, 1093, 722, 1100, 756, 1103, 712, 1108, 686, 1102], GLARE);
  out += shard([1060, 1084, 1110, 1080, 1090, 1090, 1120, 1094, 1040, 1097], '#cdbfe4');
  // stones in the mud
  const stone = (x: number, y: number, w: number, h: number) =>
    cut([x, y, x + w * 0.25, y - h * 0.7, x + w * 0.6, y - h, x + w, y - h * 0.3, x + w * 1.04, y], '#544552', 3) +
    shard([x + w * 0.6, y - h, x + w, y - h * 0.3, x + w * 0.84, y - h * 0.38, x + w * 0.6, y - h * 0.8], LAV);
  out += stone(805, 1108, 95, 34) + stone(908, 1108, 34, 11) + stone(820, 986, 62, 10) + stone(1285, 1024, 86, 15) + stone(1390, 1028, 30, 7);
  out += stone(300, 1078, 54, 16) + stone(250, 1102, 40, 11) + stone(1335, 1116, 40, 10);
  // dry grass below the mound, and the big sagebrush
  out += grass(70, (t) => [1200 + t * 300, 957 + t * 46 + r() * 8, (62 - t * 30) * (0.5 + r() * 0.6), 0.8 + r() * 0.6]);
  out += grass(46, (t) => [1760 + t * 250, 1010 + t * 60 + r() * 40, 40 + t * 50 + r() * 40, 0.9 + r() * 0.55]);
  out += sagebrush(1632, 1018, 255, 128, 2);
  // the big boulder in the corner: lit top planes, a paler left edge and a deep shadow side
  out += cut([1472, 1140, 1500, 1096, 1545, 1066, 1590, 1021, 1640, 1009, 1700, 1001, 1765, 990, 1830, 1011, 1900, 1030, 1940, 1060, 1985, 1100, 2010, 1116, 2010, 1140], '#4d3f55', 5);
  out += shard([1640, 1022, 1745, 1032, 1790, 1040, 1700, 1076, 1600, 1092, 1600, 1040], '#5e4d69');
  out += shard([1745, 1032, 1832, 1013, 1900, 1031, 1915, 1060, 1790, 1042], '#5c495c');
  out += shard([1832, 1013, 1900, 1031, 1940, 1060, 1985, 1100, 2010, 1116, 2010, 1140, 1880, 1140, 1915, 1060], '#2c2329');
  out += shard([1640, 1052, 1700, 1042, 1650, 1140, 1590, 1140], '#2d2530') + shard([1740, 1060, 1790, 1042, 1800, 1140, 1740, 1140], '#352b38');
  out += shard([1590, 1022, 1645, 1009, 1700, 1004, 1690, 1015, 1640, 1022, 1600, 1041], LAV);
  out += shard([1690, 1005, 1765, 991, 1832, 1012, 1755, 1018, 1745, 1032, 1680, 1028, 1740, 1010], LAV);
  out += shard([1590, 1022, 1600, 1041, 1560, 1071, 1512, 1100, 1500, 1097, 1545, 1067], LAV);
  out += ink('M1600 1041L1560 1100M1745 1032L1790 1042L1915 1060M1700 1076L1690 1140', 3);
  // grass in front along the bottom edge
  out += grass(60, (t) => [1240 + t * 275, 1136 + r() * 10, 45 + r() * 55, 0.9 + r() * 0.5]);
  out += grass(16, (t) => [1790 + t * 120, 1140, 30 + r() * 40, 0.9 + r() * 0.5]);
  out += grass(14, (t) => [1960 + t * 50, 1140, 70 + r() * 90, 1.0 + r() * 0.5]);
  return out;
}

/** Water thrown up by the hooves: ragged cream sheets and flying drops. */
function splashes(): string {
  const W = '#f3d9cf';
  let out = '';
  out += shard([740, 948, 744, 938, 750, 940, 748, 928, 758, 936, 762, 920, 768, 934, 772, 912, 780, 930, 786, 906, 794, 926, 800, 900, 806, 918, 814, 890, 822, 864, 826, 884, 818, 912, 834, 902, 826, 926, 846, 938, 836, 946, 800, 944, 770, 950], W);
  out += shard([446, 1068, 456, 1058, 462, 1064, 470, 1050, 476, 1062, 486, 1058, 482, 1072, 466, 1078, 450, 1076], W);
  out += shard([524, 1068, 530, 1054, 536, 1062, 540, 1044, 548, 1058, 556, 1040, 560, 1056, 568, 1052, 566, 1070, 545, 1074], W);
  out += shard([586, 1066, 594, 1056, 600, 1064, 606, 1046, 612, 1060, 622, 1050, 626, 1062, 634, 1060, 630, 1072, 605, 1074], W);
  out += shard([674, 1064, 682, 1050, 688, 1058, 694, 1036, 700, 1052, 706, 1022, 712, 1046, 720, 1034, 720, 1054, 728, 1056, 722, 1068, 695, 1070], W);
  out += shard([636, 1046, 650, 1040, 646, 1050, 662, 1046, 654, 1056, 640, 1056], W) + shard([730, 1040, 744, 1030, 742, 1042, 756, 1040, 746, 1050, 732, 1050], W);
  out += shard([560, 1082, 600, 1078, 640, 1080, 700, 1076, 730, 1080, 660, 1086, 600, 1088], W, 0.8) + shard([700, 950, 730, 944, 760, 946, 720, 954], W, 0.8);
  const drops = [760, 902, 3, 842, 872, 3.5, 852, 870, 2.5, 836, 898, 2.5, 752, 912, 2, 490, 1036, 2.5, 560, 1024, 2.5, 578, 1030, 2, 600, 1022, 2.5, 540, 1028, 2, 735, 1030, 2.5, 728, 1012, 2, 660, 1040, 2.5, 506, 1048, 2];
  for (let i = 0; i < drops.length; i += 3) out += ellipse(drops[i]!, drops[i + 1]!, drops[i + 2]! * 1.3, drops[i + 2]!, { fill: W });
  return out;
}

/** A heaped shape with an outline: straight or swelling edges between sharp corners. */
const limb = (p: number[], fill: string, w = 4) => path(heapPath(p), { fill, ...ol(w) });

/** A closed outline through points, smooth everywhere except at the listed corner indexes. */
function curvePath(p: number[], corners: number[] = []): string {
  const m = p.length / 2, at = (i: number) => [p[((i + m) % m) * 2]!, p[((i + m) % m) * 2 + 1]!] as const;
  const tan = (i: number) => {
    if (corners.includes(((i % m) + m) % m)) return [0, 0] as const;
    const a = at(i - 1), b = at(i + 1);
    return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6] as const;
  };
  let d = `M${n(p[0]!)} ${n(p[1]!)}`;
  for (let i = 0; i < m; i++) {
    const a = at(i), b = at(i + 1), ta = tan(i), tb = tan(i + 1);
    d += `C${n(a[0] + ta[0])} ${n(a[1] + ta[1])} ${n(b[0] - tb[0])} ${n(b[1] - tb[1])} ${n(b[0])} ${n(b[1])}`;
  }
  return d + 'Z';
}
const curve = (p: number[], corners: number[], fill: string, w = 0) => path(curvePath(p, corners), w ? { fill, ...ol(w) } : { fill });
/** One lock of hair: a crescent from a root of width w to a point, bent through a control point. */
function lock(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, fill: string): string {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  return path(`M${n(x0 + nx * w / 2)} ${n(y0 + ny * w / 2)}Q${n(cx + nx * w * 0.45)} ${n(cy + ny * w * 0.45)} ${n(x1)} ${n(y1)}Q${n(cx - nx * w * 0.45)} ${n(cy - ny * w * 0.45)} ${n(x0 - nx * w / 2)} ${n(y0 - ny * w / 2)}Z`, { fill });
}

/** The rearing horse and its rider, seen from behind and to the left. */
function rider(): string {
  const HORSE = '#853e3a', LIT = '#d99c8a', HDARK = '#572b2d', DEEP = '#241c1f', TAIL = '#9c4442';
  const COAT = '#8a5b46', CSH = '#6f4a3e', CREAM = '#f7d3c6';
  let out = '';
  // the far hind leg and the dark between the legs
  out += curve([572, 818, 604, 870, 600, 930, 566, 990, 546, 1030, 546, 1066, 496, 1068, 500, 1046, 520, 1004, 536, 950, 548, 880], [5, 6], DEEP, 4);
  out += curve([600, 880, 606, 925, 588, 968, 562, 1000, 580, 950, 590, 905], [0, 3], '#45222a');
  // the tail: one mass swept down and left, with long locks
  out += curve([592, 800, 550, 813, 500, 836, 455, 862, 425, 890, 409, 925, 407, 968, 424, 944, 436, 985, 448, 1026, 459, 985, 470, 962, 478, 1004, 495, 968,
    516, 935, 540, 900, 560, 868, 578, 835], [0, 6, 7, 9, 10, 12], TAIL, 4);
  out += lock(588, 812, 500, 850, 420, 950, 22, '#b4554c') + lock(584, 826, 520, 890, 440, 1010, 20, '#aa4c47');
  out += lock(586, 808, 520, 822, 452, 866, 9, '#f0b0a8') + lock(520, 842, 468, 866, 428, 900, 8, '#f0b0a8') + lock(470, 880, 432, 912, 414, 948, 7, '#e08a80');
  out += lock(572, 830, 492, 870, 428, 936, 12, '#6e2a30') + lock(576, 846, 500, 910, 444, 1004, 13, '#5c2530') + lock(540, 874, 480, 930, 452, 990, 8, '#6e2a30');
  out += lock(584, 852, 530, 920, 480, 992, 16, '#2a181c') + lock(586, 838, 560, 890, 520, 940, 14, '#2a181c');
  // the horse: rump, near hind leg, belly, chest, raised foreleg, arched neck and head in one outline
  out += curve([588, 800, 624, 770, 684, 748, 716, 716, 708, 662, 714, 612, 738, 566, 766, 541, 792, 531, 814, 546, 838, 574, 858, 602, 869, 618, 865, 631,
    852, 638, 836, 634, 816, 622, 800, 603, 793, 624, 796, 652, 809, 681, 828, 697, 858, 704, 882, 706, 898, 718, 906, 746, 909, 780, 902, 800, 897, 828,
    880, 836, 868, 820, 873, 800, 880, 784, 878, 762, 867, 749, 848, 752, 825, 749, 814, 768, 791, 805, 762, 837, 740, 848, 728, 882, 706, 918, 680, 946,
    656, 973, 648, 1002, 656, 1027, 672, 1050, 688, 1061, 686, 1069, 642, 1069, 636, 1036, 624, 1000, 609, 966, 617, 938, 606, 902, 596, 862, 590, 824],
    [0, 17, 31, 36, 38, 48, 49, 50, 53], HORSE, 4.5);
  // shadow: under the tack, the belly, the neck under the mane, the back of the leg
  out += curve([592, 802, 640, 764, 738, 724, 762, 760, 768, 834, 740, 848, 722, 850, 700, 830, 660, 810, 620, 812, 594, 832], [0, 5], HDARK);
  out += curve([814, 768, 791, 805, 762, 837, 724, 850, 742, 824, 778, 794, 800, 762], [0, 3], DEEP);
  out += curve([716, 612, 738, 600, 766, 604, 782, 620, 790, 650, 800, 676, 770, 684, 724, 678, 710, 660], [0], HDARK);
  out += curve([609, 966, 617, 938, 608, 904, 598, 866, 612, 880, 628, 924, 624, 962, 636, 1002, 646, 1040, 637, 1036, 625, 1002], [0, 3, 9], HDARK);
  out += curve([838, 634, 816, 622, 801, 604, 806, 588, 822, 606, 848, 626], [0, 3], HDARK);
  out += curve([880, 784, 878, 762, 867, 749, 848, 752, 826, 749, 850, 738, 876, 736, 890, 758, 890, 786], [0, 4, 8], HDARK);
  // light: down the face, the front of the neck and chest, the forearm, the thigh and the cannon
  out += curve([818, 552, 841, 577, 860, 603, 866, 616, 856, 604, 838, 582], [0, 3], LIT);
  out += curve([793, 612, 797, 636, 801, 658, 812, 680, 826, 693, 808, 686, 797, 662, 792, 636], [0, 4], LIT);
  out += curve([840, 712, 864, 707, 884, 711, 895, 730, 904, 760, 899, 762, 888, 736, 878, 719, 864, 713], [0, 4], LIT);
  out += curve([737, 852, 727, 882, 706, 917, 684, 943, 700, 914, 718, 880, 728, 850], [0, 3], LIT);
  out += curve([650, 978, 656, 1002, 660, 1026, 652, 1012, 646, 1000], [0, 2], LIT);
  out += curve([600, 800, 640, 774, 690, 756, 650, 778, 612, 800], [0, 2], '#a04c42');
  // muscle lines
  out += ink('M626 846Q636 868 640 884M690 890Q686 906 676 912M640 926Q660 932 672 946M660 800Q700 812 720 846', 3);
  out += ink('M826 700Q820 720 828 736M776 640Q786 670 806 690M740 690Q770 700 800 694', 2.5);
  // sock and hooves
  out += curve([882, 772, 907, 768, 909, 782, 901, 800, 874, 798, 880, 786], [0, 1, 3, 4], '#f1ddcf', 2.5);
  out += curve([872, 799, 902, 800, 897, 828, 880, 836, 868, 820], [0, 1], DEEP, 2.5);
  out += curve([640, 1004, 650, 1012, 660, 1030, 674, 1052, 688, 1061, 686, 1069, 642, 1069, 637, 1036], [0, 5, 6], '#f1ddcf', 2.5);
  out += shard([644, 1058, 668, 1061, 686, 1067, 644, 1070], DEEP);
  // ears, eye and nostril
  out += curve([764, 543, 765, 519, 777, 529, 783, 542], [1], HORSE, 3);
  out += curve([795, 542, 799, 514, 810, 530, 815, 549], [1], HORSE, 3);
  out += curve([800, 540, 801, 522, 807, 532, 809, 544], [1], HDARK);
  out += curve([815, 566, 824, 562, 832, 568, 826, 574, 818, 572], [0, 2], DEEP) + circle(825, 567, 1.6, { fill: '#f1ddcf' });
  out += ellipse(861, 617, 2.5, 4, { fill: DEEP, transform: 'rotate(20 861 617)' }) + ink('M852 636Q844 632 840 626', 2);
  // the mane, blown back in long locks
  out += curve([797, 542, 778, 529, 756, 527, 737, 535, 752, 541, 724, 549, 702, 560, 725, 563, 702, 575, 685, 591, 712, 588, 700, 604, 693, 623, 716, 612,
    710, 640, 716, 666, 730, 640, 748, 610, 770, 585, 790, 560], [0, 3, 6, 9, 12, 15], '#5e262c', 3.5);
  out += lock(790, 542, 764, 534, 742, 536, 9, '#93403c') + lock(784, 550, 744, 548, 708, 560, 10, '#93403c') + lock(778, 562, 734, 568, 692, 590, 10, '#93403c')
    + lock(768, 578, 730, 592, 698, 620, 10, '#93403c') + lock(754, 598, 730, 622, 716, 660, 9, '#7a3236');
  out += lock(776, 532, 758, 529, 742, 534, 4, '#e2a69e') + lock(752, 546, 726, 550, 708, 558, 4, '#e2a69e') + lock(738, 570, 712, 578, 694, 588, 4, '#e2a69e');
  out += lock(780, 556, 752, 566, 730, 586, 5, '#2f161c') + lock(770, 574, 744, 592, 726, 618, 5, '#2f161c');
  // bridle and reins
  const straps = 'M802 556L840 608M786 546L806 556M836 588L860 599M802 556Q796 580 801 603M818 548L806 556';
  out += ink(straps, 5.5) + ink(straps, 2.5, '#7a3a3c');
  out += circle(802, 556, 4.2, { fill: '#d9a85a', stroke: OUT, 'stroke-width': 1.5 }) + circle(840, 609, 5, { fill: '#d9a85a', stroke: OUT, 'stroke-width': 1.8 }) + circle(840, 609, 1.8, { fill: OUT });
  out += ink('M838 612Q780 606 716 596', 5) + ink('M838 612Q780 606 716 596', 2.2, '#7a3a3c') + ink('M840 614Q800 640 756 624Q730 612 716 600', 3, '#2a181c');
  // saddle, seen under the leg
  out += limb([690, 662, 0, 722, 664, 0.08, 752, 688, 0.08, 770, 726, 0.05, 774, 744, 0, 740, 744, 0, 690, 730, 0], '#6a3038', 3);
  // the duster's skirt, billowing back and left in two big flaps
  out += curve([540, 626, 500, 646, 440, 661, 400, 674, 366, 695, 362, 709, 386, 722, 404, 744, 372, 766, 386, 790, 450, 806, 477, 815, 484, 800, 521, 807,
    532, 786, 560, 760, 602, 729, 646, 698, 653, 640, 604, 626], [4, 6, 8, 11, 12, 13, 18], DEEP, 4.5);
  out += curve([404, 678, 452, 665, 548, 649, 604, 632, 648, 642, 647, 696, 608, 724, 560, 758, 528, 784, 500, 776, 450, 782, 394, 770, 412, 745, 394, 718, 374, 700], [0, 4, 8, 11, 13], COAT);
  out += curve([396, 716, 440, 700, 500, 676, 560, 664, 500, 690, 450, 716, 414, 742], [0, 3, 6], DEEP);
  out += curve([450, 782, 500, 776, 528, 784, 560, 758, 600, 728, 560, 742, 510, 760], [0, 2, 4], CSH);
  out += curve([368, 697, 408, 675, 452, 664, 506, 656, 470, 668, 430, 681, 392, 699], [0, 3], CREAM);
  out += curve([556, 650, 516, 664, 478, 682, 452, 696, 484, 687, 520, 672, 562, 656], [0, 3], CREAM);
  out += curve([376, 765, 436, 731, 496, 706, 560, 692, 516, 711, 452, 745, 400, 769], [0, 3], CREAM);
  out += shard([640, 642, 560, 664, 500, 690, 556, 680, 610, 662], DEEP) + shard([646, 660, 600, 700, 560, 740, 532, 778, 566, 752, 612, 716, 647, 690], DEEP);
  out += shard([540, 704, 480, 734, 440, 758, 492, 748, 536, 720], DEEP) + shard([596, 640, 540, 652, 500, 664, 548, 660], CSH);
  out += shard([470, 778, 500, 740, 520, 730, 506, 760, 500, 776], CSH);
  out += ink('M500 774L521 802M530 785L520 760', 2.5);
  // trousers, chaps and boot
  out += limb([650, 668, 0, 678, 668, 0.03, 719, 680, 0.03, 747, 698, 0.05, 757, 720, 0.08, 776, 756, 0, 786, 788, 0, 766, 800, 0,
    748, 760, 0.03, 738, 737, 0, 697, 722, 0.03, 657, 716, 0.03, 646, 690, 0.1], '#45394a');
  out += shard([678, 671, 719, 683, 745, 700, 755, 721, 774, 755, 769, 757, 750, 724, 741, 706, 716, 690, 676, 677], '#c9b4e6');
  out += shard([657, 715, 697, 721, 738, 736, 748, 760, 766, 799, 772, 792, 756, 756, 744, 730, 696, 710, 652, 702], '#2c2430');
  out += limb([768, 790, 0, 800, 791, 0, 824, 788, 0.05, 829, 796, 0.3, 808, 818, 0.03, 782, 834, 0.03, 772, 814, 0.05], '#744442', 3.5);
  out += shard([804, 793, 824, 790, 827, 796, 812, 806], '#a46a50');
  out += shard([774, 814, 800, 808, 806, 819, 782, 832], '#3f2428');
  out += ink('M786 788Q790 806 806 812', 7) + ink('M786 788Q790 806 806 812', 3.5, '#d9c6b2');
  // the bedroll behind the saddle
  out += limb([677, 724, 0, 677, 765, 0, 639, 761, 0.03, 593, 781, 0.03, 566, 792, 0.03, 557, 778, 0.3, 560, 765, 0.2, 584, 751, 0.03, 630, 731, 0.03], '#b27b66', 3.5);
  out += shard([566, 790, 593, 779, 639, 759, 676, 763, 676, 750, 636, 747, 592, 767, 562, 779], '#7c5448');
  out += ink('M600 745Q594 762 604 776M626 734Q620 750 630 764M578 756Q572 772 582 784', 3, '#5c3d3a');
  out += circle(678, 744, 21, { fill: '#c69a80', ...ol(3.5) });
  out += ink('M678 744q6 -3 7 3q0 9 -9 9q-12 -1 -11 -13q2 -12 15 -11q14 2 13 16', 2.5, '#7c5a48');
  // the saddlebag
  out += limb([689, 760, 0, 735, 738, 0.03, 767, 809, 0.03, 736, 831, 0.05, 719, 821, 0.05, 695, 783, 0.03], '#6a4450', 3.5);
  out += limb([689, 760, 0, 735, 738, 0.03, 753, 774, 0.03, 730, 788, 0.08, 700, 790, 0.08], '#82535a', 2.5);
  out += ink('M724 764L744 802', 5, '#3a2228') + rect(730, 774, 8, 13, { fill: '#d9a85a', stroke: OUT, 'stroke-width': 1.5, transform: 'rotate(-26 734 780)' });
  // the coat: back, belt, collar and the arm holding the reins
  out += curve([604, 532, 640, 532, 664, 542, 676, 566, 678, 598, 668, 622, 652, 641, 604, 628, 547, 640, 536, 626, 533, 606, 542, 584, 556, 562, 574, 544],
    [6, 7, 8], COAT, 4);
  out += curve([540, 590, 556, 564, 574, 546, 566, 570, 552, 600, 544, 626], [0, 2, 5], CSH);
  out += shard([618, 606, 652, 598, 651, 640, 628, 634], DEEP);
  out += shard([537, 612, 560, 606, 600, 604, 626, 600, 624, 607, 600, 611, 560, 613, 538, 620], DEEP);
  out += ink('M599 540Q584 572 573 604M642 546Q634 575 636 600', 2.5);
  out += cut([556, 620, 602, 616, 604, 628, 558, 635], '#7d5244', 2.5);
  out += circle(564, 626, 3, { fill: '#d9a85a', stroke: OUT, 'stroke-width': 1.2 }) + circle(593, 623, 3, { fill: '#d9a85a', stroke: OUT, 'stroke-width': 1.2 });
  out += ink('M840 628L717 600', 4.5, '#3a2024') + ink('M840 630Q790 640 760 622', 2.5, '#3a2024');
  out += curve([662, 548, 676, 562, 686, 584, 702, 590, 708, 606, 694, 620, 670, 636, 654, 626, 646, 596, 650, 566], [3, 4], COAT, 3.5);
  out += curve([654, 626, 670, 636, 694, 620, 704, 610, 684, 612, 662, 606], [0, 3], CSH);
  out += ink('M664 566Q670 584 662 600M676 596Q684 602 694 598', 2.2);
  out += limb([700, 592, 0, 714, 592, 0.2, 718, 604, 0.3, 706, 611, 0.2], '#7d4b3c', 2.5);
  out += cut([604, 531, 632, 527, 660, 536, 664, 546, 632, 540, 601, 543], '#7d5244', 3);
  // head and hat
  out += blob([602, 512, 660, 510, 665, 535, 650, 543, 610, 541, 599, 528], DEEP, 3);
  out += shard([655, 514, 664, 516, 665, 534, 656, 537], '#8a5a48');
  out += blob([582, 509, 600, 501, 640, 496, 691, 499, 676, 511, 632, 519, 598, 517], '#764746', 3.5);
  out += limb([612, 505, 0, 613, 482, 0.05, 630, 474, 0.15, 645, 479, -0.1, 658, 476, 0.15, 662, 500, 0.05, 640, 507, 0.05], '#764746', 3.5);
  out += heap([645, 480, 0, 658, 477, 0.15, 661, 494, 0.05, 648, 496, 0], '#8f5a56');
  out += shard([613, 497, 640, 500, 662, 493, 662, 501, 640, 508, 613, 505], '#3f2428');
  return out;
}

/** Slanted rain over the whole frame. */
function rain(): string {
  const r = rng(404);
  let pale = '', white = '';
  for (let i = 0; i < 400; i++) {
    const x = r() * 2200 - 40, y = r() * 1180 - 60, len = 50 + r() * 110;
    const seg = `M${n(x)} ${n(y)}l${n(-len * 0.3)} ${n(len)}`;
    if (i % 4 === 0) white += seg; else pale += seg;
  }
  return path(pale, { fill: 'none', stroke: '#cfc2e6', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.45 }) +
    path(white, { fill: 'none', stroke: '#efe6fa', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.7 });
}

/** The storm cloud with a bolt, for the weather card. */
function stormIcon(cx: number, cy: number): string {
  let out = puff([cx - 20, cy - 2, cx - 14, cy - 14, cx - 2, cy - 18, cx + 10, cy - 14, cx + 20, cy - 4, cx + 14, cy + 6, cx - 14, cy + 6], INK, undefined, 0.6);
  out += poly([cx + 2, cy + 6, cx - 8, cy + 20, cx - 1, cy + 20, cx - 6, cy + 32, cx + 9, cy + 14, cx + 2, cy + 14, cx + 8, cy + 6], { fill: INK, stroke: '#f6e2c2', 'stroke-width': 1.5 });
  return out;
}

/** The weather card: the icon, then the weather and the wind on one line. */
function weatherCard(): string {
  const o = { face: 'italicBold', weight: 19 } as const;
  const x0 = 1673, cap = 19, base = 54;
  const w = textWidth('Storm', cap, o);
  return paper(1593, 17, 392, 60, { seed: 11 }) + stormIcon(1634, 40) +
    text('Storm', x0, base, cap, o) + circle(x0 + w + 13, base - 8, 3, { fill: INK }) + text('Wind NW 40 km/h', x0 + w + 26, base, cap, { ...o, track: 0.6 });
}

/** The storm scene without any interface. */
export function stormScene(): string {
  return [
    sky(), thunderhead(), farLand(), lightning(),
    mesa(),
    plain(), ranch(), herd(),
    foreground(),
    leftSlope(),
    rider(), splashes(),
    rain(),
  ].join('');
}

export function render(): string {
  return svgDoc([
    stormScene(),
    g({ transform: 'translate(1000 46) scale(1.05) translate(-1000 -46)' }, compass()),
    weatherCard(),
  ]);
}
