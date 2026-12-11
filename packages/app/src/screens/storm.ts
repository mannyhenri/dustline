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
  out += curtain(600, 1690, (x) => (x < 1300 ? 540 : 522) - Math.abs(x - 1150) * 0.03, '#5d597f');
  out += curtain(680, 1660, (x) => (x < 1300 ? 452 : 472) - Math.abs(x - 1150) * 0.02, '#4b4967');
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
  out += rimmed([255, 296, 300, 286, 350, 277, 392, 264, 430, 254, 470, 240, 510, 237, 550, 238, 572, 228, 586, 214, 614, 207, 634, 211, 646, 204, 648, 193, 660, 182, 697, 173, 708, 168, 738, 164, 762, 173, 770, 178,
    800, 179, 814, 184, 820, 168, 834, 156, 852, 153, 872, 142, 900, 135, 923, 139, 932, 129, 948, 123, 968, 120, 1000, 125, 1010, 132, 1040, 134,
    1070, 137, 1100, 125, 1130, 101, 1165, 88, 1200, 88, 1224, 87, 1260, 91, 1278, 104, 1300, 107, 1324, 115, 1358, 105, 1368, 89, 1400, 85,
    1412, 73, 1448, 70, 1480, 75, 1500, 74, 1532, 83, 1554, 99, 1584, 97, 1604, 105, 1620, 119, 1630, 127, 1627, 141, 1650, 144, 1672, 135,
    1700, 127, 1732, 132, 1760, 143, 1790, 155, 1801, 192, 1832, 197, 1870, 196, 1902, 205, 1932, 222, 1962, 236,
    1990, 246, 1800, 264, 400, 302], LIT, 41, 11);
  // thick light where the banks turn up toward the sun on the left
  out += scallop([584, 250, 590, 228, 616, 207, 646, 203, 648, 192, 660, 181, 697, 172, 700, 178, 680, 188, 674, 204, 660, 212, 664, 228, 640, 246, 600, 254], RIM, 43, 26);
  out += scallop([1100, 128, 1130, 102, 1165, 86, 1200, 80, 1214, 92, 1180, 106, 1150, 124, 1124, 140], RIM, 46, 26);
  out += scallop([470, 267, 540, 252, 620, 238, 700, 234, 722, 242, 640, 251, 560, 263], RIM, 47, 26, 0.12);
  // shaded faces turned from the light
  out += scallop([944, 172, 940, 146, 960, 130, 1000, 132, 1012, 150, 1000, 172, 970, 178], '#837898', 49, 28);
  out += scallop([1262, 170, 1270, 128, 1300, 116, 1330, 124, 1362, 130, 1368, 150, 1400, 150, 1412, 172, 1380, 184, 1300, 182], MID, 53, 28);
  out += scallop([1482, 90, 1530, 90, 1556, 104, 1600, 108, 1622, 128, 1630, 150, 1650, 170, 1660, 215, 1620, 240, 1560, 236, 1520, 200, 1508, 150, 1480, 120], MID, 55, 30);
  // lobes standing in front, each with its own thin rim
  out += rimmed([700, 252, 712, 226, 736, 214, 766, 210, 788, 217, 802, 205, 822, 201, 870, 202, 886, 204, 900, 222, 904, 258, 700, 258], LIT, 61, 9, 28);
  out += rimmed([900, 258, 908, 225, 926, 196, 956, 177, 990, 171, 1020, 176, 1042, 166, 1064, 152, 1084, 158, 1102, 196, 1112, 258], LIT, 71, 11, 26);
  out += rimmed([1146, 258, 1160, 226, 1190, 206, 1232, 195, 1262, 200, 1284, 222, 1286, 258], LIT, 63, 6, 26);
  out += rimmed([1650, 227, 1660, 171, 1685, 147, 1725, 141, 1765, 153, 1788, 179, 1796, 227], '#676181', 67, 4, 28);
  out += scallop([1662, 168, 1672, 146, 1700, 136, 1740, 142, 1764, 158, 1740, 170, 1700, 174], LIT, 69, 26);
  // the dark belly, heaped along its top and combed into fingers along its bottom
  out += heap([255, 291, 0, 318, 284, 0.1, 360, 283, 0.1, 450, 291, 0.08, 540, 287, 0.08, 548, 274, 0.3, 600, 264, 0.2, 660, 268, 0.15, 720, 250, 0.15,
    780, 240, 0.15, 812, 236, 0.2, 840, 234, 0.2, 872, 234, 0.2, 905, 240, 0.2, 960, 240, 0.15, 1020, 236, 0.2, 1068, 232, 0.2, 1100, 234, 0.2,
    1140, 236, 0.2, 1200, 238, 0.2, 1280, 238, 0.15, 1340, 238, 0.15, 1400, 240, 0.15, 1500, 238, 0.15, 1560, 242, 0.15, 1630, 245, 0.15,
    1700, 244, 0.15, 1780, 246, 0.15, 1860, 250, 0.12, 1930, 254, 0.1, 1990, 246, 0.05,
    1940, 264, 0.05, 1905, 272, 0.1, 1870, 298, 0.15, 1800, 318, 0.12, 1760, 326, 0.1, 1812, 341, 0.04, 1740, 357, 0.04, 1700, 372, 0.12,
    1650, 380, 0.1, 1640, 398, 0.2, 1620, 440, 0.12, 1560, 470, 0.15, 1480, 482, 0.12, 1400, 478, 0.12, 1340, 466, 0.1, 1250, 452, 0.1,
    1134, 446, 0.12, 1080, 446, 0.15, 1020, 452, 0.15, 960, 474, 0.15, 900, 486, 0.15, 840, 470, 0.15, 780, 462, 0.12, 768, 444, 0.2,
    720, 432, 0.15, 684, 414, 0.15, 660, 399, 0.12, 624, 402, 0.1, 576, 390, 0.12, 540, 384, 0.1, 528, 372, 0.15, 492, 360, 0.1, 474, 354, 0.05,
    516, 347, 0.04, 450, 339, 0.04, 408, 333, 0.06, 360, 321, 0.06, 450, 315, 0.03, 354, 306, 0.03, 276, 300, 0.05], DARK);
  // lit banks low on the right, in front of the belly
  out += litHeap([1124, 242, 0, 1160, 222, 0.15, 1220, 204, 0.15, 1298, 219, 0.12, 1340, 200, 0.2, 1388, 189, 0.15, 1436, 174, 0.2, 1520, 180, 0.15,
    1568, 216, 0.15, 1628, 231, 0.08, 1544, 222, 0.06, 1460, 228, 0.08, 1388, 222, 0.08, 1310, 234, 0.08, 1220, 240, 0.08, 1160, 246, 0.06], '#8a7e9f', 3);
  out += litHeap([1724, 242, 0, 1760, 222, 0.2, 1820, 207, 0.15, 1880, 204, 0.12, 1912, 216, 0.15, 1942, 229, 0.12, 1988, 244, 0.08,
    1940, 252, 0.05, 1850, 249, 0.06, 1790, 258, 0.08, 1736, 248, 0.06], LIT, 5);
  // purple light inside the belly: ragged bands lying level, parted by dark strips
  const SOFT = '#6f5583';
  out += scallop([846, 322, 880, 298, 940, 287, 1010, 293, 1080, 285, 1140, 291, 1152, 318, 1100, 340, 1000, 347, 900, 343, 850, 336], GLOW, 3);
  out += scallop([556, 386, 600, 364, 680, 352, 760, 346, 840, 352, 884, 367, 960, 371, 1060, 367, 1140, 373, 1122, 393, 1020, 388, 930, 397, 840, 391,
    760, 380, 680, 391, 600, 399], SOFT, 5);
  out += scallop([600, 372, 680, 356, 760, 350, 836, 356, 800, 368, 720, 366, 650, 376], GLOW, 6, 30);
  out += scallop([1090, 312, 1140, 298, 1200, 289, 1290, 271, 1380, 259, 1460, 251, 1540, 256, 1560, 272, 1540, 290, 1470, 287, 1424, 301,
    1440, 322, 1380, 327, 1280, 325, 1200, 330, 1110, 330], GLOW, 7);
  out += scallop([1110, 354, 1180, 347, 1300, 345, 1420, 349, 1500, 341, 1580, 331, 1640, 335, 1660, 345, 1640, 357, 1560, 353, 1480, 372,
    1380, 385, 1260, 387, 1160, 381], GLOW, 9);
  out += scallop([1540, 316, 1600, 298, 1680, 294, 1736, 304, 1730, 322, 1660, 330, 1640, 348, 1570, 346], GLOW, 37);
  // dark strips of cloud across the light
  out += scallop([860, 350, 940, 344, 1040, 348, 1120, 352, 1100, 364, 1000, 366, 900, 362], DARK, 11, 30);
  out += scallop([1462, 304, 1520, 289, 1576, 300, 1570, 326, 1520, 335, 1480, 324], DARK, 13, 28);
  out += scallop([1130, 334, 1200, 331, 1300, 329, 1400, 331, 1430, 340, 1340, 346, 1240, 345, 1150, 345], '#9b78ac', 15, 30);
  out += scallop([1010, 310, 1070, 303, 1120, 311, 1082, 323, 1020, 323], '#684e7c', 17, 26);
  out += scallop([1230, 290, 1300, 281, 1372, 286, 1340, 300, 1260, 302], '#684e7c', 19, 26);
  // the base under the light, a shade paler than the belly
  out += scallop([700, 404, 800, 398, 920, 402, 1040, 396, 1100, 408, 1090, 440, 1010, 468, 940, 476, 880, 456, 800, 446, 740, 430], '#494663', 21, 36);
  out += scallop([1150, 392, 1260, 390, 1400, 392, 1520, 384, 1620, 392, 1610, 440, 1540, 470, 1420, 480, 1300, 468, 1200, 452, 1140, 430], '#555173', 23, 36);
  // the pale glow where the bolt leaves the cloud, in three close steps
  out += scallop([1150, 368, 1210, 355, 1300, 347, 1400, 351, 1472, 361, 1440, 375, 1380, 383, 1280, 387, 1200, 381], '#9478b0', 25, 30, 0.15);
  out += scallop([1196, 367, 1250, 355, 1316, 349, 1384, 355, 1420, 366, 1370, 378, 1290, 381, 1230, 377], '#b497cb', 27, 26, 0.15);
  out += scallop([1246, 365, 1280, 354, 1326, 351, 1366, 358, 1380, 367, 1340, 376, 1280, 376], '#d6c0ea', 29, 22, 0.15);
  out += scallop([1284, 362, 1304, 354, 1332, 355, 1348, 364, 1320, 372, 1292, 370], '#f6eefc', 31, 18, 0.15);
  // light spilling down the rain under the glow
  out += shard([1200, 386, 1392, 384, 1420, 470, 1340, 530, 1200, 500], '#8a80a8', 0.6);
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
  out += shard([880, 700, 880, 664, 1040, 656, 1200, 662, 1440, 666, 1600, 670, 1800, 662, 2000, 658, 2000, 700], '#63588a');
  // the sky's glare lying in the haze between the range and the ridge
  out += shard([1060, 612, 1140, 602, 1300, 600, 1500, 604, 1640, 602, 1620, 618, 1520, 630, 1420, 636, 1320, 644, 1240, 640, 1160, 626, 1090, 620], '#9590c8');
  out += shard([1180, 612, 1300, 608, 1420, 612, 1380, 626, 1300, 632, 1230, 626], '#a29dd2');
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
  // grass standing thick behind the boulder
  const behind: [number, string][] = [];
  for (let i = 0; i < 70; i++) {
    const x = -10 + r() * 260, y = 836 + Math.max(0, x - 150) * 0.5 + r() * 40, c = r();
    behind.push([y, blade(x, y, 40 + r() * 40, 0.5 + r() * 0.5, c < 0.3 ? GD : c < 0.6 ? G1 : c < 0.85 ? G2 : G3, 0.085)]);
  }
  behind.sort((p, q) => p[0] - q[0]);
  for (const b of behind) out += b[1];
  // the big boulder: lit left facet, dark right face and the wet lavender ridge
  out += cut([-6, 884, 45, 860, 85, 848, 125, 832, 190, 840, 232, 852, 262, 900, 290, 950, 310, 985, 314, 1012, -6, 1012], '#503f52', 5);
  out += shard([170, 855, 190, 842, 232, 854, 262, 900, 290, 950, 310, 985, 312, 1010, 180, 1010, 170, 985, 150, 900], '#4b3c4f');
  out += shard([232, 854, 262, 900, 290, 950, 310, 985, 312, 1010, 250, 1010, 235, 985, 215, 930, 225, 890, 215, 862], '#45384a');
  out += shard([45, 864, 85, 852, 125, 838, 170, 855, 150, 900, 60, 886], '#554556');
  out += shard([85, 848, 125, 832, 190, 840, 232, 852, 248, 882, 266, 904, 300, 964, 308, 990, 286, 950, 262, 922, 240, 902, 220, 884, 204, 852, 186, 847, 126, 840, 88, 853], '#dfbfea');
  out += shard([204, 852, 220, 884, 212, 880, 200, 858], '#b493b4');
  out += ink('M170 855L150 900L170 985M190 880L200 920M215 930L235 985M60 886L40 930', 3);
  out += cut([312, 1010, 322, 972, 345, 962, 380, 975, 400, 995, 412, 1010], '#504151', 4);
  out += shard([345, 962, 380, 975, 408, 1007, 384, 990, 356, 973], '#dbb7e7');
  // tall grass in the near corner, standing in front of the boulder: straight spikes over their own shadow
  out += shard([-10, 990, 60, 984, 140, 976, 230, 986, 300, 1004, 372, 1010, 300, 1036, 200, 1066, 100, 1102, 30, 1140, -10, 1140], '#2a2423');
  const spike = (x: number, y: number, h: number, a: number, fill: string) => {
    const tx = x + Math.cos(a) * h, ty = y - Math.sin(a) * h, w = 2.5 + h * 0.06;
    return shard([x - w, y, x - w * 0.2 + (tx - x) * 0.45, y + (ty - y) * 0.5, tx, ty, x + w * 0.9 + (tx - x) * 0.4, y + (ty - y) * 0.42, x + w, y], fill);
  };
  const tall: [number, string][] = [];
  for (let i = 0; i < 240; i++) {
    const x = -24 + r() * 400, mud = 1131 - x * 0.33, y = mud + 6 - r() * r() * 80, c = r();
    const h = (48 + r() * 78) * (1 - Math.max(0, x - 120) / 520), a = 0.92 + r() * 0.36;
    const tx = x + Math.cos(a) * h, ty = y - Math.sin(a) * h;
    if (ty < (tx < 130 ? 965 - tx * 0.4 : 962 + (tx - 130) * 0.2)) continue;
    tall.push([y, spike(x, y, h, a, c < 0.36 ? '#2a2423' : c < 0.64 ? G1 : c < 0.88 ? G2 : G3)]);
  }
  for (let i = 0; i < 5; i++) tall.push([1000 + i, spike(30 + i * 16 + r() * 8, 1020 + r() * 20, 96 + r() * 20, 1.0 + r() * 0.15, i % 2 ? G2 : G1)]);
  tall.sort((p, q) => p[0] - q[0]);
  for (const t of tall) out += t[1];
  return out;
}

/** The wet plain: lavender-grey flats on the left, trampled brown earth by the herd, and puddles. */
function plain(): string {
  let out = '';
  out += rect(0, 722, 2000, 409, { fill: '#554a55' });
  out += shard([0, 722, 2000, 722, 2000, 752, 1500, 748, 1100, 752, 700, 748, 0, 756], '#8a7078');
  out += shard([300, 754, 700, 748, 1100, 752, 1320, 750, 1280, 772, 1000, 780, 700, 784, 300, 780], '#5f5266');
  out += shard([300, 780, 700, 784, 1000, 780, 1280, 772, 1300, 800, 1000, 812, 700, 816, 300, 812], '#574b5d');
  out += shard([330, 812, 700, 816, 1000, 812, 900, 850, 760, 930, 560, 985, 400, 1000], '#665b66');
  out += shard([600, 900, 900, 850, 1200, 860, 1200, 956, 940, 914, 780, 940, 660, 968], '#5c5159');
  out += shard([900, 850, 1300, 860, 1500, 880, 1500, 1003, 1300, 982, 1200, 956], '#5f5053');
  out += shard([1300, 752, 2000, 752, 2000, 776, 1300, 772], '#735c62');
  out += shard([1300, 772, 2000, 776, 2000, 832, 1300, 822], '#4c3e48');
  out += shard([1500, 800, 1900, 806, 1900, 830, 1500, 826], '#6e5650');
  // lamplight from the house lying on the wet yard
  out += shard([940, 744, 1100, 742, 1300, 741, 1540, 743, 1540, 752, 1300, 750, 940, 752], '#826462');
  out += shard([962, 737, 1100, 734, 1262, 733, 1300, 736, 1520, 735, 1512, 741, 1380, 744, 1262, 745, 1100, 744, 1000, 745], '#a98e88');
  out += shard([1010, 737, 1100, 735, 1262, 734, 1272, 741, 1200, 744, 1100, 743, 1040, 744], '#e6c2b4');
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
  out += puddle([1020, 830, 1080, 824, 1120, 820, 1180, 816, 1250, 818, 1340, 816, 1380, 820, 1300, 828, 1240, 836, 1180, 834, 1140, 840, 1080, 836], 'M1140 829L1240 828');
  out += shard([1190, 820, 1290, 819, 1330, 822, 1262, 830, 1200, 829], '#f1e9f8');
  out += puddle([1205, 854, 1260, 851, 1305, 855, 1262, 861], 'M1230 855L1280 855');
  out += puddle([1320, 902, 1380, 896, 1420, 893, 1500, 896, 1540, 902, 1480, 906, 1500, 912, 1420, 910, 1380, 906], 'M1390 900L1480 900');
  out += puddle([1745, 884, 1800, 872, 1900, 870, 1990, 874, 2010, 884, 1960, 888, 1900, 884, 1860, 894, 1800, 890], 'M1820 878L1960 878');
  return out;
}

/** The ranch: fence, house, windmill and shed. */
function ranch(): string {
  const WOOD = '#3a3040';
  let out = '';
  // shed
  out += cut([1496, 700, 1552, 700, 1552, 728, 1496, 728], '#5a4f68', 2);
  out += cut([1490, 700, 1500, 690, 1548, 690, 1558, 700], '#8a7a9c', 2);
  // the porch: open posts on the left, deep shadow under the awning by the door
  out += rect(1122, 700, 62, 32, { fill: '#75698a' });
  out += rect(1160, 700, 96, 32, { fill: '#463c4c' });
  for (const x of [1123, 1147, 1183]) out += line(x, 700, x, 733, { stroke: '#2c2430', 'stroke-width': 2.5 });
  // gable end and the long side wall
  out += cut([1186, 690, 1217, 660, 1255, 690, 1255, 732, 1186, 732], '#5e5166', 2);
  out += cut([1255, 690, 1354, 690, 1354, 732, 1255, 732], '#564a5c', 2);
  out += shard([1186, 700, 1255, 700, 1255, 732, 1186, 732], '#4c4154');
  // the roof, wet and pale under the lightning, with a dark eave below it
  out += cut([1217, 657, 1309, 661, 1334, 666, 1359, 689, 1255, 688], '#ecd0ee', 2);
  out += shard([1217, 657, 1309, 661, 1320, 664, 1290, 662, 1230, 661], '#f8e8f8');
  out += ink('M1240 664L1262 686M1272 663L1296 687M1300 664L1322 688', 0.9, '#c9b0d4');
  out += line(1255, 690.5, 1359, 691, { stroke: '#2c2430', 'stroke-width': 3 });
  out += line(1181, 689, 1217, 658, { stroke: '#ecd0ee', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
  out += line(1180, 692, 1217, 661.5, { stroke: '#2c2430', 'stroke-width': 1.5 }) + line(1217, 661, 1255, 690, { stroke: '#2c2430', 'stroke-width': 2 });
  // porch roof and the awning that runs on across the gable wall
  out += cut([1117, 699, 1150, 691, 1186, 690, 1240, 693, 1228, 699, 1186, 698, 1119, 702], '#e0c6e6', 1.5);
  out += shard([1186, 698, 1228, 699, 1240, 693, 1242, 696, 1230, 702, 1186, 701], '#3a3040');
  // the stone chimney, spreading at its foot
  out += cut([1311, 650, 1331, 650, 1331, 678, 1337, 690, 1336, 732, 1307, 732, 1308, 690, 1311, 678], '#70504e', 2);
  out += shard([1311, 650, 1331, 650, 1331, 668, 1311, 672], '#a8786a') + shard([1309, 646, 1333, 646, 1333, 651, 1309, 651], '#d9c3e2');
  out += shard([1308, 700, 1336, 698, 1336, 732, 1307, 732], '#5a4046');
  out += ink('M1312 658h8M1322 664h8M1313 672h9M1320 682h12M1310 692h10M1322 700h12M1310 710h12M1321 720h13M1321 650v8M1316 664v8M1324 672v10M1318 692v8M1328 700v10M1316 710v10', 1.1, '#3a2a30');
  // lamplit windows, the door and the little outhouse
  const win = (x: number, y: number, w: number, h: number, fill = '#f4b660') =>
    rect(x, y, w, h, { fill, stroke: '#2c2430', 'stroke-width': 1.6 }) + line(x + w / 2, y, x + w / 2, y + h, { stroke: '#2c2430', 'stroke-width': 1.2 }) + line(x, y + h / 2, x + w, y + h / 2, { stroke: '#2c2430', 'stroke-width': 1.2 });
  out += win(1202, 702, 20, 17) + win(1272, 701, 14, 17) + win(1214, 672, 9, 11);
  out += rect(1336, 703, 6, 13, { fill: '#c98f58', stroke: '#2c2430', 'stroke-width': 1.2 });
  out += rect(1230, 704, 7, 17, { fill: '#2c2430' }) + rect(1163, 706, 5, 10, { fill: '#c98f58' });
  out += rect(1355, 705, 11, 27, { fill: '#6a5f78' }) + rect(1354, 702, 13, 4, { fill: '#e0c6e6' });
  // the yard fence, running in front of the house
  for (const x of [946, 978, 1010, 1042, 1074, 1106, 1140, 1196, 1262, 1300, 1327, 1345, 1370, 1450, 1484, 1516, 1548, 1580, 1612, 1644]) out += line(x, 714, x, 734, { stroke: WOOD, 'stroke-width': 3 });
  out += line(940, 718.5, 1672, 718.5, { stroke: WOOD, 'stroke-width': 2.5 }) + line(940, 725.5, 1672, 725.5, { stroke: WOOD, 'stroke-width': 2.5 });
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
  // puddles: ragged sheets of rain water, torn into long points by the ruts
  const WATER = '#a59cc6', PALE = '#c4b8da', GLARE = '#f1dff2';
  const puddle = (p: number[], fill: string = WATER) => shard(p.map((v, i) => (i % 2 ? v + 2 : v)), '#3b2a2e') + shard(p, fill);
  const A = [942, 985, 1000, 983, 1044, 984, 1000, 993, 997, 996, 1040, 1002, 1072, 1006, 1035, 1010, 960, 1012, 930, 1013, 907, 1020, 940, 1024, 962, 1029, 900, 1030, 905, 1036, 858, 1036, 875, 1030, 800, 1030, 752, 1028, 800, 1024, 850, 1018, 872, 1015, 840, 1012, 806, 1007, 860, 1003, 920, 1000, 960, 996, 985, 991];
  out += puddle(A);
  out += shard([942, 985, 1000, 983, 1044, 984, 1000, 993, 997, 996, 1040, 1002, 1072, 1006, 1035, 1010, 960, 1012, 930, 1013, 928, 1000, 960, 996, 985, 991], PALE);
  out += ink('M826 1004L822 1010M848 1003L846 1012M840 1024L836 1030M786 1025L780 1030M896 1002L897 1016M1024 984L1040 985', 3, '#e9defa');
  const B = [1040, 1044, 1128, 1036, 1115, 1030, 1150, 1028, 1200, 1030, 1237, 1034, 1195, 1040, 1150, 1046, 1143, 1047, 1180, 1052, 1265, 1058, 1225, 1064, 1200, 1068, 1236, 1078, 1180, 1082, 1150, 1086, 1145, 1090, 1165, 1094, 1120, 1098, 1090, 1100, 1085, 1108, 1055, 1108, 1000, 1104, 975, 1100, 1025, 1090, 1080, 1080, 1110, 1075, 1137, 1068, 1110, 1060, 1065, 1054, 1090, 1050, 1080, 1048];
  out += puddle(B);
  out += shard([1166, 1030, 1200, 1030, 1237, 1034, 1195, 1040, 1168, 1044], PALE) + shard([1166, 1052, 1180, 1052, 1265, 1058, 1225, 1064, 1200, 1068, 1236, 1078, 1180, 1082, 1160, 1084, 1164, 1066], PALE);
  out += shard([1128, 1030, 1166, 1030, 1168, 1044, 1146, 1046, 1166, 1052, 1164, 1066, 1172, 1068, 1160, 1076, 1158, 1094, 1118, 1097, 1116, 1080, 1106, 1076, 1136, 1068, 1118, 1058, 1118, 1040], GLARE);
  out += ink('M1006 1097L1000 1103M1024 1094L1018 1102M1084 1084L1078 1092M1206 1060L1204 1070', 3, '#e9defa');
  out += puddle([656, 1104, 700, 1100, 745, 1098, 760, 1092, 730, 1090, 760, 1088, 840, 1088, 870, 1090, 820, 1094, 790, 1098, 860, 1102, 880, 1106, 830, 1108, 800, 1110, 790, 1116, 720, 1116, 712, 1112, 730, 1108, 690, 1106], '#8f84b4');
  out += ink('M690 1104L700 1103M772 1090L764 1114', 2.5, '#cdbfe4');
  out += puddle([962, 1045, 982, 1042, 1002, 1045, 982, 1048], PALE) + puddle([1230, 1086, 1262, 1081, 1292, 1085, 1260, 1090], PALE) + puddle([1112, 1112, 1124, 1110, 1134, 1112, 1124, 1114], GLARE);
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
  out += cut([1478, 1140, 1490, 1118, 1508, 1080, 1548, 1064, 1570, 1040, 1592, 1020, 1650, 1006, 1700, 1000, 1766, 988, 1800, 1000, 1840, 1016, 1900, 1018, 1915, 1028, 1940, 1060, 1972, 1100, 1996, 1140], '#56465e', 5);
  // the shadow side and the black clefts between the facets
  out += shard([1762, 1046, 1800, 1050, 1850, 1066, 1880, 1062, 1918, 1060, 1940, 1060, 1972, 1100, 1996, 1140, 1736, 1140], '#241e22');
  out += shard([1800, 1004, 1840, 1016, 1900, 1018, 1915, 1028, 1936, 1060, 1880, 1062, 1850, 1066, 1800, 1050], '#4a3c50');
  out += shard([1760, 1046, 1800, 1050, 1756, 1140, 1708, 1140], '#4f4058');
  out += shard([1728, 1036, 1762, 1044, 1716, 1090, 1672, 1140, 1640, 1140, 1690, 1072], '#241e22');
  out += shard([1634, 1030, 1662, 1022, 1654, 1040, 1612, 1076, 1590, 1092], '#2a2228') + shard([1600, 1070, 1640, 1056, 1600, 1140, 1560, 1140], '#4c3e55');
  out += shard([1508, 1104, 1540, 1100, 1516, 1140, 1486, 1140], '#2a2228');
  out += shard([1664, 1030, 1728, 1036, 1690, 1072, 1650, 1064], '#63526c');
  // rain-wet light on the top planes and down the left edge
  out += shard([1592, 1020, 1650, 1006, 1648, 1010, 1630, 1028, 1596, 1032, 1574, 1062, 1545, 1096, 1526, 1106, 1550, 1068, 1572, 1040], LAV);
  out += shard([1650, 1006, 1700, 1000, 1766, 988, 1800, 1000, 1838, 1016, 1790, 1001, 1770, 997, 1745, 1006, 1750, 1014, 1700, 1010], LAV);
  out += shard([1678, 1026, 1750, 1016, 1728, 1036, 1690, 1030], LAV) + shard([1490, 1118, 1508, 1080, 1548, 1064, 1530, 1074, 1506, 1098], LAV);
  out += ink('M1745 1006L1750 1014M1838 1016L1880 1062M1800 1050L1850 1066', 2.5);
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
  out += shard([700, 950, 730, 944, 760, 946, 720, 954], W, 0.8);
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

/**
 * A heavy lock of hair along a cubic curve (root, two control points, tip): narrow at the root,
 * full in the middle and drawn out to a point.
 */
function tress(c: number[], w: number, fill: string, lineW = 0, root = 0.25): string {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c as [number, number, number, number, number, number, number, number];
  const L: string[] = [], B: string[] = [], steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
    const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
    const dx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2);
    const dy = 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2);
    const len = Math.hypot(dx, dy) || 1, h = (w / 2) * (root * u + (1 - root) * 3.3 * Math.pow(t, 0.7) * Math.pow(u, 1.1));
    L.push(`${n(x - (dy / len) * h)} ${n(y + (dx / len) * h)}`);
    B.unshift(`${n(x + (dy / len) * h)} ${n(y - (dx / len) * h)}`);
  }
  return path(`M${L.join('L')}L${B.join('L')}Z`, lineW ? { fill, ...ol(lineW) } : { fill });
}

/** Several locks as one mass of hair: a single outline round them all, no lines between them. */
const mass = (locks: (readonly [readonly number[], number])[], fill: string, lineW: number) =>
  locks.map(([c, w]) => tress([...c], w, fill, lineW * 2)).join('') + locks.map(([c, w]) => tress([...c], w, fill)).join('');

/** The rearing horse and its rider, seen from behind and to the left. */
function rider(): string {
  const HORSE = '#853e3a', LIT = '#e3a892', HDARK = '#5e2c2e', DEEP = '#241c1f', TAIL = '#9c4442', PINK = '#f3c4bc';
  const COAT = '#8a5b46', CSH = '#6f4a3e', CREAM = '#f7d3c6', SOCK = '#f1ddcf';
  let out = '';

  // the far hind leg and the dark under the tail: one black shape, bent at the hock
  out += curve([588, 812, 604, 850, 608, 900, 603, 917, 586, 922, 572, 938, 562, 966, 554, 1002, 546, 1040, 541, 1066, 540, 1077,
    494, 1077, 497, 1060, 503, 1030, 511, 994, 519, 962, 534, 928, 548, 895, 556, 860, 570, 830], [10, 11], DEEP, 3.5);

  // the tail: one mass streaming back from the dock, breaking into long locks that curl down
  const tail: (readonly [readonly number[], number])[] = [
    [[594, 800, 560, 804, 505, 834, 458, 866], 30], [[593, 803, 540, 812, 462, 856, 424, 904], 44],
    [[592, 805, 520, 814, 398, 892, 412, 984], 54], [[591, 807, 528, 830, 418, 934, 446, 1015], 52],
    [[590, 809, 544, 848, 462, 936, 479, 990], 46], [[589, 812, 556, 858, 496, 914, 500, 956], 40]];
  const core = [594, 797, 562, 806, 524, 826, 490, 846, 462, 868, 446, 900, 462, 928, 494, 930, 522, 912, 548, 884, 570, 850, 586, 820];
  out += curve(core, [0], TAIL, 7) + mass(tail, TAIL, 3.5) + curve(core, [0], TAIL);
  // the shadowed locks nearest the body, the dark between the locks and the light along the top
  out += tress([589, 812, 556, 858, 496, 914, 500, 954], 30, '#7c3035') + tress([590, 810, 546, 850, 470, 934, 480, 986], 14, '#7c3035');
  out += tress([566, 846, 540, 884, 506, 916, 498, 946], 9, DEEP) + tress([536, 872, 504, 904, 470, 940, 474, 980], 8, DEEP);
  out += tress([498, 892, 466, 922, 436, 958, 442, 1004], 8, DEEP) + tress([474, 880, 440, 906, 412, 940, 412, 972], 7, DEEP);
  out += tress([540, 838, 496, 862, 430, 910, 418, 962], 10, '#b4564e');
  out += tress([592, 800, 558, 804, 506, 831, 462, 863], 8, PINK) + tress([520, 842, 492, 856, 456, 878, 430, 900], 6, PINK);

  // the barrel, chest, neck and head in one outline
  out += curve([704, 660, 708, 632, 716, 606, 728, 584, 744, 564, 762, 550, 778, 543, 792, 541, 808, 545, 822, 553, 836, 569, 848, 587, 858, 600,
    865, 610, 867, 621, 862, 631, 852, 640, 842, 637, 830, 626, 816, 618, 804, 615, 797, 636, 800, 658, 810, 678, 824, 694, 832, 712, 833, 736,
    826, 762, 806, 786, 800, 806, 788, 830, 768, 852, 748, 866, 722, 876, 700, 840, 692, 780, 694, 720], [0, 16, 20], HORSE, 4);
  // the dark of the belly
  out += curve([722, 876, 748, 866, 768, 852, 788, 830, 800, 806, 806, 786, 796, 772, 776, 796, 750, 816, 726, 826, 706, 830], [0, 5], DEEP);
  // shadow down the crest and under the jaw, the darker muzzle
  out += curve([754, 556, 740, 578, 727, 604, 716, 636, 708, 662, 758, 670, 760, 640, 764, 604, 768, 574], [0, 4, 5], HDARK);
  out += curve([804, 606, 820, 603, 836, 610, 848, 624, 852, 640, 842, 637, 830, 626, 816, 618, 804, 615], [0, 4, 8], DEEP);
  out += curve([804, 615, 797, 636, 799, 652, 808, 640, 812, 624], [0], HDARK);
  out += curve([853, 604, 865, 610, 867, 621, 862, 631, 852, 640, 846, 630, 850, 618], [0, 4], '#6a3030');
  // light down the nose, the front of the neck and the chest
  out += curve([822, 553, 836, 569, 848, 587, 858, 600, 851, 596, 839, 579, 828, 562], [0, 3], LIT);
  out += curve([795, 616, 796, 638, 800, 658, 808, 674, 797, 654, 791, 634], [0, 3], LIT);
  out += curve([808, 674, 824, 694, 832, 712, 833, 738, 825, 716, 817, 698], [0, 3], LIT);
  out += curve([776, 660, 792, 672, 808, 692, 798, 686, 786, 676], [0, 2], LIT);
  out += ink('M742 628Q756 652 778 662M766 598Q770 626 788 646', 3);

  // the hindquarters and the near hind leg: round croup, heavy thigh, hock pointing back, cannon and hoof
  out += curve([594, 800, 604, 782, 625, 768, 655, 760, 690, 762, 706, 776, 714, 802, 719, 835, 722, 862, 716, 884, 700, 903, 678, 920, 658, 936,
    646, 952, 642, 970, 645, 990, 652, 1010, 662, 1030, 674, 1048, 689, 1067, 686, 1071, 640, 1071, 638, 1050, 636, 1028, 630, 1005, 621, 984,
    609, 962, 606, 940, 602, 905, 598, 870, 595, 835], [0, 20, 21, 26], HORSE, 4);
  // shadow under the bedroll and down the back of the thigh
  out += curve([596, 796, 606, 779, 630, 767, 660, 761, 692, 764, 696, 778, 662, 773, 634, 779, 612, 792], [0, 5], DEEP);
  out += curve([596, 812, 596, 835, 599, 870, 603, 905, 607, 940, 609, 962, 621, 981, 617, 950, 613, 910, 609, 870, 606, 835], [0], HDARK);
  // the light along the flank and stifle, and down the front of the cannon
  out += curve([698, 836, 704, 850, 708, 866, 712, 852, 719, 868, 716, 884, 704, 899, 709, 882, 706, 866, 701, 852], [0, 3, 6], CREAM);
  out += curve([645, 956, 643, 972, 646, 990, 652, 1006, 652, 988, 650, 972], [0, 3], '#c98572');
  // the creases between the muscles
  out += tress([625, 842, 630, 860, 638, 876, 646, 890], 7, DEEP) + tress([632, 912, 626, 926, 620, 940, 616, 956], 5, DEEP);
  out += tress([626, 950, 632, 962, 635, 974, 634, 988], 4, DEEP);
  // the white sock and the hoof
  out += curve([632, 1012, 652, 1008, 662, 1030, 674, 1048, 682, 1058, 689, 1067, 686, 1071, 640, 1071, 638, 1050, 636, 1026], [0, 1, 6, 7], SOCK, 2.5);
  out += curve([634, 1012, 638, 1040, 641, 1068, 651, 1068, 649, 1044, 643, 1016], [0, 2, 3], '#c9a892');
  out += shard([641, 1062, 672, 1063, 688, 1067, 686, 1072, 640, 1072], DEEP);

  // the far foreleg, a dark shape tucked under the near one
  out += curve([800, 772, 820, 758, 842, 748, 862, 742, 874, 742, 868, 756, 850, 766, 828, 778, 808, 790], [4], DEEP, 3);
  // the near foreleg: forearm thrust forward, knee bent, cannon hanging to the hoof
  out += curve([822, 724, 842, 714, 860, 706, 874, 705, 886, 716, 891, 736, 898, 756, 906, 777, 909, 786, 903, 798, 884, 794, 883, 774, 877, 754, 871, 738,
    856, 744, 838, 754, 822, 768, 806, 784, 800, 760, 808, 738], [4, 9, 10, 13], HORSE, 4);
  out += curve([826, 720, 838, 730, 832, 760, 812, 780, 799, 772, 802, 745, 812, 730], [], HORSE);
  out += curve([806, 784, 822, 768, 838, 754, 856, 744, 871, 738, 866, 728, 850, 733, 832, 742, 814, 756, 802, 772], [0, 4], DEEP);
  out += curve([871, 738, 877, 754, 883, 774, 884, 794, 891, 776, 885, 754, 878, 735], [0, 3], DEEP);
  out += curve([828, 722, 842, 714, 860, 706, 874, 705, 886, 716, 873, 712, 858, 713, 840, 721], [0, 4], LIT);
  out += curve([887, 720, 892, 738, 899, 757, 906, 777, 899, 769, 892, 750], [0, 3], LIT);
  out += ink('M836 706Q826 720 826 738', 3);
  out += curve([883, 772, 895, 766, 906, 777, 909, 786, 903, 798, 884, 797], [0, 5], SOCK, 2.5);
  out += curve([867, 805, 880, 797, 904, 798, 901, 814, 893, 828, 880, 836, 870, 827, 865, 815], [2], DEEP, 2.5);
  out += curve([893, 800, 903, 799, 900, 814, 893, 823], [0, 1], '#e8cdbc');

  // eye, nostril and mouth
  out += curve([820, 563, 828, 560, 836, 566, 830, 571, 823, 569], [0, 2], DEEP) + circle(829, 565, 1.5, { fill: SOCK });
  out += ink('M818 559Q828 554 838 561', 2.5);
  out += ellipse(860, 612, 2.6, 4.4, { fill: DEEP, transform: 'rotate(20 860 612)' }) + ink('M862 631Q852 634 844 627', 2.2);

  // the mane, blown back off the crest: heavy dark locks low on the neck, lit ones from the poll
  out += mass([[[724, 606, 708, 622, 698, 645, 693, 672], 22], [[734, 584, 712, 596, 698, 620, 688, 646], 26], [[746, 566, 722, 574, 704, 594, 690, 618], 26],
    [[760, 552, 738, 554, 718, 570, 700, 594], 26]], '#3a1c22', 3);
  out += tress([736, 584, 722, 600, 712, 620, 706, 640], 5, '#93403c') + tress([752, 562, 734, 572, 722, 586, 716, 594], 5, '#93403c');
  out += tress([726, 608, 716, 626, 708, 646, 702, 660], 4, '#93403c');
  const flying: (readonly [readonly number[], number])[] = [[[776, 544, 754, 538, 728, 550, 705, 571], 26], [[790, 540, 770, 526, 744, 528, 720, 541], 17],
    [[784, 539, 768, 522, 752, 518, 738, 523], 8], [[768, 548, 750, 552, 734, 562, 722, 578], 14]];
  out += mass(flying.map(([c, w]) => [c.map((v, i) => (i % 2 ? v + 5 : v + 3)), w] as const), '#2f161c', 3);
  out += mass(flying, '#64292e', 3);
  out += tress([786, 535, 768, 523, 745, 525, 724, 537], 3.5, PINK) + tress([770, 539, 750, 532, 728, 542, 708, 564], 4, PINK);
  // stray spikes torn loose by the wind
  out += tress([752, 548, 736, 540, 722, 540, 708, 546], 7, '#3a1c22') + tress([736, 572, 718, 572, 704, 578, 690, 590], 8, '#3a1c22');
  out += tress([726, 600, 708, 602, 696, 610, 684, 624], 8, '#3a1c22') + tress([764, 534, 752, 524, 742, 520, 730, 520], 5, '#3a1c22');

  // ears
  out += curve([764, 546, 761, 530, 765, 519, 774, 530, 781, 543], [2], '#7a3836', 3);
  out += curve([791, 545, 795, 526, 800, 513, 807, 528, 811, 548], [2], HORSE, 3.5);
  out += curve([796, 543, 799, 524, 804, 533, 806, 545], [1], DEEP);
  // bridle
  const straps = 'M797 543L811 559L843 611M811 559L825 552M811 559Q806 584 809 606M829 591L855 597';
  out += ink(straps, 5.5) + ink(straps, 2.2, '#7a3a3c');
  out += circle(811, 559, 4.2, { fill: '#d9a85a', stroke: OUT, 'stroke-width': 1.5 }) + circle(843, 612, 5, { fill: '#d9a85a', stroke: OUT, 'stroke-width': 1.8 }) + circle(843, 612, 1.8, { fill: OUT });
  // breast collar and reins, taut from the bit to the hand
  out += ink('M722 676Q776 682 820 690', 7) + ink('M722 676Q776 682 820 690', 3, '#7a3a3c');
  const reins = 'M712 601L800 629Q828 637 842 616';
  out += ink(reins, 6.5) + ink(reins, 2.5, '#a05a4c') + ink('M841 618Q812 650 770 636Q740 624 716 606', 3, '#2a181c');

  // the saddle under the rider's leg
  out += curve([696, 662, 724, 660, 748, 678, 766, 706, 776, 740, 778, 772, 756, 782, 720, 760, 694, 730], [0], '#6a3038', 3);

  // the duster's skirt blown back to the left: the dark lining first, then the cloth in broad folds
  out += curve([540, 630, 505, 648, 470, 657, 430, 663, 400, 672, 378, 685, 364, 699, 380, 708, 394, 724, 404, 744, 390, 756, 370, 769, 378, 784, 392, 794,
    430, 800, 468, 814, 479, 794, 520, 820, 528, 798, 558, 786, 576, 768, 602, 734, 648, 700, 656, 648, 604, 630],
    [6, 11, 13, 15, 16, 17, 18, 19], DEEP, 4.5);
  out += curve([368, 697, 400, 675, 432, 666, 470, 660, 506, 651, 545, 636, 604, 633, 652, 648, 648, 698, 604, 730, 566, 758, 538, 782, 520, 802, 502, 776,
    500, 724, 450, 746, 400, 766, 374, 769, 396, 752, 418, 730, 400, 702], [0, 12, 13, 14, 17, 19, 20], COAT);
  // fold shadows
  out += curve([598, 648, 546, 664, 492, 690, 452, 712, 500, 700, 556, 680], [0, 3], DEEP);
  out += curve([548, 698, 508, 714, 470, 742, 512, 730], [0, 2], DEEP);
  out += curve([618, 658, 592, 688, 560, 742, 588, 714, 614, 684], [0, 2], DEEP);
  out += curve([646, 688, 612, 714, 588, 748, 626, 728], [0, 2], DEEP);
  out += curve([502, 776, 520, 802, 538, 782, 566, 758, 600, 732, 560, 746, 524, 760], [0, 1, 4], CSH);
  // the light along the top of each fold
  out += curve([366, 698, 400, 676, 432, 667, 470, 661, 506, 652, 522, 650, 490, 665, 450, 673, 415, 685, 390, 699], [0, 5], CREAM);
  out += curve([452, 698, 490, 676, 530, 658, 566, 648, 536, 665, 500, 683], [0, 3], CREAM);
  out += curve([372, 768, 404, 750, 440, 733, 500, 708, 560, 690, 522, 712, 500, 723, 450, 746, 402, 767], [0, 4], CREAM);

  // trousers and boot in the stirrup
  out += curve([648, 672, 680, 668, 716, 678, 744, 696, 756, 716, 768, 745, 780, 770, 790, 790, 768, 800, 756, 775, 746, 756, 734, 744, 700, 734, 660, 726, 646, 700],
    [7, 8], '#45394a', 3.5);
  out += curve([660, 726, 700, 734, 734, 744, 746, 756, 768, 800, 774, 794, 752, 748, 740, 728, 700, 716, 652, 708], [0, 4], '#2c2430');
  out += curve([700, 675, 722, 681, 745, 697, 757, 718, 765, 738, 758, 741, 750, 722, 740, 704, 720, 687], [0, 4, 5], '#cdb8ea');
  // the stirrup leather hides the shin
  out += curve([748, 738, 762, 731, 772, 748, 782, 768, 791, 788, 770, 799, 762, 778, 754, 758], [0, 1, 4, 5], '#51312d', 3);
  out += ink('M764 740Q774 760 783 782', 2, '#7a4a44');
  out += curve([766, 790, 790, 782, 800, 792, 822, 787, 830, 793, 826, 802, 808, 814, 800, 822, 784, 836, 772, 828, 774, 812], [8, 9], '#744442', 3.5);
  out += curve([802, 793, 822, 788, 828, 794, 808, 800], [0, 2], '#e8c4b0');
  out += shard([774, 814, 800, 808, 806, 819, 784, 834], '#3f2428');
  out += ink('M787 786Q789 806 806 812', 7) + ink('M787 786Q789 806 806 812', 3.5, '#eedfd0');

  // the bedroll behind the saddle
  out += limb([677, 722, 0, 677, 766, 0, 639, 761, 0.03, 593, 781, 0.03, 566, 792, 0.03, 557, 778, 0.3, 560, 765, 0.2, 584, 751, 0.03, 630, 731, 0.03], '#b27b66', 3.5);
  out += curve([562, 768, 584, 753, 630, 733, 674, 725, 674, 734, 632, 742, 590, 760, 566, 774], [0, 3], '#e0b49c');
  out += shard([566, 790, 593, 779, 639, 759, 676, 764, 676, 753, 636, 749, 592, 768, 562, 780], '#7c5448');
  out += ink('M600 745Q594 762 604 776M626 734Q620 750 630 764M578 756Q572 772 582 784M648 728Q643 744 650 760', 3, '#5c3d3a');
  out += ellipse(678, 744, 20, 23, { fill: '#c69a80', ...ol(3.5) });
  out += ink('M678 744q6 -3 7 3q0 9 -9 9q-12 -1 -11 -13q2 -12 15 -11q14 2 13 16', 2.5, '#7c5a48');
  // the saddlebag
  out += curve([690, 762, 712, 750, 736, 740, 752, 774, 767, 808, 752, 822, 736, 832, 720, 822, 706, 800, 694, 782], [0, 2, 4, 6], '#6a4450', 3.5);
  out += curve([690, 762, 712, 750, 736, 740, 753, 774, 742, 784, 722, 790, 700, 790], [0, 2, 3], '#82535a', 2.5);
  out += ink('M724 764L744 802', 5, '#3a2228') + rect(730, 774, 8, 13, { fill: '#d9a85a', stroke: OUT, 'stroke-width': 1.5, transform: 'rotate(-26 734 780)' });

  // the coat: a broad rounded back leaning into the neck
  out += curve([598, 534, 625, 530, 652, 537, 672, 550, 678, 575, 674, 600, 664, 625, 656, 650, 604, 636, 546, 642, 535, 622, 538, 600, 548, 576, 562, 556, 578, 543],
    [7, 9], COAT, 4);
  out += curve([540, 600, 549, 577, 562, 558, 574, 548, 566, 572, 554, 600, 546, 628], [0, 6], CSH);
  out += curve([563, 557, 574, 547, 590, 540, 582, 549, 570, 559], [0, 2], CREAM);
  // the dark between the arm and the back, the waist creases, seams and belt
  out += curve([640, 566, 648, 590, 656, 618, 652, 644, 626, 636, 636, 610, 634, 586], [0, 3, 4], DEEP);
  out += ink('M546 610Q580 598 612 605Q630 609 644 602', 5);
  out += ink('M603 546Q588 574 574 603M592 604L600 596', 2.5);
  out += cut([556, 621, 603, 614, 606, 626, 559, 636], '#7d5244', 3);
  out += circle(564, 627, 3, { fill: '#e8c088', stroke: OUT, 'stroke-width': 1.2 }) + circle(594, 622, 3, { fill: '#e8c088', stroke: OUT, 'stroke-width': 1.2 });
  // the arm reaching for the reins, and the hand
  out += curve([700, 593, 711, 591, 719, 599, 715, 609, 702, 613], [0, 4], '#b9654e', 2.5);
  out += curve([664, 549, 676, 562, 681, 584, 686, 596, 697, 599, 700, 613, 682, 622, 664, 631, 650, 620, 644, 596, 648, 568], [4, 5], COAT, 3.5);
  out += curve([664, 631, 682, 622, 700, 613, 698, 606, 680, 612, 660, 612, 652, 620], [0, 2], CSH);
  out += curve([668, 556, 676, 566, 680, 584, 674, 578, 670, 566], [0, 2], CREAM);
  out += ink('M662 572Q668 590 660 606M692 600L695 613', 2.2);
  // collar
  out += curve([598, 533, 628, 528, 656, 536, 673, 550, 650, 546, 626, 541, 600, 545], [0, 3, 6], '#7d5244', 3);
  out += curve([640, 535, 656, 537, 672, 549, 652, 545], [0, 2], CREAM);

  // head, hair and hat
  out += curve([606, 511, 650, 507, 660, 512, 658, 530, 650, 541, 628, 543, 610, 541, 600, 534, 594, 526, 600, 518], [], DEEP, 3);
  out += tress([606, 516, 596, 515, 588, 518, 581, 524], 5, DEEP) + tress([614, 536, 607, 540, 603, 545, 602, 551], 5, DEEP);
  out += tress([604, 524, 596, 526, 590, 530, 586, 536], 5, DEEP) + tress([604, 530, 598, 534, 594, 538, 592, 543], 4, DEEP);
  out += curve([655, 512, 664, 513, 666, 520, 671, 526, 666, 528, 666, 533, 659, 535, 655, 526], [3], '#a86652', 2);
  out += curve([653, 527, 666, 531, 666, 540, 657, 546, 648, 541], [], DEEP);
  out += curve([581, 507, 598, 499, 614, 500, 640, 500, 664, 497, 680, 490, 695, 494, 686, 505, 664, 512, 640, 517, 615, 520, 594, 516], [0, 6], '#764746', 3.5);
  out += curve([656, 506, 678, 499, 692, 495, 684, 504, 664, 510], [2], DEEP);
  out += curve([610, 504, 611, 486, 617, 472, 632, 474, 645, 476, 660, 470, 665, 480, 667, 500, 640, 507], [0, 2, 5, 7], '#764746', 3.5);
  out += curve([648, 477, 659, 473, 663, 481, 664, 494, 652, 496], [], '#9a625c');
  out += ellipse(630, 477, 8, 2.4, { fill: DEEP, transform: 'rotate(6 630 477)' });
  out += curve([612, 497, 640, 501, 664, 493, 665, 501, 640, 508, 612, 505], [0, 2, 3, 5], '#3f2428');
  out += curve([584, 507, 598, 500, 618, 501, 604, 507, 592, 511], [0, 2], '#c9908a');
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
