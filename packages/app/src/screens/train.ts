// Boarding the train: the rider gallops along a canyon trestle beside the locomotive and reaches
// for the rail of the first car. Design: Same-art-direction-as-the-reference-exac10.png
import {
  EVENING, INK, PAPER, PAPER_LIGHT, circle, compass, dSmooth, ellipse, g, horsePanel, line, logoPlaque, n, objectiveCard,
  paper, path, pine, poly, rect, riderBack, ridge, rng, skyBands, svgDoc, text,
} from '@dustline/render';
import type { SkyPalette } from '@dustline/render';

const P: SkyPalette = EVENING;
const IRON = '#605053', IRON_LIT = '#8b6f73', IRON_DARK = '#3d3333';
const BRASS = '#fda958', BRASS_LIT = '#fdd08a', BRASS_DARK = '#c8763a';
const RED_LIT = '#dd6a4b', RED_MID = '#b65746', RED_DARK = '#8a433c';
const WOOD_LIT = '#e8915d', WOOD = '#d38052', WOOD_SIDE = '#b0623f';
const SOOT = '#25201e';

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

const SKY = ['#dc6441', '#f57341', '#fd9e4f', '#fecc75'];
const CLOUD = '#fcdbb0', CLOUD_SHADE = '#8a6d79';
const FAR0 = '#a5b3db', FAR1 = '#939dcf', FAR2 = '#8a89ba', FAR3 = '#8173a9';
const MESA_LIT = '#f69883', MESA_PINK = '#e192a7', MESA_SHADE = '#8673ac', STRIPE = '#fbd6a4';
const CLIFF = '#f67e5a', CLIFF_LIT = '#fc9976', CLIFF_SHADE = '#7a5475', CLIFF_DEEP = '#684b69';
const CAP = '#fcb565', CAP_LIT = '#fdc47c', CAP_SHADE = '#e89a5c';
const PINE = '#5f5c68', PINE_FAR = '#736981';
const RIVER = '#8ea3c1', RIVER_LIT = '#f3dcc0', RIVER_SHADE = '#6e6f9a';

const sm = (p: number[], fill: string, a: Record<string, string | number> = {}) => path(dSmooth(p, true), { fill, ...a });
const pg = (p: number[], fill: string, a: Record<string, string | number> = {}) => poly(p, { fill, ...a });

/** Path data for a row of billows through the given points, each bulging to the left of travel. */
function dBumps(p: number[], k = 0.58, move = true): string {
  let d = move ? `M${n(p[0]!)} ${n(p[1]!)}` : `L${n(p[0]!)} ${n(p[1]!)}`;
  for (let i = 2; i < p.length; i += 2) {
    const r = Math.hypot(p[i]! - p[i - 2]!, p[i + 1]! - p[i - 1]!) * k;
    d += `A${n(r)} ${n(r)} 0 0 1 ${n(p[i]!)} ${n(p[i + 1]!)}`;
  }
  return d;
}

/** A billowing shape: scalloped along `top`, straight along `base` (which runs back to the start). */
function billow(top: number[], base: number[], fill: string, k = 0.58): string {
  let d = dBumps(top, k);
  for (let i = 0; i < base.length; i += 2) d += `L${n(base[i]!)} ${n(base[i + 1]!)}`;
  return path(d + 'Z', { fill });
}

/** A scalloped closed shape, billows all the way round (points clockwise). */
function billowRing(p: number[], fill: string, k = 0.58): string {
  return path(dBumps([...p, p[0]!, p[1]!], k) + 'Z', { fill });
}

/** A small conifer silhouette standing on x,y. */
function tree(x: number, y: number, h: number, fill = PINE): string {
  const w = h * 0.26;
  return pg([x, y - h, x + w * 0.55, y - h * 0.62, x + w * 0.3, y - h * 0.62, x + w * 0.85, y - h * 0.3, x + w * 0.45, y - h * 0.3, x + w, y,
    x - w, y, x - w * 0.45, y - h * 0.3, x - w * 0.85, y - h * 0.3, x - w * 0.3, y - h * 0.62, x - w * 0.55, y - h * 0.62], fill);
}
function trees(list: number[], fill = PINE): string {
  let out = '';
  for (let i = 0; i < list.length; i += 3) out += tree(list[i]!, list[i + 1]!, list[i + 2]!, fill);
  return out;
}

/** Crevice shadows on a cliff face: x, top, width, depth, lean for each. */
function slabs(list: number[], fill: string, opacity = 1): string {
  let d = '';
  for (let i = 0; i < list.length; i += 5) {
    const x = list[i]!, y = list[i + 1]!, w = list[i + 2]!, h = list[i + 3]!, lean = list[i + 4]!;
    d += `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w * 0.8 + lean * 0.5)} ${n(y + h * 0.55)}L${n(x + w * 0.5 + lean)} ${n(y + h)}L${n(x + w * 0.2 + lean * 0.6)} ${n(y + h * 0.6)}Z`;
  }
  return path(d, { fill, opacity });
}

function sky(): string {
  let out = rect(-10, -10, 2020, 100, { fill: SKY[0]! }) + rect(-10, 88, 2020, 116, { fill: SKY[1]! }) + rect(-10, 202, 2020, 110, { fill: SKY[2]! })
    + rect(-10, 310, 2020, 300, { fill: SKY[3]! });
  // upper left cloud
  out += billow([22, 193, 50, 181, 92, 172, 128, 160, 168, 156, 206, 166, 218, 181, 254, 186, 300, 197], [300, 199, 200, 194, 22, 195], CLOUD);
  out += pg([10, 195, 60, 188, 150, 187, 214, 190, 240, 197, 170, 202, 60, 202], CLOUD_SHADE) + pg([40, 201, 170, 200, 250, 197, 330, 203, 200, 205], CLOUD);
  // lower left cloud
  out += billow([-10, 300, 36, 290, 76, 285, 112, 296, 130, 308, 168, 318, 204, 327], [204, 329, -10, 324], CLOUD);
  out += pg([-10, 312, 60, 312, 130, 316, 170, 326, 90, 330, -10, 328], CLOUD_SHADE) + pg([-10, 327, 90, 329, 180, 325, 232, 330, 120, 333, -10, 332], CLOUD);
  // the bank on the right
  out += pg([1140, 237, 1240, 226, 1500, 200, 1700, 196, 1850, 208, 1930, 240, 1800, 247, 1700, 250, 1590, 258, 1570, 270, 1440, 270, 1340, 262, 1240, 252, 1160, 244], CLOUD_SHADE);
  out += billow([1150, 236, 1206, 225, 1262, 208, 1276, 186, 1312, 170, 1344, 164, 1384, 150, 1416, 138, 1440, 110, 1472, 90, 1512, 83, 1552, 88, 1584, 104,
    1596, 126, 1640, 150, 1692, 150, 1722, 166, 1764, 186, 1832, 196, 1852, 211], [1760, 196, 1700, 206, 1620, 206, 1562, 186, 1504, 190, 1484, 210, 1380, 222, 1250, 229], CLOUD);
  out += billowRing([1566, 150, 1570, 118, 1590, 104, 1622, 118, 1636, 146, 1660, 166, 1612, 172], CLOUD_SHADE, 0.6);
  out += pg([1236, 240, 1330, 236, 1410, 240, 1360, 246, 1280, 246], CLOUD) + pg([1590, 258, 1700, 250, 1800, 246, 1700, 256], CLOUD);
  // small clouds low on the right
  out += billow([1566, 348, 1640, 338, 1680, 325, 1702, 310, 1732, 305, 1752, 319, 1790, 335, 1834, 348], [1834, 350, 1566, 350], CLOUD);
  out += pg([1616, 343, 1700, 339, 1790, 343, 1844, 350, 1700, 353, 1600, 350], CLOUD_SHADE) + pg([1560, 350, 1700, 353, 1850, 350, 1700, 356], CLOUD);
  out += billow([1940, 356, 1970, 346, 2010, 340], [2010, 357], CLOUD) + pg([1950, 354, 2010, 352, 2010, 358, 1940, 357], CLOUD_SHADE);
  return out;
}

/** The locomotive's smoke, rolling back over the train to the stove pipe of the first coach. */
function smoke(): string {
  let out = '';
  // the shaded body of the plume, ragged underneath and thinning to the coach's stove pipe
  out += billowRing([392, 140, 430, 125, 520, 110, 700, 105, 800, 150, 900, 130, 1040, 105, 1090, 180, 1104, 240, 1200, 290, 1296, 384, 1336, 436, 1342, 458,
    1327, 460, 1306, 434, 1264, 428, 1233, 407, 1185, 397, 1169, 370, 1117, 365, 1085, 349, 1043, 344, 1012, 307, 975, 331, 933, 328, 906, 307, 864, 305,
    827, 323, 785, 307, 748, 281, 696, 281, 664, 255, 617, 249, 590, 223, 522, 234, 480, 218, 440, 196, 405, 170], CLOUD_SHADE, 0.56);
  // lit heads, each with the shade curling up into it from below
  out += billowRing([390, 131, 401, 118, 433, 107, 469, 113, 485, 94, 522, 86, 548, 96, 556, 120, 548, 139, 512, 128, 500, 150, 470, 134, 433, 123], CLOUD, 0.56);
  out += billowRing([548, 100, 590, 110, 627, 118, 648, 104, 675, 94, 738, 94, 775, 108, 796, 139, 843, 165, 858, 200, 840, 243, 800, 246, 790, 222, 770, 185,
    756, 181, 765, 215, 720, 216, 716, 190, 690, 160, 677, 157, 690, 190, 640, 205, 627, 197, 611, 165, 580, 144, 548, 139], CLOUD, 0.56);
  out += billowRing([817, 148, 854, 124, 906, 116, 948, 96, 985, 88, 1043, 94, 1075, 118, 1080, 144, 1104, 165, 1106, 192, 1090, 218, 1027, 244, 990, 244,
    985, 213, 959, 244, 954, 218, 927, 192, 885, 184, 864, 186, 851, 163, 838, 150], CLOUD, 0.56);
  out += billowRing([1017, 157, 1040, 163, 1050, 186, 1080, 196, 1076, 226, 1060, 252, 1030, 262, 1000, 250, 1004, 222, 1028, 200], CLOUD_SHADE, 0.56);
  // the trail sinking toward the coach
  out += billowRing([1064, 236, 1106, 234, 1127, 260, 1159, 255, 1206, 276, 1217, 323, 1248, 328, 1291, 349, 1306, 381, 1333, 407, 1343, 439, 1325, 420,
    1296, 396, 1264, 376, 1233, 360, 1200, 330, 1170, 318, 1135, 296, 1100, 280, 1070, 262], CLOUD, 0.56);
  return out;
}

/** The far country behind the engine on the left. */
function landLeft(): string {
  let out = '';
  out += pg([-10, 398, 20, 384, 40, 367, 76, 366, 92, 372, 130, 378, 200, 396, 330, 420, -10, 430], '#9a8ec0');
  out += pg([18, 386, 40, 368, 60, 367, 72, 398, 30, 400], '#da99a7') + pg([140, 381, 168, 388, 190, 404, 160, 402], '#da99a7');
  out += pg([-10, 400, 120, 396, 260, 404, 420, 412, 420, 470, -10, 470], '#8289b8');
  out += pg([-10, 420, 60, 416, 140, 419, 230, 424, 330, 436, 330, 470, -10, 470], '#6f74a8');
  // the far wall of the canyon
  out += pg([-10, 432, 50, 428, 120, 430, 196, 434, 250, 440, 250, 470, -10, 470], '#ed9587');
  out += slabs([36, 430, 12, 30, 4, 66, 429, 8, 34, 3, 100, 430, 14, 32, 6, 140, 432, 10, 30, 4, 176, 434, 14, 26, 5], '#8f78b0');
  out += pg([-10, 458, 30, 462, 60, 456, 100, 464, 150, 458, 200, 462, 250, 458, 330, 470, 330, 500, -10, 500], '#8486b1');
  out += trees([6, 482, 34, 22, 484, 26, 36, 486, 30, 52, 488, 24, 66, 490, 26], '#5f6385');
  // grassy benches
  out += pg([-10, 478, 40, 482, 100, 490, 150, 502, 196, 518, 240, 540, 240, 560, -10, 560], '#fbb46c');
  out += pg([70, 482, 120, 484, 170, 494, 190, 504, 120, 500, 80, 494], '#d39287');
  out += trees([40, 506, 20, 62, 508, 16, 84, 509, 18, 100, 511, 14, 118, 514, 16, 136, 516, 12, 150, 520, 12], PINE_FAR);
  out += pg([-10, 524, 60, 522, 140, 528, 200, 536, 240, 548, -10, 552], '#a08a9a') + trees([30, 544, 12, 76, 546, 10, 124, 549, 9], PINE_FAR);
  out += pg([-10, 546, 80, 548, 150, 554, 210, 566, 230, 600, -10, 600], CAP);
  // the near wall under the engine's nose
  out += pg([-10, 560, 40, 558, 90, 564, 150, 566, 200, 580, 220, 620, 220, 700, -10, 700], '#ee8a68');
  out += slabs([22, 566, 10, 60, 8, 50, 562, 14, 120, 18, 96, 568, 12, 70, 10, 126, 570, 18, 110, 16, 170, 578, 16, 90, 10], '#b0708a');
  out += pg([-10, 640, 40, 650, 60, 690, -10, 700], '#b0708a') + path('M70 580L84 640M110 600L120 680M30 600L40 660', { fill: 'none', stroke: '#b0708a', 'stroke-width': 2 });
  out += pg([-10, 692, 60, 688, 140, 694, 220, 690, 220, 770, -10, 770], '#eeae66') + trees([10, 726, 30, 28, 730, 24, 46, 728, 20, 62, 732, 16, 80, 730, 12], '#7a717a');
  out += pg([-10, 756, 60, 750, 120, 760, 220, 756, 220, 900, -10, 900], '#e58a5a');
  return out;
}

/** The far country on the right: ranges, the mesas and the rim of the canyon. */
function landRight(): string {
  let out = '';
  // snow range
  out += pg([1100, 420, 1200, 396, 1300, 392, 1380, 378, 1402, 366, 1420, 372, 1454, 360, 1482, 372, 1520, 386, 1570, 396, 1606, 386, 1650, 394, 1700, 378, 1740, 386, 1800, 400, 1800, 480, 1100, 480], FAR0);
  out += pg([1392, 374, 1403, 366, 1418, 373, 1410, 378], '#fdd8b8') + pg([1420, 388, 1440, 370, 1454, 360, 1472, 368, 1496, 384, 1512, 392, 1484, 382, 1470, 388, 1456, 374, 1442, 386], '#fdd8b8');
  out += pg([1100, 430, 1300, 410, 1420, 414, 1530, 412, 1600, 405, 1680, 410, 1760, 422, 1800, 430, 1800, 480, 1100, 480], FAR1);
  // pink mesa
  out += pg([1380, 440, 1408, 428, 1420, 420, 1590, 421, 1606, 430, 1650, 444, 1680, 452, 1680, 470, 1380, 470], '#8a80b8');
  out += pg([1380, 440, 1410, 432, 1470, 430, 1600, 433, 1640, 444, 1666, 452, 1600, 455, 1520, 452, 1440, 456, 1380, 454], MESA_PINK);
  out += slabs([1424, 430, 8, 22, 3, 1452, 430, 6, 24, 2, 1490, 431, 10, 22, 4, 1530, 432, 8, 20, 3, 1566, 432, 12, 20, 4], '#9a84b8');
  out += pg([1100, 452, 1380, 452, 1500, 458, 1700, 462, 1760, 470, 1760, 540, 1100, 540], FAR2);
  out += pg([1380, 478, 1460, 476, 1550, 480, 1500, 486, 1420, 488, 1380, 486], '#c493a6');
  // the big mesa
  out += pg([1742, 440, 1750, 426, 1766, 398, 1772, 380, 1786, 366, 1790, 358, 1905, 357, 1908, 376, 1926, 394, 1946, 420, 1976, 430, 2010, 442, 2010, 460, 1742, 460], MESA_LIT);
  out += pg([1884, 358, 1905, 357, 1908, 376, 1926, 394, 1946, 420, 1976, 430, 2010, 442, 2010, 460, 1900, 452, 1882, 430, 1892, 400], MESA_SHADE);
  out += slabs([1774, 384, 8, 40, 2, 1808, 360, 6, 60, 2, 1836, 358, 10, 62, 4, 1862, 358, 6, 54, 2, 1890, 372, 10, 50, 6], '#c07a9a');
  out += pg([1748, 426, 1800, 423, 1900, 421, 1930, 430, 1936, 440, 1800, 441, 1742, 441], STRIPE);
  out += pg([1740, 440, 1940, 438, 2010, 452, 2010, 520, 1600, 520, 1640, 484, 1700, 462], MESA_LIT);
  // the small butte
  out += pg([1650, 466, 1658, 440, 1664, 434, 1684, 433, 1688, 437, 1706, 434, 1712, 440, 1722, 464], MESA_LIT) + pg([1700, 436, 1706, 434, 1712, 440, 1722, 464, 1704, 464], '#b784a8');
  out += slabs([1672, 434, 5, 24, 2, 1690, 437, 4, 20, 1], '#b784a8');
  // talus in bands, each with a shaded fringe
  out += pg([1700, 452, 2010, 450, 2010, 462, 1690, 462], MESA_SHADE) + pg([1644, 470, 1700, 458, 1840, 458, 1846, 478, 1640, 482], MESA_LIT);
  out += pg([1640, 478, 1850, 474, 2010, 470, 2010, 492, 1620, 490], '#8e78ad');
  out += pg([1510, 496, 1560, 488, 1640, 484, 1842, 484, 1846, 500, 1700, 506, 1560, 504], '#f6a48c');
  out += pg([1890, 486, 1950, 478, 1956, 498, 1896, 500], MESA_LIT);
  out += pg([1500, 502, 1700, 506, 1850, 500, 2010, 496, 2010, 560, 1500, 560], '#9380ad');
  // haze in the gorge
  out += rect(1000, 520, 1020, 620, { fill: '#9380ad' });
  // far slope and the rim, with its pines
  out += pg([1850, 508, 1900, 492, 1960, 482, 2010, 474, 2010, 520, 1850, 520], '#f6a06c') + trees([1946, 486, 22, 1962, 484, 26, 1978, 480, 22, 1994, 478, 28, 1932, 490, 14], '#6f6a78');
  out += pg([1794, 524, 1816, 517, 1860, 514, 1900, 507, 1950, 500, 2010, 488, 2010, 540, 1790, 540], CAP);
  out += trees([1846, 514, 10, 1860, 513, 12, 1880, 511, 10, 1904, 508, 12, 1926, 505, 14, 1950, 503, 12, 1976, 498, 16], '#6f6a78');
  out += pg([1740, 548, 1760, 536, 1794, 530, 1794, 548], CAP);
  out += pg([1738, 560, 1744, 546, 1796, 536, 1900, 528, 2010, 524, 2010, 640, 1792, 640, 1750, 604], CLIFF_LIT);
  out += pg([1790, 524, 1900, 518, 2010, 512, 2010, 532, 1900, 532, 1796, 540, 1744, 550, 1742, 544], CAP);
  out += slabs([1800, 540, 22, 90, -26, 1850, 534, 30, 60, -20, 1912, 532, 18, 100, -30, 1950, 530, 20, 70, -16, 1986, 528, 16, 96, -20], '#c08088');
  out += pg([1738, 560, 1750, 556, 1764, 590, 1800, 640, 1790, 640, 1748, 604], '#9a6a94');
  out += path('M1830 560L1880 556M1890 580L1960 574M1800 600L1850 596M1930 606L2000 600', { fill: 'none', stroke: '#c9788a', 'stroke-width': 1.5 });
  out += path('M1822 548L1816 580L1820 612M1870 540L1862 566L1866 600L1858 628M1934 536L1926 572L1930 610M1972 534L1968 560M1790 566L1800 600', { fill: 'none', stroke: '#c9605a', 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
  out += trees([1806, 634, 16, 1822, 636, 22, 1840, 634, 14, 1866, 632, 26, 1884, 634, 16, 1906, 632, 14, 1930, 630, 20, 1950, 632, 30, 1968, 630, 16, 1990, 630, 22], '#6a6474');
  out += pg([1790, 634, 1900, 630, 2010, 626, 2010, 660, 1800, 660], CAP);
  return out;
}

/** The gorge under the bridge: benches, walls, the pillar and the river. */
function gorge(): string {
  let out = '';
  out += rect(1000, 640, 1020, 500, { fill: CLIFF_SHADE });
  // benches beyond the bridge
  out += pg([1800, 650, 1900, 644, 2010, 640, 2010, 700, 1900, 700, 1820, 690], CAP);
  out += pg([1820, 668, 1900, 660, 1960, 664, 1900, 672], CAP_SHADE) + trees([1876, 690, 30, 1892, 694, 22, 1908, 692, 36, 1926, 696, 24, 1944, 690, 18, 1846, 676, 14, 1980, 668, 20], '#6f6c66');
  // right-hand column
  out += pg([1924, 700, 1950, 692, 2010, 688, 2010, 840, 1900, 840, 1912, 760], CLIFF) + pg([1920, 700, 1950, 690, 2010, 684, 2010, 700, 1950, 704], CAP);
  out += slabs([1928, 704, 12, 110, -8, 1970, 702, 8, 60, 2], CLIFF_SHADE, 0.8);
  // the terrace under the benches
  out += pg([1756, 730, 1800, 722, 1870, 716, 1942, 724, 1936, 746, 1860, 750, 1800, 748, 1770, 752], CAP);
  out += pg([1806, 706, 1850, 700, 1880, 706, 1850, 716, 1800, 718], CAP);
  out += pg([1764, 750, 1800, 746, 1860, 748, 1930, 744, 1910, 800, 1880, 870, 1850, 940, 1800, 960, 1790, 900, 1780, 800], CLIFF);
  out += slabs([1770, 750, 20, 110, 8, 1812, 748, 14, 80, 4, 1866, 748, 30, 130, -12], CLIFF_SHADE);
  out += path('M1800 760L1794 800L1802 850M1840 756L1846 800L1838 840L1846 900M1896 760L1888 820L1870 880M1786 812L1830 808M1846 846L1896 838M1800 900L1840 896', { fill: 'none', stroke: '#c9505a', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
  out += pg([1790, 856, 1842, 850, 1846, 870, 1794, 876], CAP) + pg([1792, 876, 1846, 870, 1850, 940, 1830, 950, 1800, 930], '#8a5871');
  // the wall on the right
  out += pg([1880, 826, 1920, 818, 2010, 814, 2010, 850, 1960, 850, 1900, 846], CAP) + trees([1976, 818, 22, 1990, 820, 16], '#6f6c66');
  out += pg([1874, 846, 1900, 842, 1960, 848, 2010, 846, 2010, 980, 1960, 984, 1880, 990, 1822, 964, 1846, 900], CLIFF_LIT);
  out += slabs([1880, 848, 24, 130, -40, 1936, 848, 20, 120, -30, 1984, 848, 16, 90, -10], CLIFF_SHADE);
  out += path('M1900 856L1892 900L1900 950M1952 856L1944 900L1950 940M1994 852L1988 900M1880 900L1930 896M1946 920L2000 914', { fill: 'none', stroke: '#c9605a', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
  out += trees([1964, 944, 34, 1984, 948, 26], '#6f6c66') + pg([1946, 950, 1970, 942, 2010, 940, 2010, 976, 1960, 972], CAP);
  out += pg([1940, 970, 1960, 968, 2010, 972, 2010, 1090, 1930, 1080, 1900, 1040], CLIFF_LIT) + slabs([1946, 972, 16, 90, -20, 1984, 974, 12, 70, -8], CLIFF_SHADE);
  out += path('M1960 980L1952 1030L1960 1070M1996 984L1990 1040M1944 1020L1980 1016', { fill: 'none', stroke: '#c9605a', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
  // the river
  out += sm([1790, 954, 1810, 960, 1850, 982, 1900, 1016, 1904, 1040, 1880, 1066, 1930, 1100, 1976, 1140, 1840, 1140, 1830, 1090, 1846, 1060, 1840, 1030, 1810, 1000, 1794, 972], RIVER);
  out += path('M1806 968L1830 980M1826 996L1868 1010M1850 1030L1890 1036M1846 1062L1870 1050M1850 1084L1900 1100M1870 1116L1930 1126M1860 1016L1880 1020', { fill: 'none', stroke: RIVER_LIT, 'stroke-width': 3, 'stroke-linecap': 'round' });
  out += pg([1900, 1040, 1930, 1070, 2010, 1090, 2010, 1140, 1976, 1140, 1930, 1100, 1884, 1066], '#e9a060') + trees([1900, 1066, 26, 1960, 1100, 22, 1990, 1110, 28], '#6f6c66');
  // the pillar
  let pillar = '';
  pillar += pg([1652, 836, 1660, 824, 1700, 816, 1750, 820, 1768, 838, 1782, 906, 1808, 1008, 1830, 1050, 1640, 1050, 1648, 950], CLIFF);
  pillar += pg([1648, 834, 1668, 822, 1704, 815, 1748, 818, 1768, 836, 1740, 846, 1700, 850, 1668, 846], CAP) + trees([1704, 822, 22, 1718, 824, 16, 1732, 826, 12], '#6a6a60');
  pillar += slabs([1652, 846, 14, 150, 0, 1690, 850, 8, 50, 6, 1730, 846, 10, 60, 10], CLIFF_SHADE, 0.85);
  pillar += pg([1756, 930, 1782, 926, 1808, 1008, 1826, 1046, 1790, 1046, 1770, 990], CLIFF_SHADE, { opacity: 0.7 });
  pillar += path('M1660 880L1700 884L1740 880M1670 962L1720 968L1766 962M1690 1010L1760 1016', { fill: 'none', stroke: '#b9505a', 'stroke-width': 1.6 });
  pillar += pg([1664, 912, 1700, 908, 1782, 904, 1786, 922, 1720, 926, 1666, 930], CAP);
  pillar += path('M1740 850L1750 904M1700 852L1706 908M1744 926L1770 1010M1700 930L1716 1000', { fill: 'none', stroke: '#b9505a', 'stroke-width': 2 });
  out += g({ transform: 'translate(0 26)' }, pillar);
  // the bench below it
  out += pg([1586, 974, 1650, 984, 1700, 1008, 1760, 1038, 1832, 1060, 1800, 1066, 1700, 1044, 1640, 1024, 1586, 1004], CAP);
  out += trees([1676, 1000, 30, 1708, 1016, 40, 1738, 1030, 28, 1762, 1040, 34, 1790, 1052, 22], '#5f665e');
  out += pg([1640, 1022, 1700, 1042, 1800, 1064, 1834, 1060, 1860, 1140, 1640, 1140], CLIFF);
  out += path('M1680 1046L1674 1090L1682 1130M1730 1060L1738 1100L1730 1136M1790 1072L1800 1110', { fill: 'none', stroke: '#b9505a', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
  out += slabs([1640, 1026, 30, 120, 6, 1700, 1044, 14, 60, 4, 1740, 1052, 20, 90, 10, 1800, 1064, 30, 80, 20], CLIFF_SHADE);
  return out;
}

/** Height of a line given as x,y pairs at a given x. */
function at(pts: number[], x: number): number {
  for (let i = 0; i < pts.length - 2; i += 2) {
    if (x <= pts[i + 2]!) return pts[i + 1]! + ((pts[i + 3]! - pts[i + 1]!) * (x - pts[i]!)) / (pts[i + 2]! - pts[i]!);
  }
  return pts[pts.length - 1]!;
}

/** Where a line that climbs to the right crosses a given height. */
function xAt(pts: number[], y: number): number {
  if (y >= pts[1]!) return pts[0]! - (y - pts[1]!) * ((pts[2]! - pts[0]!) / (pts[1]! - pts[3]!));
  for (let i = 0; i < pts.length - 2; i += 2) {
    if (y >= pts[i + 3]!) return pts[i]! + ((pts[i + 2]! - pts[i]!) * (y - pts[i + 1]!)) / (pts[i + 3]! - pts[i + 1]!);
  }
  return pts[pts.length - 2]!;
}

const rev = (pts: number[]) => { const o: number[] = []; for (let i = pts.length - 2; i >= 0; i -= 2) o.push(pts[i]!, pts[i + 1]!); return o; };

/** The rail the train's near wheels run on. */
const RAIL = [-20, 940, 250, 886, 500, 855, 700, 826, 1000, 788, 1300, 722, 1500, 692, 1700, 662, 1900, 642, 2010, 634];
/** The timber between the track and the walkway. */
const GUARD = [-20, 1035, 300, 946, 500, 892, 700, 864, 1000, 826, 1200, 778, 1400, 732, 1600, 690, 1800, 657, 2010, 636];
/** Where the walkway planks end, and the outer edge of the beam that carries them. */
const EDGE = [940, 1140, 1000, 1030, 1085, 895, 1180, 850, 1300, 792, 1400, 757, 1500, 728, 1640, 694, 1800, 662, 1960, 642, 2010, 637];
const BEAM = [1036, 1140, 1135, 898, 1215, 866, 1310, 812, 1420, 768, 1500, 742, 1640, 702, 1800, 667, 1960, 645, 2010, 640];

/** A square timber from one point to another, with a lit face and a shaded one. */
function beam(x0: number, y0: number, x1: number, y1: number, w: number, fill = WOOD, lit = WOOD_LIT): string {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = (-(y1 - y0) / len) * (w / 2), ny = ((x1 - x0) / len) * (w / 2);
  const sw = Math.max(1, Math.min(3.5, w / 7));
  return poly([x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny], { fill, stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round' })
    + (w > 8 ? poly([x0 - nx * 0.8, y0 - ny * 0.8, x1 - nx * 0.8, y1 - ny * 0.8, x1 - nx * 0.1, y1 - ny * 0.1, x0 - nx * 0.1, y0 - ny * 0.1], { fill: lit }) : '');
}

/** A block of timber seen from below and to one side: a lit face and a shaded end. */
function block(x: number, y: number, w: number, h: number, rise: number): string {
  const sw = Math.max(1, Math.min(3, w / 12));
  return poly([x, y, x + w, y - rise, x + w, y - rise + h, x, y + h], { fill: WOOD_LIT, stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round' })
    + poly([x + w, y - rise, x + w * 1.4, y - rise * 0.7, x + w * 1.4, y - rise * 0.7 + h * 0.92, x + w, y - rise + h], { fill: WOOD_SIDE, stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round' })
    + (w > 14 ? circle(x + w * 0.5, y + h * 0.3, Math.max(1.2, w * 0.07), { fill: INK }) : '');
}

/** The far end of the trestle: slender bents and cross braces fading toward the rim. */
function farTrestle(): string {
  const xs = [1632, 1662, 1688, 1711, 1731, 1749, 1765, 1779, 1791, 1802, 1812, 1822];
  let far = '', braces = '';
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i]!, top = at(BEAM, x) + 6;
    const depth = Math.max(14, 886 - (x - 1632) * 1.25 - top);
    const w = Math.max(2, 9 - i * 0.7);
    far += `M${n(x)} ${n(top)}L${n(x + w)} ${n(top)}L${n(x + w)} ${n(top + depth)}L${n(x)} ${n(top + depth)}Z`;
    if (i + 1 < xs.length) {
      const nx = xs[i + 1]!, ntop = at(BEAM, nx) + 6;
      const tier = (nx - x) * 1.9;
      for (let k = 0, y = top + 8; k < 5 && y + tier < top + depth; k++, y += tier) {
        braces += `M${n(x + w)} ${n(y)}L${n(nx)} ${n(y + tier + (ntop - top))}M${n(nx)} ${n(y + (ntop - top))}L${n(x + w)} ${n(y + tier)}`;
      }
    }
  }
  return path(braces, { fill: 'none', stroke: '#8a5a52', 'stroke-width': 3, 'stroke-linecap': 'round' })
    + path(braces, { fill: 'none', stroke: '#d98a5e', 'stroke-width': 1.2, 'stroke-linecap': 'round' })
    + path(far, { fill: '#b8704e', stroke: '#5a3a3a', 'stroke-width': 1 });
}

/** The near bents: heavy posts, corbels, cross braces and bolted ties in the shadow of the deck. */
function trestle(): string {
  let out = '';
  // the shadowed underside of the deck and the timbers lost in it
  out += pg([1036, 1140, 1135, 905, 1310, 818, 1420, 774, 1640, 706, 1640, 760, 1600, 800, 1560, 1140], '#4a3436');
  out += pg([1560, 760, 1640, 716, 1640, 1140, 1590, 1140], '#6a4a56', { opacity: 0.85 });
  out += pg([1150, 1000, 1240, 960, 1290, 1000, 1280, 1140, 1090, 1140], '#3d2b29');
  // shadowed back posts and braces
  for (const [x0, y0, x1, y1, w] of [[1370, 850, 1368, 1140, 30], [1470, 800, 1470, 1140, 26], [1556, 770, 1556, 1140, 18], [1610, 740, 1612, 1140, 12],
    [1250, 900, 1236, 1140, 40], [1376, 900, 1470, 1040, 16], [1478, 840, 1556, 980, 14], [1556, 820, 1484, 960, 12]] as const) {
    out += beam(x0, y0, x1, y1, w, '#7a4a3c', '#8f563f');
  }
  // far bays between the posts
  out += beam(1522, 794, 1580, 920, 19) + beam(1630, 716, 1586, 890, 14) + beam(1585, 900, 1636, 868, 16) + beam(1529, 988, 1578, 955, 18) + beam(1532, 960, 1586, 1140, 12, WOOD_SIDE, WOOD) + beam(1592, 960, 1538, 1140, 12);
  out += beam(1636, 712, 1640, 1140, 12, WOOD_SIDE, WOOD) + beam(1581, 742, 1583, 1140, 17);
  out += beam(1434, 838, 1512, 992, 24) + beam(1492, 790, 1432, 992, 27) + beam(1516, 1024, 1440, 1140, 16, WOOD_SIDE, WOOD);
  out += beam(1438, 1012, 1522, 1012, 30) + circle(1506, 1010, 4, { fill: INK }) + circle(1452, 1012, 3.5, { fill: INK });
  out += beam(1519, 776, 1519, 1140, 26);
  out += beam(1392, 846, 1334, 956, 24) + beam(1336, 948, 1414, 1108, 29) + circle(1408, 1090, 4, { fill: INK }) + beam(1421, 828, 1421, 1140, 30);
  // the near post and the timbers at the corner of the screen
  out += pg([1298, 905, 1346, 905, 1334, 1140, 1280, 1140], WOOD, { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }) + pg([1318, 907, 1343, 907, 1331, 1138, 1304, 1138], WOOD_LIT)
    + circle(1336, 962, 4.5, { fill: INK });
  out += pg([1186, 990, 1250, 972, 1262, 990, 1250, 1140, 1150, 1140], WOOD, { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }) + pg([1186, 990, 1250, 972, 1262, 990, 1200, 1008], WOOD_LIT, { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  // corbels under the beam at each post
  out += block(1318, 846, 34, 62, 8) + block(1408, 792, 30, 44, 6) + block(1503, 748, 26, 40, 5) + block(1572, 724, 20, 28, 4);
  return out;
}

/** The deck: track, ties, the plank walkway and the beam along its edge. */
function deck(): string {
  let out = '';
  // track bed, in the shadow of the train
  out += pg([-20, 800, 2010, 618, ...rev(GUARD)], '#6e4a44');
  out += pg([-20, 860, 440, 846, 1000, 770, 1500, 690, 1500, 700, 1000, 800, 700, 840, 430, 880, 250, 905, -20, 960], '#2c1f1c');
  // sunlight under the cars
  out += pg([1090, 742, 1240, 716, 1330, 706, 1300, 722, 1160, 748], '#fbb35f') + pg([1420, 700, 1500, 688, 1560, 682, 1500, 698], '#fbb35f') + pg([870, 776, 1000, 760, 990, 778, 880, 792], '#fbb35f');
  // ties
  let ties = '', ends = '';
  for (let x = 20; x < 1880;) {
    const s = Math.max(0.1, (1960 - x) / 1960);
    const w = 30 * s, run = 46 * s;
    const y0 = at(RAIL, x) - 6 * s, y1 = at(GUARD, x + run) - 3 * s;
    ties += `M${n(x)} ${n(y0)}L${n(x + w)} ${n(y0 - w * 0.17)}L${n(x + run + w)} ${n(y1 - w * 0.17)}L${n(x + run)} ${n(y1)}Z`;
    ends += `M${n(x + run)} ${n(y1)}L${n(x + run + w)} ${n(y1 - w * 0.17)}L${n(x + run + w)} ${n(y1 + 9 * s)}L${n(x + run)} ${n(y1 + 11 * s)}Z`;
    x += 92 * s;
  }
  out += path(dSmooth(GUARD.slice()), { fill: 'none', stroke: '#b56a48', 'stroke-width': 1 });
  out += pg([...RAIL, ...rev(GUARD)], '#7a4a3c');
  out += pg([-20, 938, 250, 888, 430, 862, 440, 880, 250, 912, -20, 975], '#2c1f1c');
  out += path(ties, { fill: '#a8663f', stroke: '#3a2420', 'stroke-width': 1.6, 'stroke-linejoin': 'round' });
  out += path(dSmooth(RAIL.slice()), { fill: 'none', stroke: '#2b1f1c', 'stroke-width': 9 }) + path(dSmooth(RAIL.map((v, i) => (i % 2 ? v - 2 : v))), { fill: 'none', stroke: '#8a6a60', 'stroke-width': 2.5 });
  // walkway planks
  out += pg([...GUARD, ...rev(EDGE), -20, 1140], '#e8915d');
  let seams = '', shade = '';
  for (let y = 772, k = 0; y < 1140; k++) {
    const dy = 9 + (y - 772) * 0.1;
    const x0 = xAt(GUARD, y + dy * 0.9), x1 = xAt(EDGE, y);
    seams += `M${n(x0)} ${n(y + dy * 0.9)}L${n(x1)} ${n(y)}`;
    if (k % 3 === 1) shade += `M${n(x0)} ${n(y + dy * 0.9)}L${n(x1)} ${n(y)}L${n(xAt(EDGE, y + dy))} ${n(y + dy)}L${n(xAt(GUARD, y + dy * 1.9))} ${n(y + dy * 1.9)}Z`;
    y += dy;
  }
  out += path(shade, { fill: '#d98556' }) + path(seams, { fill: 'none', stroke: '#6a3a2a', 'stroke-width': 1.8 });
  out += path(ends, { fill: '#de8755', stroke: '#5a3428', 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
  out += path(dSmooth(GUARD.slice()), { fill: 'none', stroke: '#4a2c24', 'stroke-width': 3 });
  // the edge beam: lit top, shaded side, and the joist ends under it
  const th = (x: number) => Math.max(3, 38 * Math.pow(Math.max(0.04, (1960 - x) / 800), 1.25));
  const low: number[] = [];
  for (let i = BEAM.length - 2; i >= 0; i -= 2) low.push(BEAM[i]! + th(BEAM[i]!) * 0.12, BEAM[i + 1]! + th(BEAM[i]!));
  for (let x = 1142; x < 1880;) {
    const t = th(x), y = at(BEAM, x) + t * 0.9;
    const w = t * 0.95;
    out += block(x, y, w, t * 1.5, (at(BEAM, x) - at(BEAM, x + w)));
    x += t * 1.75;
  }
  out += pg([...BEAM, ...low], '#cb7951', { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  out += pg([...EDGE, ...rev(BEAM)], '#e8935f', { stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  let bolts = '';
  for (let x = 1160; x < 1800; x += Math.max(16, th(x) * 2.6)) bolts += dCircle(x, at(BEAM, x) + th(x) * 0.5, Math.max(1, th(x) * 0.09));
  out += path(bolts, { fill: INK });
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
    const r = (y - yt) * 0.088;
    out += rect(x - r * 2.6, y + r * 0.5, r * 5.2, r * 1.3, { fill: IRON_DARK }) ;
    for (const k of [-1.25, 1.25]) {
      out += ellipse(x + k * r, y + r * 1.25, r * 0.82, r, { fill: SOOT, stroke: INK, 'stroke-width': Math.max(1, (r / 22) * 3.5) })
        + ellipse(x + k * r, y + r * 1.25, r * 0.52, r * 0.64, { fill: 'none', stroke: '#7a6868', 'stroke-width': Math.max(1, r * 0.2) }) + ellipse(x + k * r, y + r * 1.25, r * 0.16, r * 0.2, { fill: '#7a6868' });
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
function coach(c: Side, windows: number, roof: number[], seed: number, roofFill = '#9a4a40'): string {
  const sw = Math.max(1.5, (c.b0 - c.t0) / 70);
  const ol = { stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round' } as const;
  let out = carWheels(c, windows > 8 ? [0.1, 0.86] : [0.16, 0.84]);
  out += sideQuad(c, 0, 1, 0, 1, { fill: RED_MID, ...ol });
  out += sideQuad(c, 0, 1, 0.07, 0.6, { fill: '#fbdcaa', ...ol, 'stroke-width': sw * 0.6 });
  out += sideQuad(c, 0, 1, 0.9, 1, { fill: RED_DARK });
  out += sideQuad(c, 0, 1, 0.62, 0.66, { fill: RED_LIT });
  let seams = '';
  for (let i = 1; i < windows; i++) {
    const [xa, ya] = sidePt(c, i / windows, 0.68), [xb, yb] = sidePt(c, i / windows, 0.9);
    seams += `M${n(xa)} ${n(ya)}L${n(xb)} ${n(yb)}`;
  }
  out += path(seams, { fill: 'none', stroke: RED_DARK, 'stroke-width': Math.max(1, sw * 0.6) });
  const r = rng(seed * 61 + 1);
  for (let i = 0; i < windows; i++) {
    const ta = (i + 0.2) / windows, tb = (i + 0.8) / windows;
    out += sideQuad(c, ta - 0.012, tb + 0.012, 0.12, 0.56, { fill: '#5a2c30', stroke: INK, 'stroke-width': Math.max(1, sw * 0.7), 'stroke-linejoin': 'round' });
    out += sideQuad(c, ta, tb, 0.14, 0.54, { fill: '#6a5868' });
    out += sideQuad(c, ta, tb, 0.14, 0.2, { fill: '#4b3b45' });
    if (r() < 0.9) {
      const [px, py] = sidePt(c, ta + (tb - ta) * (0.35 + r() * 0.3), 0.54);
      const [, pt] = sidePt(c, (ta + tb) / 2, 0.14);
      out += passenger(px, py, (py - pt) / 46);
    }
    // the sash bar
    out += sideQuad(c, ta, tb, 0.28, 0.315, { fill: '#e8a050', stroke: INK, 'stroke-width': Math.max(0.8, sw * 0.4) });
  }
  out += poly(roof, { fill: roofFill, ...ol });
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
  out += carWheels(last, [0.5]) + sideQuad(last, 0, 1, 0, 1, { fill: '#5e5050', ...ol }) + poly([1744, 580, 1757, 578, 1794, 586, 1794, 593, 1757, 587, 1746, 588], { fill: IRON_DARK, ...ol })
    + poly([1746, 588, 1757, 587, 1757, 644, 1746, 642], { fill: IRON_DARK, ...ol });
  // express car
  const ex: Side = { x0: 1640, t0: 563, b0: 649, x1: 1752, t1: 581, b1: 642 };
  out += carWheels(ex, [0.2, 0.82]);
  out += poly([1612, 556, 1640, 563, 1640, 649, 1612, 645], { fill: '#8a5a2c', ...ol });
  out += sideQuad(ex, 0, 1, 0, 1, { fill: '#dc9a3c', ...ol }) + sideQuad(ex, 0, 1, 0.86, 1, { fill: '#b9782c' });
  out += sideQuad(ex, 0.08, 0.93, 0.14, 0.74, { fill: '#e3a444', stroke: '#8a5a2c', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += g({ transform: 'translate(1702 611) skewY(8.4)' }, text('EXPRESS', 0, 0, 14, { anchor: 'middle', fill: '#5a3420', maxWidth: 84 }));
  out += poly([1596, 548, 1612, 544, 1642, 550, 1756, 569, 1756, 583, 1640, 564, 1610, 557, 1598, 558], { fill: '#5a4a48', ...ol }) + path('M1612 547L1642 553L1754 572', { fill: 'none', stroke: '#8a7a72', 'stroke-width': 3 });
  // second coach
  const c2: Side = { x0: 1445, t0: 536, b0: 658, x1: 1622, t1: 572, b1: 649 };
  out += poly([1418, 522, 1445, 536, 1445, 658, 1418, 652], { fill: RED_DARK, ...ol });
  out += coach(c2, 12, [1400, 512, 1410, 498, 1450, 502, 1622, 556, 1626, 574, 1445, 537, 1404, 526], 2, '#5a4a48');
  // first coach
  const c1: Side = { x0: 1105, t0: 432, b0: 688, x1: 1432, t1: 527, b1: 658 };
  out += rect(1396, 640, 40, 20, { fill: IRON_DARK });
  // front bogie under the platform
  for (const [x, y, r] of [[1016, 754, 24], [1064, 748, 23]] as const) {
    out += ellipse(x, y, r * 0.85, r, { fill: SOOT, stroke: INK, 'stroke-width': 3.5 }) + ellipse(x, y, r * 0.5, r * 0.6, { fill: 'none', stroke: '#7a6868', 'stroke-width': 5 }) + ellipse(x, y, r * 0.16, r * 0.2, { fill: '#7a6868' });
  }
  out += coach(c1, 8, [1040, 400, 1073, 392, 1433, 523, 1436, 529, 1105, 434, 1040, 424], 1, '#a94f44');
  out += poly([1073, 378, 1433, 517, 1433, 524, 1073, 393], { fill: '#6a5560', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += path('M1074 379L1433 518', { fill: 'none', stroke: SOOT, 'stroke-width': 6, 'stroke-linecap': 'round' })
    + path('M1412 501L1450 505L1622 559', { fill: 'none', stroke: SOOT, 'stroke-width': 5, 'stroke-linejoin': 'round' })
    + path('M1452 513L1620 566', { fill: 'none', stroke: '#8a7a80', 'stroke-width': 2 });
  // chimney on the roof
  out += rect(1328, 462, 14, 22, { fill: IRON_DARK, ...ol }) + rect(1325, 458, 20, 6, { fill: IRON_DARK, ...ol });
  // end wall with the open door
  const o3 = { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' } as const;
  out += poly([995, 420, 1105, 432, 1105, 688, 995, 674], { fill: RED_MID, ...o3 });
  out += poly([1004, 432, 1090, 440, 1090, 672, 1004, 664], { fill: BRASS, ...o3 }) + poly([1012, 442, 1082, 448, 1082, 670, 1012, 664], { fill: '#2e2228', ...o3, 'stroke-width': 2.5 });
  out += circle(1098, 452, 5, { fill: BRASS_LIT, stroke: INK, 'stroke-width': 2 });
  // the rounded hood over the platform: the dome of the upper roof, then the eave in front of it
  out += path('M938 406C940 382 958 369 1000 366L1030 365C1052 366 1066 371 1078 380L1124 400L1118 418L940 418Z', { fill: '#8a4038', ...o3 });
  out += path('M954 394C958 380 972 373 1000 371L1036 371C1050 372 1060 378 1064 388C1040 385 990 386 954 394Z', { fill: '#6a3530', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += poly([930, 424, 1008, 411, 1082, 415, 1116, 427, 1105, 438, 995, 426, 940, 430], { fill: SOOT });
  out += path('M918 412C940 402 975 396 1008 396C1050 396 1090 399 1122 415L1116 428C1090 416 1050 411 1008 411C975 411 945 416 918 425Z', { fill: '#ba574b', ...o3 });
  out += path('M930 414C950 406 980 402 1008 402C1040 402 1070 404 1096 410', { fill: 'none', stroke: '#d97560', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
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
  // lumps laid in rows from the crown of the heap down to the rim, each one whole over the ones behind
  let coal = '';
  for (let row = 0; row < 4; row++) {
    for (let x = 846 + (row % 2) * 9; x < 1000; x += 17 + r() * 5) {
      const crown = 452 - Math.sin(((x - 828) / 176) * Math.PI) * 46 + (x - 828) * 0.1;
      const y = crown + 6 + row * 13 + r() * 4;
      if (y > 452 + (x - 828) * 0.16) continue;
      const q = 7 + r() * 4;
      coal += path(`M${n(x - q)} ${n(y + q * 0.4)}L${n(x - q * 0.5)} ${n(y - q * 0.7)}L${n(x + q * 0.6)} ${n(y - q * 0.6)}L${n(x + q)} ${n(y + q * 0.3)}L${n(x + q * 0.2)} ${n(y + q * 0.8)}Z`,
        { fill: '#5e5150', stroke: '#1c1615', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    }
  }
  // the heap: lumpy outline, then the lit lumps on its sunward slope
  out += billowRing([828, 446, 836, 428, 852, 418, 866, 408, 884, 400, 902, 398, 920, 400, 940, 410, 958, 418, 974, 432, 990, 446, 1004, 462, 1004, 474, 828, 470], '#2e2625', 0.5);
  out += coal;
  out += poly([826, 438, 1006, 466, 1006, 700, 826, 720], { fill: '#625151', ...ol });
  out += poly([826, 438, 1006, 466, 1006, 482, 826, 456], { fill: IRON, ...ol, 'stroke-width': 2.5 });
  out += poly([842, 474, 992, 496, 992, 660, 842, 672], { fill: '#6d5a5a', stroke: '#4a3d3d', 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += path('M900 484L900 666M950 490L950 662', { fill: 'none', stroke: '#4a3d3d', 'stroke-width': 2.5 });
  return out;
}

/** A spoked driving wheel, foreshortened. */
function driver(cx: number, cy: number, rx: number, ry: number, spokes = 10): string {
  let d = '';
  for (let i = 0; i < spokes; i++) {
    const a = (i * 2 * Math.PI) / spokes + 0.3;
    d += `M${n(cx)} ${n(cy)}L${n(cx + Math.cos(a) * rx * 0.8)} ${n(cy + Math.sin(a) * ry * 0.84)}`;
  }
  return ellipse(cx + rx * 0.22, cy, rx, ry, { fill: SOOT, stroke: INK, 'stroke-width': 3 })
    + ellipse(cx, cy, rx, ry, { fill: '#2c2423', stroke: INK, 'stroke-width': 4 })
    + ellipse(cx, cy, rx * 0.8, ry * 0.86, { fill: 'none', stroke: '#8f7f82', 'stroke-width': rx * 0.2 })
    + path(d, { fill: 'none', stroke: '#8f7f82', 'stroke-width': rx * 0.13 })
    + ellipse(cx, cy, rx * 0.26, ry * 0.2, { fill: '#8f7f82', stroke: INK, 'stroke-width': 2.5 });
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
  // frame and running gear
  out += pg([430, 560, 800, 556, 800, 772, 430, 812], SOOT, ol);
  out += driver(690, 700, 40, 108) + driver(610, 704, 44, 113) + driver(476, 782, 34, 58, 8);
  out += pg([700, 566, 800, 562, 800, 610, 730, 612], SOOT);
  out += path('M612 652L716 650', { fill: 'none', stroke: INK, 'stroke-width': 20, 'stroke-linecap': 'round' })
    + path('M612 652L716 650', { fill: 'none', stroke: '#8b7b7e', 'stroke-width': 11, 'stroke-linecap': 'round' })
    + circle(622, 652, 13, { fill: '#8b7b7e', ...thin }) + rect(566, 690, 70, 14, { fill: '#8b7b7e', ...thin });
  // cylinder block
  out += pg([452, 602, 478, 588, 558, 590, 578, 612, 578, 722, 560, 744, 470, 744, 452, 724], '#695555', ol);
  out += pg([478, 590, 558, 592, 576, 612, 500, 610], IRON_LIT) + pg([452, 604, 478, 590, 500, 610, 500, 742, 470, 742, 452, 724], IRON_DARK);
  out += path('M500 610L500 742M500 610L576 612', { fill: 'none', stroke: INK, 'stroke-width': 2.5 });
  out += pg([576, 628, 604, 628, 604, 700, 576, 700], IRON, thin);
  // cab
  out += pg([596, 330, 746, 362, 746, 566, 596, 548], RED_MID, ol);
  out += pg([746, 362, 822, 384, 822, 570, 746, 566], '#c9654f', ol);
  out += pg([622, 362, 654, 368, 654, 444, 622, 440], '#2a2022', thin) + pg([672, 366, 732, 378, 732, 474, 672, 466], '#2a2022', thin);
  out += pg([756, 382, 802, 394, 802, 482, 756, 478], '#f3c98a', thin) + pg([768, 386, 802, 394, 802, 482, 768, 480], '#2a2022');
  out += pg([754, 494, 806, 498, 806, 560, 754, 558], RED_MID, { stroke: RED_DARK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += pg([596, 480, 746, 494, 746, 566, 596, 548], RED_DARK, { opacity: 0.55 });
  // the engineer
  out += path('M678 468C680 442 690 436 696 432L694 420L684 419L684 414L694 412L696 402L714 404L715 414L724 416L724 421L716 421L715 434C722 438 728 446 730 474Z', { fill: '#1f161a' });
  out += path(dSmooth([584, 318, 660, 306, 760, 322, 836, 366, 842, 388, 760, 366, 596, 336], true), { fill: '#bd5e4c', ...ol });
  out += path('M590 330C660 322 750 340 838 384', { fill: 'none', stroke: SOOT, 'stroke-width': 5 });
  // boiler
  out += pg([330, 352, 420, 346, 600, 396, 700, 424, 706, 552, 440, 586, 330, 598], '#4a3e41', ol);
  out += pg([332, 354, 420, 348, 600, 398, 700, 426, 700, 470, 600, 446, 420, 400, 332, 400], '#84696a');
  out += pg([400, 520, 704, 496, 706, 552, 440, 586, 340, 596], IRON_DARK) + pg([420, 560, 705, 530, 706, 552, 440, 586], SOOT);
  for (const [x, t, b] of [[492, 368, 574], [572, 390, 564], [650, 412, 554]] as const) {
    const d = `M${x} ${t}C${x + 26} ${t + 40} ${x + 28} ${b - 50} ${x + 8} ${b}`;
    out += path(d, { fill: 'none', stroke: INK, 'stroke-width': 15 }) + path(d, { fill: 'none', stroke: BRASS, 'stroke-width': 9 });
  }
  // running board
  out += pg([486, 524, 750, 542, 750, 562, 486, 546], IRON_LIT, thin) + pg([486, 540, 750, 556, 750, 564, 486, 550], IRON_DARK);
  out += pg([486, 524, 486, 548, 452, 600, 452, 574], IRON, thin);
  // dome
  out += rect(480, 300, 110, 74, { fill: '#524545', ...ol }) + rect(560, 300, 30, 74, { fill: IRON_DARK });
  out += path(dSmooth([470, 306, 474, 286, 500, 272, 534, 268, 568, 272, 594, 286, 598, 306], false) + 'Z', { fill: BRASS, ...ol });
  out += path(dSmooth([486, 292, 506, 278, 534, 274, 540, 284, 512, 290], true), { fill: BRASS_LIT });
  out += rect(470, 302, 128, 12, { rx: 4, fill: BRASS_DARK, ...thin });
  out += rect(514, 256, 40, 16, { rx: 3, fill: BRASS, ...thin }) + ellipse(534, 252, 9, 7, { fill: BRASS, ...thin });
  // smokestack
  out += rect(354, 270, 84, 96, { fill: IRON, ...ol }) + rect(354, 270, 22, 96, { fill: IRON_LIT }) + rect(410, 270, 28, 96, { fill: IRON_DARK })
    + rect(354, 270, 84, 96, { fill: 'none', ...ol });
  out += rect(346, 264, 100, 16, { rx: 3, fill: IRON_DARK, ...thin });
  out += pg([358, 266, 320, 190, 492, 190, 434, 266], IRON, ol);
  out += pg([358, 266, 320, 190, 366, 190, 382, 266], IRON_LIT) + pg([434, 266, 492, 190, 436, 190, 406, 266], IRON_DARK);
  out += pg([358, 266, 320, 190, 492, 190, 434, 266], 'none', ol);
  out += pg([320, 192, 316, 176, 346, 140, 462, 138, 494, 176, 492, 192], IRON_DARK, ol);
  out += pg([318, 176, 346, 142, 410, 140, 400, 178], IRON) + pg([318, 176, 400, 178, 494, 176, 492, 190, 320, 190], '#776061', thin);
  // headlamp
  out += pg([240, 356, 352, 350, 362, 366, 250, 374], BRASS, thin);
  out += path(dSmooth([258, 356, 252, 300, 270, 280, 330, 276, 356, 296, 360, 352], false) + 'Z', { fill: '#312a28', ...ol });
  out += ellipse(292, 316, 33, 36, { fill: BRASS, ...ol }) + ellipse(290, 316, 25, 28, { fill: '#fde394', ...thin });
  // smokebox front
  out += ellipse(320, 478, 100, 118, { fill: IRON_DARK, ...ol });
  out += ellipse(305, 478, 100, 118, { fill: IRON_LIT, ...ol });
  out += ellipse(303, 478, 70, 82, { fill: 'none', stroke: '#6a5558', 'stroke-width': 7 });
  let rivets = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * 2 * Math.PI) / 16 + 0.2;
    rivets += dCircle(305 + Math.cos(a) * 86, 478 + Math.sin(a) * 103, 4.4);
  }
  out += path(rivets, { fill: IRON_DARK, stroke: INK, 'stroke-width': 1.2 });
  out += ellipse(298, 478, 48, 52, { fill: SOOT, ...thin }) + ellipse(286, 468, 38, 40, { fill: BRASS, ...ol });
  // saddle under the smokebox
  out += pg([214, 572, 424, 566, 440, 622, 150, 626], SOOT, ol);
  // brass stays and handrails
  out += brassRod('M197 470L142 622', 9) + brassRod('M434 470L404 624', 9) + brassRod('M440 468L716 516', 7) + brassRod('M388 334L640 420', 7);
  out += brassRod('M430 350L428 366M520 380L518 398M620 414L618 430', 5);
  out += circle(197, 468, 9, { fill: BRASS, ...thin }) + circle(436, 466, 10, { fill: BRASS, ...thin }) + circle(388, 334, 8, { fill: BRASS_LIT, ...thin });
  // pilot beam
  out += pg([130, 616, 420, 606, 424, 628, 126, 640], IRON_LIT, ol);
  out += rect(128, 610, 24, 20, { fill: BRASS, ...thin }) + rect(396, 602, 24, 22, { fill: BRASS, ...thin });
  // cowcatcher
  out += pg([118, 640, 442, 632, 434, 862, -20, 892, -20, 850, 80, 700], SOOT, ol);
  let slats = '';
  for (let i = 0; i < 9; i++) {
    const tx = 138 + i * 33, bx = 4 + i * 49;
    slats += `M${n(tx)} ${n(654)}L${n(tx + 20)} ${n(653.4)}L${n(bx + 29)} ${n(852 - i * 0.6)}L${n(bx)} ${n(853 - i * 0.6)}Z`;
  }
  out += path(slats, { fill: RED_LIT, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += pg([116, 638, 442, 630, 442, 654, 114, 662], RED_LIT, ol) + pg([420, 654, 442, 654, 434, 856, 412, 856], RED_LIT, thin);
  out += pg([-20, 848, 434, 842, 434, 868, 110, 908, -20, 886], RED_LIT, ol) + pg([-20, 872, 110, 892, 434, 858, 434, 868, 110, 908, -20, 886], '#a5503b');
  out += pg([118, 640, 76, 694, 100, 712, 126, 662], '#5a4a4c', thin);
  return out;
}

/** The player's arm stretched toward the grab rail, drawn over the rider. */
function reach(): string {
  const ol = { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' } as const;
  // sleeve from the shoulder to the cuff, shaded underneath
  return path(dSmooth([892, 574, 930, 564, 970, 560, 1003, 558, 1006, 572, 1003, 587, 960, 596, 924, 608, 900, 612, 888, 594], true), { fill: '#cb7c38', ...ol })
    + path(dSmooth([900, 600, 940, 590, 1000, 580, 1002, 586, 960, 595, 924, 607, 902, 610], true), { fill: '#8f5a2c' })
    + path('M990 559L994 573L991 588', { fill: 'none', stroke: INK, 'stroke-width': 2.2, 'stroke-linecap': 'round' })
    // the open hand, fingers spread toward the rail
    + poly([1003, 561, 1007, 556, 1012, 548, 1017, 551, 1014, 559, 1023, 555, 1035, 551, 1037, 556, 1026, 562, 1040, 561, 1040, 566, 1027, 568, 1038, 571, 1037, 576, 1025, 575,
      1032, 581, 1029, 585, 1019, 581, 1010, 586, 1003, 584], { fill: '#fab072', ...ol, 'stroke-width': 2.5 });
}

/** Dust kicked up along the deck behind the horse, and the rider's shadow on the planks. */
function dust(): string {
  return pg([790, 1000, 850, 962, 900, 940, 958, 906, 1010, 900, 1004, 930, 950, 962, 900, 1002, 840, 1040, 790, 1062, 730, 1140, 650, 1140, 700, 1062], '#614549')
    + billowRing([520, 962, 580, 940, 640, 952, 690, 990, 722, 1050, 730, 1140, 520, 1140], '#dd9a6c')
    + billowRing([380, 1000, 392, 940, 440, 900, 500, 905, 540, 940, 560, 990, 600, 1010, 640, 1040, 650, 1090, 690, 1100, 700, 1140, 380, 1140], '#fdd8a6')
    + billowRing([480, 962, 520, 950, 556, 976, 540, 1002, 500, 992], '#e0a274') + billowRing([560, 1062, 600, 1042, 640, 1070, 620, 1112, 572, 1102], '#e0a274')
    + billowRing([420, 1030, 450, 1010, 480, 1030, 460, 1056, 430, 1052], '#e0a274');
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
    sky(), landLeft(), landRight(), smoke(), gorge(),
    farTrestle(), trestle(),
    deck(), cars(), tender(), locomotive(),
    dust(), g({ transform: 'translate(792 1062) rotate(9) scale(1.15 0.97)' }, riderBack(0, 0, 0.85, undefined, { dust: false, shadow: false })), reach(),
    logoPlaque(), compass(), objectiveCard('REACH RIVERDALE', 'Follow the trail to town.'), horsePanel({ stamina: 0.86, gait: 'Canter' }),
    prompt(),
  ]);
}
