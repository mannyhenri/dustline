// The cattle drive: the herd strung out toward the river crossing, the chuck wagon, and the hands
// marked for the player. Design: Same-art-direction-as-the-reference-exac9.png
import {
  EVENING, INK, TURQUOISE, TURQUOISE_LIGHT, circle, compass, distantTrain, dSmooth, ellipse, g, grass,
  horsePanel, n, paper, path, poly, rect, riderBack, rng, shrubs, star, svgDoc, text, textWidth, trestle,
} from '@dustline/render';
import type { SkyPalette } from '@dustline/render';

const P: SkyPalette = EVENING;

// Colours read off the design.
const SKY = ['#d46040', '#ee7340', '#fc994a', '#fdc86d', '#fddba0'] as const;
const CLOUD = '#fbdcb3';
const CLOUD_SHADE = '#8c7384';
const RANGE_FAR = '#aebbdd';
const RANGE = '#99a2ce';
const RANGE_NEAR = '#8e8fbd';
const HILL = '#8a87aa';
const HILL_DARK = '#7c7499';
const ROCK_LIT = '#fd8b45';
const ROCK_RED = '#f47d55';
const ROCK_PINK = '#f79880';
const ROCK_SHADE = '#8e504a';
const ROCK_DEEP = '#6d4c5d';
const STRIPE = '#fbcd97';
const STRIPE_SHADE = '#b79a98';
const PLAIN = '#fcb65e';
const PLAIN_LIT = '#fdbf5c';
const SLOPE = '#faa84f';
const FIELD = '#fdb851';
const TRAIL = '#ec9e6c';
const TRAIL_LIT = '#f4b07c';
const DUST = '#fdcd96';
const DUST_SHADE = '#efac76';
const WATER = '#96a6d3';
const WATER_DEEP = '#7f8fc8';
const WATER_LIT = '#e3e3e8';
const FIR = '#3d3828';
const FIR_LIT = '#5a5632';
const BUSH = '#7d7a58';
const BUSH_LIT = '#a09a6c';
const SAGE = '#b7a278';
const SAGE_DARK = '#675945';
const SAGE_MID = '#9a8a66';
const SHADOW = '#7a5562';

/** A closed smooth shape. */
function blob(p: number[], fill: string, a: Record<string, string | number> = {}): string {
  return path(dSmooth(p, true), { fill, ...a });
}

/** Ink outline of a given width. */
function ink(w: number): Record<string, string | number> {
  return { stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
}

/** Path data for a full circle. */
function dCircle(cx: number, cy: number, r: number): string {
  return `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
}

/** A cloud shape: scallops bulging up through `top` (left to right), closed along `base` (right to left). */
function scallops(top: number[], base: number[], fill: string): string {
  let d = `M${n(top[0]!)} ${n(top[1]!)}`;
  for (let i = 2; i < top.length; i += 2) {
    const r = Math.hypot(top[i]! - top[i - 2]!, top[i + 1]! - top[i - 1]!) * 0.62;
    d += `A${n(r)} ${n(r)} 0 0 1 ${n(top[i]!)} ${n(top[i + 1]!)}`;
  }
  for (let i = 0; i < base.length; i += 2) d += `L${n(base[i]!)} ${n(base[i + 1]!)}`;
  return path(d + 'Z', { fill });
}

/** A billow of trail dust: big uneven heaps, a peach hollow under them and a pale roll in front. */
function dust(x: number, y: number, w: number, h: number, seed: number): string {
  const r = rng(seed * 577 + 19);
  const tier = (x0: number, w0: number, h0: number, fill: string): string => {
    const nb = Math.max(3, Math.round(w0 / (h0 * 0.8)));
    const top = [x0, y];
    for (let i = 1; i < nb; i++) {
      const t = i / nb;
      const env = Math.pow(Math.sin(Math.PI * t), 0.7);
      top.push(x0 + w0 * (t + ((r() - 0.5) * 0.5) / nb), y - h0 * env * (0.6 + r() * 0.4));
    }
    top.push(x0 + w0, y);
    return scallops(top, [x0 + w0 * 0.75, y + h0 * 0.1, x0 + w0 * 0.3, y + h0 * 0.12], fill);
  };
  const lean = r() < 0.5 ? 0.06 : 0.2;
  return tier(x, w, h, DUST) + tier(x + w * lean, w * 0.74, h * 0.62, DUST_SHADE) + tier(x + w * (lean - 0.04), w * 0.66, h * 0.4, DUST);
}

function sky(): string {
  let out = rect(-10, -10, 2020, 100, { fill: SKY[0] }) + rect(-10, 88, 2020, 120, { fill: SKY[1] })
    + rect(-10, 205, 2020, 110, { fill: SKY[2] }) + rect(-10, 312, 2020, 72, { fill: SKY[3] }) + rect(-10, 381, 2020, 200, { fill: SKY[4] });
  // the left cloud
  out += scallops([385, 205, 450, 195, 490, 182, 540, 170, 548, 148, 585, 125, 630, 115, 655, 138, 690, 142, 720, 160, 760, 172, 815, 178, 885, 190],
    [760, 197, 560, 204, 430, 208], CLOUD);
  out += poly([490, 192, 560, 186, 640, 178, 668, 180, 652, 186, 760, 184, 840, 186, 885, 190, 800, 195, 665, 199, 652, 208, 572, 208, 560, 203,
    440, 206, 425, 202, 500, 198], { fill: CLOUD_SHADE });
  out += poly([648, 132, 657, 131, 664, 148, 652, 146], { fill: CLOUD_SHADE });
  // the big bank on the right
  out += scallops([920, 310, 980, 290, 1035, 278, 1042, 262, 1070, 248, 1105, 240, 1112, 222, 1150, 208, 1190, 198, 1215, 225, 1240, 220,
    1268, 198, 1275, 176, 1320, 168, 1372, 165, 1380, 148, 1412, 135, 1418, 112, 1452, 100, 1482, 84, 1530, 72, 1572, 98, 1600, 130,
    1640, 155, 1675, 142, 1712, 160, 1735, 190, 1775, 185, 1825, 180, 1856, 196], [1870, 230, 1500, 290, 1100, 300, 1000, 306], CLOUD);
  out += poly([1205, 262, 1260, 259, 1282, 265, 1322, 262, 1340, 240, 1420, 238, 1446, 246, 1480, 244, 1490, 226, 1502, 215, 1530, 215,
    1562, 222, 1640, 232, 1660, 225, 1680, 210, 1690, 190, 1702, 188, 1722, 190, 1745, 205, 1770, 212, 1850, 212, 1856, 196, 1870, 198,
    1880, 220, 1896, 232, 1960, 250, 1900, 252, 1800, 258, 1700, 268, 1650, 270, 1560, 282, 1550, 290, 1562, 298, 1500, 300, 1360, 300,
    1350, 306, 1280, 310, 1220, 312, 1150, 308, 1140, 300, 1100, 302, 1080, 296, 1092, 290, 1140, 285, 1210, 280, 1226, 275, 1200, 270],
    { fill: CLOUD_SHADE });
  out += poly([1570, 104, 1590, 108, 1605, 125, 1620, 135, 1632, 150, 1622, 165, 1600, 170, 1590, 185, 1575, 180, 1545, 175, 1540, 170,
    1562, 158, 1572, 140, 1578, 125], { fill: CLOUD_SHADE });
  // wisps low in the sky
  out += scallops([1215, 348, 1262, 340, 1288, 334, 1312, 341, 1362, 340, 1392, 331, 1414, 337, 1452, 348], [1330, 351], CLOUD)
    + poly([1222, 348, 1300, 343, 1340, 346, 1400, 342, 1452, 348, 1340, 352], { fill: CLOUD_SHADE });
  out += scallops([1555, 371, 1600, 361, 1626, 348, 1648, 356, 1682, 366, 1702, 373], [1620, 375], CLOUD)
    + poly([1570, 371, 1640, 368, 1702, 373, 1620, 376], { fill: CLOUD_SHADE });
  out += scallops([1805, 369, 1852, 362, 1880, 343, 1902, 351, 1932, 362, 1957, 367], [1880, 371], CLOUD)
    + poly([1856, 362, 1880, 356, 1930, 362, 1957, 367, 1870, 368], { fill: CLOUD_SHADE });
  return out;
}

/** A fir: a dark jagged cone with a slightly lighter sunward side. */
function fir(x: number, y: number, h: number, dark = FIR, lit = FIR_LIT): string {
  const tiers = h > 60 ? 6 : h > 26 ? 5 : 4;
  const w = h * 0.3;
  let right = '', left = '';
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers;
    const yy = y - h + h * 0.94 * t;
    const hw = w * (0.25 + 0.75 * t);
    right += `L${n(x + hw)} ${n(yy)}L${n(x + hw * 0.45)} ${n(yy - h * 0.035)}`;
    left = `L${n(x - hw * 0.45)} ${n(yy - h * 0.035)}L${n(x - hw)} ${n(yy)}` + left;
  }
  const body = `M${n(x)} ${n(y - h)}${right}L${n(x)} ${n(y)}${left}Z`;
  let sun = '';
  if (h > 22) {
    for (let i = 1; i <= tiers; i++) {
      const t = i / tiers;
      const yy = y - h + h * 0.94 * t;
      const hw = w * (0.25 + 0.75 * t);
      sun += `M${n(x - hw * 0.2)} ${n(yy - h * 0.12)}L${n(x - hw * 0.9)} ${n(yy - h * 0.012)}L${n(x - hw * 0.3)} ${n(yy - h * 0.03)}Z`;
    }
  }
  return path(body, { fill: dark }) + (sun ? path(sun, { fill: lit }) : '');
}

/** Firs listed as x, base y, height. */
function firs(list: number[], dark = FIR, lit = FIR_LIT): string {
  const items: [number, number, number][] = [];
  for (let i = 0; i < list.length; i += 3) items.push([list[i]!, list[i + 1]!, list[i + 2]!]);
  items.sort((a, b) => a[1] - b[1]);
  return items.map(([x, y, h]) => fir(x, y, h, dark, lit)).join('');
}

/** The far ranges, the two mesas, the butte and the haze over the plain. */
function farLand(): string {
  const X = 2010;
  let out = '';
  // palest range, far right
  out += poly([1150, 400, 1210, 398, 1262, 402, 1345, 394, 1400, 405, 1440, 402, 1482, 410, 1560, 402, 1600, 399, 1662, 396, 1700, 402,
    1830, 402, 1900, 410, X, 407, X, 470, 1150, 470], { fill: RANGE_FAR });
  // the snow range
  out += poly([470, 372, 500, 358, 528, 346, 545, 349, 562, 352, 600, 368, 618, 376, 650, 366, 690, 360, 735, 352, 760, 356, 800, 362,
    850, 371, 905, 386, 960, 395, 1000, 400, 1060, 395, 1100, 388, 1140, 392, 1200, 400, 1280, 418, 1400, 436, 1500, 450, 1560, 456,
    1560, 540, 470, 540], { fill: RANGE });
  out += poly([498, 360, 528, 346, 545, 349, 562, 352, 590, 364, 568, 360, 574, 372, 552, 362, 540, 374, 530, 360, 514, 372, 512, 362],
    { fill: CLOUD })
    + poly([640, 370, 690, 360, 735, 352, 760, 356, 800, 362, 826, 370, 790, 367, 800, 378, 768, 366, 752, 380, 738, 364, 716, 376,
      706, 366, 672, 376, 676, 368], { fill: CLOUD });
  out += poly([850, 396, 905, 398, 1000, 404, 1100, 420, 1200, 444, 1300, 452, 1440, 462, 1560, 470, 1560, 540, 700, 540, 700, 410],
    { fill: RANGE_NEAR });
  out += poly([1150, 432, 1200, 430, 1300, 425, 1400, 440, 1500, 450, 1560, 456, 1560, 480, 1150, 480], { fill: RANGE });
  // hills behind the left mesa and the forest under the middle mesa
  out += poly([470, 400, 560, 418, 640, 422, 700, 430, 700, 540, 470, 540], { fill: RANGE_NEAR });
  // the middle mesa
  out += poly([628, 424, 650, 416, 700, 414, 760, 412, 840, 411, 900, 414, 924, 420], { fill: HILL_DARK });
  let fringe = '';
  for (let x = 640; x < 920; x += 9) fringe += `M${x} 416L${x + 3} ${408 + ((x * 7) % 5)}L${x + 6} 416Z`;
  out += path(fringe, { fill: HILL_DARK });
  out += poly([540, 434, 600, 428, 660, 422, 925, 421, 936, 430, 942, 453, 880, 449, 830, 444, 750, 447, 700, 444, 650, 439, 590, 440],
    { fill: ROCK_PINK });
  out += poly([660, 421, 925, 420, 928, 424, 658, 425], { fill: STRIPE });
  out += poly([925, 421, 936, 430, 942, 453, 928, 452], { fill: HILL_DARK });
  out += path('M690 425L686 444M722 425L718 446M760 425L757 446M792 425L790 445M852 425L850 446M886 425L884 448M906 425L905 450M628 428L620 440',
    { fill: 'none', stroke: '#b9728a', 'stroke-width': 2 });
  out += poly([470, 428, 560, 436, 650, 440, 750, 447, 850, 452, 942, 454, 1000, 472, 1060, 494, 1120, 508, 1120, 540, 470, 540], { fill: HILL });
  out += poly([760, 449, 850, 452, 942, 454, 1000, 472, 1042, 490, 1092, 498, 1010, 488, 960, 478, 900, 470, 850, 462, 800, 458],
    { fill: '#d2a2b8' });
  out += poly([850, 463, 900, 471, 960, 479, 940, 484, 880, 476], { fill: ROCK_PINK, opacity: 0.8 });
  let trees = '';
  for (let x = 520; x < 1040; x += 11) {
    const y = 441 + (x - 520) * 0.105 + ((x * 13) % 7);
    trees += `M${x} ${n(y)}L${x + 3} ${n(y - 7)}L${x + 6} ${n(y)}Z`;
  }
  out += path(trees, { fill: HILL_DARK });
  // the second mesa, beyond the water tower
  out += poly([1150, 470, 1200, 462, 1270, 455, 1400, 457, 1420, 470, 1432, 486, 1470, 494, 1150, 494], { fill: '#c99cb7' });
  out += poly([1264, 456, 1400, 457, 1402, 461, 1262, 460], { fill: '#e8c4c0' });
  out += poly([1400, 457, 1420, 470, 1432, 486, 1410, 484], { fill: HILL });
  out += path('M1262 460L1256 478M1300 460L1304 480M1340 460L1336 482M1372 460L1378 482', { fill: 'none', stroke: HILL, 'stroke-width': 2 });
  out += poly([1150, 478, 1250, 474, 1350, 480, 1440, 490, 1560, 496, 1560, 540, 1150, 540], { fill: HILL });
  // the butte
  const lit = '#fa9475', shade = '#887590';
  out += poly([1440, 504, 1500, 490, 1560, 475, 1600, 462, 1640, 450, 1670, 432, 1688, 420, 1696, 372, 1706, 368, 1710, 356, 1716, 352,
    1730, 356, 1748, 358, 1766, 362, 1770, 396, 1774, 386, 1788, 384, 1792, 404, 1795, 382, 1815, 384, 1820, 420, 1828, 432, 1860, 455,
    1900, 480, 1960, 500, X, 505, X, 540, 1440, 540], { fill: lit });
  out += poly([1746, 357, 1766, 362, 1770, 396, 1772, 424, 1748, 428, 1742, 400], { fill: shade })
    + poly([1774, 386, 1788, 384, 1792, 404, 1794, 426, 1776, 424], { fill: shade })
    + poly([1806, 383, 1815, 384, 1820, 420, 1828, 432, 1808, 428], { fill: shade });
  out += path('M1706 368L1702 418M1716 352L1712 372M1730 356L1728 424', { fill: 'none', stroke: '#d9705c', 'stroke-width': 2 });
  out += poly([1762, 428, 1828, 432, 1860, 455, 1900, 480, 1960, 500, X, 505, X, 540, 1760, 540, 1790, 470], { fill: shade });
  out += poly([1648, 444, 1790, 443, 1794, 450, 1640, 451], { fill: STRIPE }) + poly([1790, 443, 1840, 446, 1850, 452, 1794, 450], { fill: '#b6a0a8' });
  out += poly([1590, 466, 1596, 434, 1608, 433, 1613, 464], { fill: lit }) + poly([1604, 433, 1608, 433, 1613, 464, 1606, 465], { fill: shade });
  out += poly([1500, 492, 1600, 478, 1700, 474, 1790, 480, 1700, 490, 1640, 488, 1560, 500], { fill: shade, opacity: 0.7 });
  out += poly([1640, 466, 1700, 462, 1750, 466, 1700, 472], { fill: shade, opacity: 0.55 });
  out += poly([1860, 462, 1900, 452, 1960, 444, X, 438, X, 476, 1930, 478], { fill: '#8d7a96' });
  out += poly([1900, 474, 1960, 468, X, 470, X, 488, 1930, 486], { fill: lit });
  out += poly([1400, 508, 1500, 498, 1640, 494, 1780, 498, X, 500, X, 540, 1400, 540], { fill: '#8e87aa' });
  out += poly([1790, 504, 1900, 500, X, 503, X, 516, 1800, 514], { fill: '#f8a07c' });
  // haze over the foot of the ranges
  out += rect(460, 505, 1560, 16, { fill: '#b79aa8' }) + rect(460, 514, 1560, 14, { fill: '#d5a9a0' }) + rect(460, 524, 1560, 16, { fill: '#f0b08a' });
  return out;
}

/** The railhead on the horizon: train, trestle, water tower and stock pens. */
function railhead(): string {
  const dark = '#5a4048';
  let out = '';
  out += shrubs(690, 529, 1100, 528, 30, 4, '#8c8a86', undefined, 21);
  out += rect(690, 526.5, 1010, 1.6, { fill: dark, opacity: 0.8 });
  out += trestle(1172, 1336, 521, 8, dark) + distantTrain(1104, 527, 0.72, { body: '#5a3a3c', smoke: '#fbe9c8' });
  out += path('M1338 529L1343 510M1361 529L1356 510M1349.500 529L1349.500 510M1339 524L1360 514M1360 524L1339 514', { fill: 'none', stroke: dark, 'stroke-width': 1.6 })
    + rect(1341, 497, 17, 13, { fill: '#e0865c', stroke: dark, 'stroke-width': 1 }) + rect(1350, 497, 8, 13, { fill: '#a8604c' })
    + poly([1338, 497, 1349.5, 491, 1361, 497], { fill: dark });
  let pens = '';
  for (let x = 1430; x <= 1640; x += 10) pens += `M${x} 524L${x} 540`;
  out += path(pens + 'M1428 528L1642 528M1428 534L1642 534', { fill: 'none', stroke: dark, 'stroke-width': 1.4 });
  out += rect(1534, 519, 23, 21, { fill: '#f0cfa4', stroke: dark, 'stroke-width': 1 }) + rect(1548, 519, 9, 21, { fill: '#c98f74' })
    + poly([1530, 519, 1545, 512, 1561, 519], { fill: '#d98a5c', stroke: dark, 'stroke-width': 1 }) + rect(1540, 527, 5, 13, { fill: dark })
    + rect(1621, 522, 13, 18, { fill: '#e2a882', stroke: dark, 'stroke-width': 1 }) + poly([1618, 522, 1627, 516, 1637, 522], { fill: '#c9785a', stroke: dark, 'stroke-width': 1 });
  return out;
}

/** A longhorn of the far herd wading the ford, seen from the side. */
function fordCow(x: number, y: number, h: number, coat: Coat): string {
  const [lit, , shade] = coat;
  const w = h * 1.5;
  return ellipse(x, y + 1, w * 0.62, h * 0.12, { fill: WATER_LIT })
    + path(`M${n(x - w * 0.36)} ${n(y)}L${n(x - w * 0.36)} ${n(y - h * 0.5)}M${n(x - w * 0.2)} ${n(y)}L${n(x - w * 0.2)} ${n(y - h * 0.5)}M${n(x + w * 0.2)} ${n(y)}L${n(x + w * 0.2)} ${n(y - h * 0.5)}M${n(x + w * 0.36)} ${n(y)}L${n(x + w * 0.36)} ${n(y - h * 0.5)}`,
      { fill: 'none', stroke: shade, 'stroke-width': Math.max(1.2, h * 0.12) })
    + ellipse(x, y - h * 0.66, w * 0.47, h * 0.34, { fill: shade })
    + ellipse(x, y - h * 0.72, w * 0.45, h * 0.27, { fill: lit })
    + ellipse(x + w * 0.52, y - h * 0.86, h * 0.2, h * 0.17, { fill: shade })
    + path(`M${n(x + w * 0.42)} ${n(y - h * 1.02)}L${n(x + w * 0.66)} ${n(y - h * 1.06)}`, { fill: 'none', stroke: HORN, 'stroke-width': Math.max(1, h * 0.09) });
}

/** The plain and the river the herd is fording. */
function plain(): string {
  let out = '';
  out += rect(-10, 536, 2020, 610, { fill: PLAIN });
  out += poly([640, 544, 1000, 540, 1500, 546, 2010, 540, 2010, 560, 1600, 562, 1200, 556, 800, 562], { fill: PLAIN_LIT });
  out += poly([700, 592, 900, 586, 1100, 590, 1210, 600, 1000, 602, 800, 604], { fill: '#f6a653', opacity: 0.7 });
  out += railhead();
  // the far bank beyond the river
  out += poly([1500, 566, 1700, 572, 1900, 580, 2010, 584, 2010, 640, 1900, 612, 1750, 596, 1600, 584, 1450, 576], { fill: '#f8ac5c' });
  out += poly([1560, 580, 1750, 592, 1900, 608, 1960, 622, 1900, 616, 1750, 600, 1600, 588], { fill: '#f0a47c' });
  // the river
  out += path(dSmooth([1205, 564, 1300, 570, 1450, 576, 1600, 584, 1750, 596, 1850, 606, 1905, 616, 1900, 628, 1860, 640, 1800, 650, 1700, 664,
    1600, 673, 1500, 675, 1400, 668, 1320, 654, 1290, 640, 1296, 620, 1310, 604, 1290, 590, 1250, 578, 1205, 572], true), { fill: WATER });
  out += path(dSmooth([1420, 584, 1600, 592, 1780, 606, 1880, 618, 1760, 622, 1600, 610, 1460, 600], true), { fill: WATER_DEEP, opacity: 0.6 });
  out += path(dSmooth([1330, 646, 1450, 656, 1600, 660, 1760, 648, 1700, 664, 1560, 670, 1420, 664], true), { fill: WATER_DEEP, opacity: 0.6 });
  out += path('M1330 640L1450 652M1380 628L1470 634M1500 662L1640 658M1700 622L1820 628M1700 606L1850 614M1440 590L1560 595M1320 576L1400 580'
    + 'M1740 652L1810 644M1580 602L1700 610M1470 612L1560 616M1240 572L1290 578M1620 590L1720 598M1790 634L1870 626M1400 646L1520 650',
    { fill: 'none', stroke: WATER_LIT, 'stroke-width': 2.6, 'stroke-linecap': 'round' });
  // sandbars
  const bar = (x: number, y: number, w: number, h: number) =>
    path(`M${n(x)} ${n(y)}C${n(x + w * 0.1)} ${n(y - h * 1.3)} ${n(x + w * 0.9)} ${n(y - h * 1.3)} ${n(x + w)} ${n(y)}Z`, { fill: '#f6c394', stroke: '#8a6a66', 'stroke-width': 1 })
    + path(`M${n(x + w * 0.55)} ${n(y)}C${n(x + w * 0.62)} ${n(y - h * 0.7)} ${n(x + w * 0.9)} ${n(y - h * 0.9)} ${n(x + w)} ${n(y)}Z`, { fill: '#b98a78' })
    + rect(x - w * 0.1, y - 0.5, w * 1.3, 2.4, { fill: WATER_DEEP });
  out += bar(1676, 650, 76, 18) + bar(1636, 652, 48, 12) + bar(1758, 648, 50, 12) + bar(1558, 652, 40, 7) + bar(1606, 646, 34, 6) + bar(1650, 640, 26, 5);
  // the far herd strung across the ford
  for (let i = 0; i < 30; i++) {
    const t = i / 29;
    const x = 1290 + 384 * t, y = (t < 0.55 ? 636 - 10 * t : 630.500 - 32 * ((t - 0.55) / 0.45)) + (i % 3) * 1.2;
    out += fordCow(x, y, 20 - 11 * t, COATS[(i * 5) % 4]!);
  }
  // the near bank and the shade lying across the grass
  out += poly([1380, 690, 1560, 684, 1700, 676, 1900, 664, 1980, 668, 1880, 680, 1760, 692, 1620, 700, 1460, 700], { fill: '#c98466', opacity: 0.75 });
  out += poly([1500, 720, 1700, 728, 1900, 742, 2010, 740, 2010, 1140, 1500, 1140, 1560, 900], { fill: FIELD });
  // shrubs along the banks and across the plain
  out += shrubs(700, 566, 850, 570, 7, 8, BUSH, BUSH_LIT, 32)
    + shrubs(862, 594, 930, 592, 5, 10, BUSH, BUSH_LIT, 33) + shrubs(1222, 600, 1322, 596, 8, 11, '#6f6f52', BUSH, 34)
    + shrubs(1500, 566, 2000, 560, 26, 8, BUSH, BUSH_LIT, 35) + shrubs(1890, 636, 2010, 612, 8, 16, '#6f6a48', '#8a8558', 36)
    + shrubs(1200, 552, 1500, 556, 12, 5, BUSH, undefined, 37) + shrubs(1460, 682, 1560, 684, 5, 8, BUSH, BUSH_LIT, 39)
    + shrubs(600, 628, 640, 628, 3, 8, BUSH, BUSH_LIT, 40) + shrubs(1750, 608, 1800, 606, 3, 8, '#6f6f52', BUSH, 43);
  return out;
}

/** The mesa on the left: two blocks of cliff over stepped ledges, with fir slopes between. */
function mesa(): string {
  let out = '';
  // wooded shoulder, top left
  out += poly([-10, 150, 40, 165, 100, 186, 97, 220, -10, 220], { fill: SLOPE });
  out += firs([4, 168, 46, 20, 172, 50, 38, 180, 44, 55, 186, 44, 72, 192, 38, 88, 198, 30, 12, 196, 40, 46, 206, 36]);
  // the upper block
  out += poly([-10, 205, 97, 187, 140, 178, 152, 163, 192, 161, 205, 168, 252, 176, 290, 186, 316, 192, 322, 225, 332, 272, 345, 340, 362, 374,
    200, 376, -10, 330], { fill: ROCK_LIT });
  out += poly([97, 187, 140, 178, 152, 163, 192, 161, 205, 168, 252, 176, 205, 178, 160, 181], { fill: '#fe9d58' });
  out += poly([60, 276, 335, 286, 345, 340, 362, 374, 240, 376, 150, 346, -10, 300, -10, 276], { fill: ROCK_RED });
  out += poly([-10, 260, 255, 257, 255, 275, -10, 278], { fill: STRIPE });
  out += poly([-10, 276, 230, 276, 262, 300, 300, 340, 330, 374, 240, 376, 150, 346, -10, 300], { fill: ROCK_LIT });
  out += poly([236, 174, 290, 186, 316, 192, 322, 225, 330, 264, 256, 258, 246, 215], { fill: ROCK_SHADE });
  out += poly([258, 180, 274, 184, 282, 258, 270, 258], { fill: ROCK_DEEP }) + poly([296, 190, 306, 192, 316, 262, 304, 261], { fill: ROCK_DEEP });
  out += poly([255, 257, 330, 264, 334, 286, 255, 275], { fill: STRIPE_SHADE });
  out += poly([262, 275, 334, 286, 345, 340, 362, 374, 330, 374, 300, 340, 280, 300], { fill: ROCK_SHADE });
  out += poly([150, 192, 158, 190, 142, 240, 137, 238], { fill: ROCK_SHADE }) + poly([182, 208, 187, 206, 186, 256, 180, 256], { fill: ROCK_SHADE })
    + poly([222, 250, 228, 276, 240, 330, 232, 330, 222, 280], { fill: ROCK_SHADE }) + poly([86, 200, 92, 198, 76, 258, 70, 258], { fill: ROCK_SHADE });
  // cracks down the sunlit face
  out += poly([104, 190, 110, 189, 100, 232, 104, 258, 97, 258, 94, 230], { fill: '#c9562f' }) + poly([128, 184, 133, 183, 126, 222, 130, 258, 124, 258, 121, 222], { fill: '#c9562f' })
    + poly([166, 182, 172, 181, 168, 214, 174, 258, 166, 258, 162, 216], { fill: ROCK_SHADE }) + poly([206, 180, 213, 179, 212, 224, 218, 258, 209, 258, 205, 222], { fill: ROCK_SHADE })
    + poly([30, 200, 35, 199, 30, 240, 33, 258, 26, 258, 25, 238], { fill: '#c9562f' }) + poly([56, 196, 60, 195, 56, 258, 51, 258], { fill: '#c9562f' });
  out += path('M97 187L160 181L205 178L252 176M112 220L118 208M160 226L170 222L176 232M200 190L206 212M120 196L114 250M226 182L236 246'
    + 'M70 284L64 318M110 286L116 330M150 288L146 340M190 290L198 356M226 292L232 366M40 282L44 304',
    { fill: 'none', stroke: '#a8482c', 'stroke-width': 2 });
  out += path('M-10 205L97 187L140 178L152 163L192 161L205 168L252 176L290 186L316 192L322 225L332 272L345 340', { fill: 'none', ...ink(2.2) });
  // the second block, in shadow
  out += poly([330, 266, 375, 275, 378, 285, 440, 293, 468, 297, 472, 330, 485, 385, 505, 420, 522, 444, 400, 444, 352, 384, 340, 330], { fill: ROCK_DEEP });
  out += poly([384, 286, 412, 290, 420, 345, 400, 362, 390, 320], { fill: ROCK_LIT }) + poly([430, 293, 446, 295, 452, 335, 440, 346], { fill: ROCK_LIT })
    + poly([398, 364, 426, 350, 456, 340, 470, 386, 420, 392], { fill: ROCK_RED });
  out += poly([350, 380, 420, 388, 484, 398, 502, 414, 430, 404, 356, 394], { fill: STRIPE_SHADE });
  out += path('M330 266L375 275L378 285L440 293L468 297L472 330L485 385L505 420L522 444', { fill: 'none', ...ink(2) });
  // talus dome under the blocks
  out += blob([286, 376, 300, 362, 335, 354, 372, 360, 402, 378, 420, 396, 300, 396], ROCK_LIT);
  // fir slope between the block and the first ledge
  out += poly([-10, 298, 60, 312, 150, 343, 240, 373, 262, 392, 150, 356, -10, 356], { fill: SLOPE });
  out += firs([8, 262, 50, 26, 270, 58, 46, 276, 52, 64, 284, 60, 84, 292, 54, 104, 298, 48, 122, 322, 50, 180, 352, 48, 228, 370, 44,
    250, 382, 40, 274, 392, 38, 312, 400, 30, 60, 330, 44, 90, 340, 40]);
  out += firs([6, 236, 44, 24, 244, 50, 44, 250, 46, 62, 258, 50, 80, 266, 44, 10, 330, 46, 36, 338, 50, 110, 350, 40, 134, 358, 36, 160, 366, 40, 206, 380, 36]);
  out += firs([15, 302, 52, 45, 308, 66, 75, 304, 56, 102, 314, 72, 140, 342, 62, 165, 348, 42, 195, 358, 56, 215, 366, 36, 240, 376, 42,
    262, 388, 46, 285, 394, 40, 302, 398, 30, 322, 402, 26, 342, 406, 30, 28, 352, 40]);
  // first ledge
  out += poly([-10, 375, 150, 373, 200, 382, 250, 398, 258, 432, 240, 472, 180, 458, 100, 446, -10, 428], { fill: ROCK_RED });
  out += poly([-10, 352, 150, 350, 200, 360, 242, 376, 250, 398, 200, 382, 150, 373, -10, 375], { fill: STRIPE });
  out += poly([92, 374, 110, 374, 116, 446, 98, 443], { fill: ROCK_SHADE })
    + poly([166, 377, 200, 382, 250, 398, 258, 432, 240, 472, 222, 466, 214, 424, 176, 404], { fill: ROCK_SHADE })
    + poly([40, 375, 48, 375, 50, 436, 44, 435], { fill: ROCK_SHADE });
  out += poly([150, 351, 200, 360, 242, 376, 250, 398, 200, 382, 150, 373], { fill: STRIPE_SHADE });
  out += path('M20 378L16 428M70 378L74 440M134 376L130 448M150 376L156 452', { fill: 'none', stroke: '#a8482c', 'stroke-width': 2 });
  out += path('M-10 352L150 350L200 360L242 376', { fill: 'none', ...ink(1.8) });
  // second dome and the middle ledge
  out += blob([196, 466, 210, 442, 245, 431, 285, 437, 300, 460, 306, 492, 200, 484], '#f88151');
  out += poly([252, 422, 300, 432, 358, 440, 374, 502, 320, 492, 296, 470], { fill: ROCK_DEEP });
  out += poly([258, 424, 290, 430, 296, 468, 270, 452], { fill: ROCK_RED });
  out += poly([250, 405, 340, 420, 356, 428, 358, 440, 300, 432, 252, 422], { fill: STRIPE }) + poly([310, 415, 340, 420, 356, 428, 358, 440, 316, 434], { fill: STRIPE_SHADE });
  // third ledge
  out += poly([340, 410, 430, 420, 500, 436, 522, 454, 440, 448, 360, 432], { fill: ROCK_RED });
  out += poly([420, 418, 500, 436, 522, 454, 470, 452, 440, 442], { fill: ROCK_DEEP });
  out += poly([300, 385, 400, 395, 430, 400, 490, 415, 506, 426, 500, 437, 430, 421, 340, 411, 300, 400], { fill: STRIPE })
    + poly([430, 400, 490, 415, 506, 426, 500, 437, 430, 421], { fill: STRIPE_SHADE });
  // the ramp running down to the plain
  out += poly([350, 430, 440, 446, 522, 452, 580, 480, 640, 516, 700, 545, 724, 557, 600, 553, 480, 531, 400, 501, 360, 471], { fill: ROCK_RED });
  out += poly([440, 447, 522, 453, 580, 481, 640, 517, 600, 505, 540, 480, 500, 468], { fill: '#fba35a' });
  out += poly([372, 470, 420, 470, 470, 512, 440, 520, 400, 500], { fill: ROCK_DEEP }) + poly([500, 472, 540, 482, 592, 524, 560, 530, 520, 502], { fill: ROCK_DEEP })
    + poly([600, 514, 640, 520, 694, 550, 650, 549], { fill: ROCK_DEEP }) + poly([440, 520, 470, 512, 520, 534, 490, 534], { fill: '#f88151' });
  // lower slope
  out += poly([-10, 425, 100, 447, 200, 474, 330, 510, 450, 532, 600, 552, 760, 560, 760, 640, -10, 660], { fill: SLOPE });
  out += poly([-10, 470, 100, 490, 240, 530, 420, 552, 300, 566, 100, 540, -10, 520], { fill: '#fbb256' });
  out += firs([455, 452, 36, 470, 456, 30, 490, 464, 36, 506, 470, 24, 380, 436, 30, 400, 440, 26, 100, 470, 42, 130, 478, 36, 165, 482, 46,
    195, 492, 40, 225, 500, 36, 250, 506, 40, 280, 512, 30, 330, 522, 26, 360, 527, 22, 400, 532, 20, 440, 536, 18, 480, 540, 18,
    540, 546, 16, 580, 548, 14]);
  out += firs([300, 420, 26, 318, 424, 22, 345, 470, 26, 425, 500, 24, 455, 508, 22, 490, 516, 26, 520, 522, 20, 556, 530, 22, 600, 538, 18,
    640, 546, 16, 60, 470, 40, 20, 452, 36, 300, 540, 36, 330, 548, 30, 270, 600, 60]);
  out += firs([70, 500, 60, 130, 520, 56, 200, 540, 50, 20, 600, 80]);
  out += firs([40, 524, 128, 12, 470, 80, 95, 578, 104, 155, 588, 92, 240, 612, 98, 196, 562, 44, 2, 560, 70]);
  return out;
}

/** A boulder: a rounded lit top with a mauve shaded flank. */
function boulder(p: number[], shade: number[], w = 2.5, lit = '#e3a476', side = '#9a6f68'): string {
  return poly(p, { fill: lit, ...ink(w) }) + poly(shade, { fill: side });
}

/** Boulders and brush at the foot of the left slope. */
function hillside(): string {
  let out = '';
  out += boulder([-10, 612, -6, 578, 20, 568, 44, 584, 52, 612], [20, 568, 44, 584, 52, 612, 30, 612, 26, 586]);
  out += boulder([40, 636, 50, 596, 88, 572, 150, 566, 196, 590, 210, 636], [150, 566, 196, 590, 210, 636, 160, 636, 150, 598]);
  out += boulder([128, 638, 140, 610, 176, 598, 226, 606, 250, 638], [200, 602, 226, 606, 250, 638, 212, 638]);
  out += path('M64 606L92 584L130 584M150 612L176 604', { fill: 'none', ...ink(1.5) });
  out += boulder([262, 598, 270, 586, 292, 584, 300, 598], [284, 584, 292, 584, 300, 598, 288, 598], 1.5);
  out += shrubs(262, 552, 700, 558, 30, 10, BUSH, BUSH_LIT, 31) + shrubs(330, 612, 430, 616, 8, 14, '#6f6f52', BUSH, 41);
  return out;
}

/** A small stone on the trail with its shadow. */
function pebble(x: number, y: number, w: number): string {
  return poly([x + w * 0.3, y, x + w * 1.6, y - w * 0.04, x + w * 1.5, y + w * 0.12, x + w * 0.2, y + w * 0.1], { fill: '#a8685a', opacity: 0.8 })
    + poly([x, y, x + w * 0.2, y - w * 0.3, x + w * 0.55, y - w * 0.42, x + w * 0.9, y - w * 0.22, x + w, y], { fill: '#f3bd92' })
    + poly([x + w * 0.55, y - w * 0.42, x + w * 0.9, y - w * 0.22, x + w, y, x + w * 0.6, y], { fill: '#c98a72' });
}

/** The churned trail under the herd. */
function trail(): string {
  let out = '';
  out += path(dSmooth([-20, 900, 120, 850, 330, 760, 480, 690, 560, 640, 700, 606, 900, 594, 1260, 602, 1420, 650, 1540, 720, 1580, 820,
    1560, 930, 1500, 980, 1380, 1000, 1200, 1010, 1100, 1040, 1060, 1140, 320, 1140, 200, 1010, -20, 990], true), { fill: TRAIL });
  out += path(dSmooth([520, 720, 700, 640, 1000, 628, 1240, 660, 1420, 760, 1500, 900, 1300, 990, 1100, 1010, 900, 960, 700, 900, 560, 820], true),
    { fill: TRAIL_LIT });
  out += path(dSmooth([330, 940, 520, 860, 640, 800, 700, 820, 560, 900, 420, 980], true), { fill: '#e08f5e', opacity: 0.6 });
  const pebbles = [478, 880, 26, 520, 862, 20, 500, 930, 22, 556, 898, 24, 640, 1030, 30, 610, 1052, 18, 520, 1090, 34, 570, 1100, 30,
    646, 1090, 22, 540, 1118, 28, 1050, 1000, 36, 1100, 1006, 22, 1010, 1070, 30, 960, 1082, 30, 1040, 1056, 20, 1078, 1088, 22,
    470, 962, 16, 430, 930, 18, 596, 990, 22, 500, 1000, 14];
  for (let i = 0; i < pebbles.length; i += 3) out += pebble(pebbles[i]!, pebbles[i + 1]!, pebbles[i + 2]!);
  out += path('M700 1046l10 -3M730 1040l8 -2M1120 1016l12 -2M1180 1030l10 -2M1230 1070l12 -3M1010 1094l8 -2M440 890l10 -3M560 930l10 -3M600 950l8 -2',
    { fill: 'none', stroke: '#a8685a', 'stroke-width': 3, 'stroke-linecap': 'round' });
  return out;
}

type Coat = [lit: string, mid: string, shade: string];
const RED: Coat = ['#df6e3a', '#b65a36', '#8f4d38'];
const ORANGE: Coat = ['#e8813f', '#c46a3a', '#96503a'];
const CREAM: Coat = ['#f8d3a4', '#dba77a', '#ad7c5c'];
const WHITE: Coat = ['#fce6c6', '#e2bd94', '#b98f70'];
const BROWN: Coat = ['#b9643f', '#93543d', '#6f463a'];
const DARK: Coat = ['#9a5238', '#7a4534', '#573530'];
const TAN: Coat = ['#eeb680', '#c98e62', '#96644a'];
const COATS: Coat[] = [RED, CREAM, BROWN, DARK, TAN, RED, WHITE, DARK, ORANGE, CREAM, BROWN, TAN];
const HORN = '#fbe3bb';

/**
 * A longhorn walking away from the camera: a broad rump on short legs, the head and its wide horns
 * carried to one side. `x,y` is the ground between its hind feet, `h` its height in pixels and
 * `turn` (-1..1) how far the head is carried to one side.
 */
function cowBack(x: number, y: number, h: number, coat: Coat, seed: number, turn?: number): string {
  const r = rng(seed * 811 + 5);
  const s = h / 100;
  const [lit, mid, shade] = coat;
  const lean = turn ?? (r() < 0.6 ? 0.2 + r() * 0.8 : -(0.2 + r() * 0.8));
  const side = lean < 0 ? -1 : 1;
  const k = Math.abs(lean);
  const droop = r() * 10;
  const step = (r() - 0.5) * 8;
  const hx = 10 + 30 * k, hy = -97 - r() * 6;
  const tf = `translate(${n(x)} ${n(y)}) scale(${(side * s * 0.9).toFixed(3)} ${s.toFixed(3)})`;
  const body = [-47, -42, -52, -64, -45, -87, -24, -98, 6, -100, 32, -95, 47, -80, 52, -60, 47, -42, 26, -33, 0, -37, -26, -33];
  const horn = (d: number, len: number) => `M${n(hx + 7 * d)} ${n(hy - 6)}Q${n(hx + len * 0.66 * d)} ${n(hy - 4 + droop * 0.3)} ${n(hx + len * d)} ${n(hy - 20 + droop)}`
    + `Q${n(hx + len * 0.72 * d)} ${n(hy + 6 + droop * 0.4)} ${n(hx + 7 * d)} ${n(hy + 3)}Z`;
  if (h < 46) {
    // far off: a back, a shaded flank, a pair of horns
    const o = rect(-40, -42, 20, 42, { fill: mid }) + rect(22, -42, 20, 42, { fill: shade })
      + path(dSmooth(body, true), { fill: lit, stroke: mid, 'stroke-width': 3 })
      + poly([20, -94, 47, -80, 52, -60, 47, -42, 26, -34, 30, -62], { fill: mid })
      + ellipse(hx, hy, 12, 11, { fill: mid })
      + path(`M${n(hx - 38)} ${n(hy - 12)}Q${n(hx - 26)} ${n(hy + 2)} ${n(hx)} ${n(hy - 2)}Q${n(hx + 26)} ${n(hy + 2)} ${n(hx + 38)} ${n(hy - 12)}`, { fill: 'none', stroke: h < 24 ? '#e2a77a' : '#efc898', 'stroke-width': 4, 'stroke-linecap': 'round' });
    return g({ transform: tf }, o);
  }
  const sw = Math.min(3.4, 1 + h / 70) / s;
  const ol = ink(sw);
  let o = '';
  // forelegs beyond, then the hind pair with their hocks
  o += poly([-12, -40, 0, -40, -2, -22, -1, -6 - step, -10, -6 - step, -11, -22], { fill: shade, ...ol })
    + poly([6, -40, 18, -40, 16, -22, 17, -7 + step, 8, -7 + step, 7, -22], { fill: shade, ...ol });
  o += poly([-47, -50, -22, -42, -25, -26, -22, -18, -24, -3 - step, -36, -3 - step, -37, -18, -42, -28], { fill: lit, ...ol })
    + poly([22, -42, 47, -50, 42, -28, 38, -18, 39, -2 + step, 27, -2 + step, 25, -18, 26, -26], { fill: mid, ...ol });
  o += poly([-37, -8 - step, -23, -8 - step, -23, -1 - step, -37, -1 - step], { fill: INK })
    + poly([26, -7 + step, 40, -7 + step, 40, step, 26, step], { fill: INK });
  // rump
  o += path(dSmooth(body, true), { fill: lit, ...ol });
  o += path(dSmooth([22, -95, 46, -80, 51, -60, 46, -43, 27, -35, 30, -58, 26, -78], true), { fill: mid });
  o += poly([-26, -34, -12, -54, -2, -38], { fill: mid }) + poly([0, -38, 13, -56, 26, -34], { fill: shade });
  // tail
  o += path('M-2 -97C-7 -80 -3 -64 -6 -48', { fill: 'none', stroke: INK, 'stroke-width': sw * 0.8 + 1, 'stroke-linecap': 'round' })
    + path(dSmooth([-9, -50, -3, -50, -2, -36, -7, -27, -11, -38], true), { fill: shade, ...ol });
  // withers, head and horns
  o += path(dSmooth([hx - 20, hy + 6, hx - 10, hy - 8, hx + 12, hy - 8, hx + 22, hy + 8, hx, hy + 14], true), { fill: mid, ...ol });
  o += path(horn(1, 50) + horn(-1, 46), { fill: HORN, ...ol });
  o += path(`M${n(hx + 22)} ${n(hy + 2)}Q${n(hx + 36)} ${n(hy + 2)} ${n(hx + 46)} ${n(hy - 11 + droop)}`, { fill: 'none', stroke: '#d9b48a', 'stroke-width': 2.2 });
  o += poly([hx - 9, hy - 2, hx - 21, hy + 5, hx - 9, hy + 8], { fill: shade, ...ol }) + poly([hx + 9, hy - 2, hx + 21, hy + 5, hx + 9, hy + 8], { fill: shade, ...ol });
  o += ellipse(hx, hy + 2, 10, 10, { fill: r() < 0.3 ? HORN : mid, ...ol });
  return g({ transform: tf }, o);
}

interface HorseColors { base: string; lit: string; shade: string; mane: string; sock?: string }
interface HandColors {
  horse: HorseColors; vest: string; vestShade: string; sleeve: string; hat: string; hatShade: string; chaps: string; boot: string;
  roll?: string; blanket: string;
}

/**
 * A saddle horse seen from behind and a little to its off side, its head carried to the left.
 * The origin is the ground under its hind feet; at scale 1 it stands about 180 pixels to the ears.
 */
function horseRear(c: HorseColors, sw: number, tack: boolean): string {
  const ol = ink(sw);
  let o = '';
  // far foreleg and near foreleg
  o += path(dSmooth([-60, -94, -44, -94, -46, -60, -52, -42, -60, -30, -66, -22, -72, -28, -62, -44, -58, -60], true), { fill: c.shade, ...ol });
  o += poly([-74, -30, -64, -20, -70, -14, -79, -23], { fill: INK });
  o += path(dSmooth([-36, -82, -24, -82, -25, -54, -28, -34, -26, -6, -28, -1, -37, -1, -38, -32, -38, -56], true), { fill: c.shade, ...ol });
  o += poly([-38, -6, -26, -6, -26, 0, -38, 0], { fill: INK });
  // head and neck
  o += path(dSmooth([-52, -166, -34, -152, -22, -128, -44, -108, -60, -128], true), { fill: c.shade, ...ol });
  o += poly([-58, -160, -55, -180, -47, -162], { fill: c.shade, ...ol }) + poly([-76, -158, -76, -179, -65, -163], { fill: c.base, ...ol });
  o += path(dSmooth([-50, -162, -62, -168, -76, -160, -86, -140, -92, -116, -90, -102, -80, -98, -72, -106, -66, -124, -52, -134, -46, -148], true),
    { fill: c.base, ...ol });
  o += path(dSmooth([-52, -160, -44, -150, -40, -130, -48, -124, -52, -140], true), { fill: c.mane });
  if (tack) o += path('M-90 -118L-70 -116M-70 -116L-52 -134M-70 -116L-38 -138', { fill: 'none', stroke: INK, 'stroke-width': sw * 0.8 });
  // hind legs
  // the near hind leg lifted in stride, hock bent and hoof turned up; the off hind planted
  o += path(dSmooth([-46, -80, -18, -78, -20, -54, -24, -40, -14, -26, -10, -14, -20, -10, -30, -22, -40, -38, -44, -56], true), { fill: c.base, ...ol });
  o += poly([-22, -16, -9, -15, -8, -7, -21, -8], { fill: INK });
  o += path(dSmooth([18, -78, 50, -84, 47, -56, 41, -40, 40, -24, 43, -4, 40, 2, 30, 2, 29, -22, 26, -44, 22, -60], true), { fill: c.shade, ...ol });
  o += poly([29, -6, 44, -6, 45, 2, 29, 2], { fill: INK });
  if (c.sock) o += poly([-28, -24, -12, -24, -10, -16, -22, -14], { fill: c.sock }) + poly([29, -20, 42, -20, 44, -6, 29, -6], { fill: c.sock });
  // tail, blown to the right
  o += path(dSmooth([34, -116, 52, -104, 70, -78, 92, -46, 104, -22, 84, -34, 78, -14, 62, -42, 52, -30, 44, -66, 36, -92], true), { fill: c.mane, ...ol });
  // hindquarters
  o += path(dSmooth([-50, -120, -32, -133, 0, -135, 34, -125, 56, -102, 62, -72, 52, -58, 22, -64, 0, -58, -22, -64, -46, -70, -54, -95], true), { fill: c.base, ...ol });
  o += path(dSmooth([-34, -128, 0, -131, 24, -122, 6, -110, -30, -110], true), { fill: c.lit });
  o += path(dSmooth([30, -122, 54, -101, 60, -73, 51, -60, 30, -66, 38, -90], true), { fill: c.shade });
  o += poly([0, -92, 12, -70, 0, -60, -12, -70], { fill: c.shade });
  return o;
}

/** A cowhand in the saddle, in the same view as `horseRear`. */
function handRider(c: HandColors, sw: number): string {
  const ol = ink(sw);
  let o = '';
  // saddle blanket and skirt
  o += poly([-46, -134, -20, -138, -18, -94, -42, -86], { fill: c.blanket, ...ol });
  o += path('M-40 -96C-44 -70 -40 -50 -34 -36', { fill: 'none', stroke: '#e8c48a', 'stroke-width': sw * 1.4, 'stroke-linecap': 'round' });
  // leg and boot
  o += path(dSmooth([-40, -152, -16, -154, -20, -122, -38, -88, -56, -70, -64, -82, -52, -102, -46, -126], true), { fill: c.chaps, ...ol });
  o += poly([-68, -84, -50, -66, -52, -55, -76, -60, -78, -72], { fill: c.boot, ...ol });
  // bedroll behind the cantle
  if (c.roll) {
    o += rect(-22, -144, 62, 19, { fill: c.roll, rx: 9, ...ol }) + circle(-17, -134.5, 9.5, { fill: c.roll, ...ol })
      + circle(-17, -134.5, 4, { fill: 'none', stroke: '#b9925e', 'stroke-width': sw * 0.7 });
  } else {
    o += path(dSmooth([-26, -140, 0, -146, 26, -140, 30, -128, 0, -124, -28, -128], true), { fill: c.blanket, ...ol });
  }
  // sleeves
  o += path(dSmooth([-30, -192, -42, -176, -54, -152, -44, -144, -34, -160, -26, -176], true), { fill: c.sleeve, ...ol });
  o += path(dSmooth([16, -194, 28, -176, 30, -154, 20, -150, 14, -170], true), { fill: c.sleeve, ...ol });
  o += circle(-52, -147, 5, { fill: '#c98a62', ...ol });
  // vest
  o += path(dSmooth([-32, -190, -8, -200, 18, -196, 25, -172, 23, -150, -30, -150, -35, -168], true), { fill: c.vest, ...ol });
  o += path(dSmooth([6, -197, 18, -195, 24, -172, 22, -152, 10, -152, 12, -176], true), { fill: c.vestShade });
  o += poly([-30, -154, 23, -154, 23, -145, -30, -145], { fill: c.boot, ...ol });
  // head and hat
  o += poly([-16, -214, 4, -214, 6, -198, -14, -198], { fill: '#3a2a26', ...ol });
  o += ellipse(-4, -213, 25, 7, { fill: c.hatShade, ...ol });
  o += path(dSmooth([-17, -215, -16, -229, -9, -237, 3, -237, 9, -228, 8, -215], false) + 'Z', { fill: c.hat, ...ol });
  o += poly([-17, -219, 8, -219, 8, -215, -17, -215], { fill: c.hatShade });
  return o;
}

const HORSE_DARK: HorseColors = { base: '#6b4d44', lit: '#80605a', shade: '#4a332b', mane: '#4a332b' };
const HORSE_BAY: HorseColors = { base: '#c88352', lit: '#d99862', shade: '#9a5f40', mane: '#7a4a38' };
const HORSE_DUN: HorseColors = { base: '#bd7648', lit: '#cc8a58', shade: '#8a5a42', mane: '#5a3a34' };
const HORSE_BLACK: HorseColors = { base: '#5c4038', lit: '#b38242', shade: '#463028', mane: '#4a342e' };
const HORSE_TEAM: HorseColors = { base: '#ca6237', lit: '#df7c44', shade: '#96462e', mane: '#6a2c20', sock: '#f3dcc0' };

const HAND_GREY: HandColors = {
  horse: HORSE_DARK, vest: '#777086', vestShade: '#5c566c', sleeve: '#eadcc6', hat: '#e9a862', hatShade: '#c98646', chaps: '#a0583a', boot: '#7a4028',
  roll: '#ecd3a8', blanket: '#8a4f38',
};
const HAND_TAN: HandColors = {
  horse: HORSE_BLACK, vest: '#c9965c', vestShade: '#a67848', sleeve: '#c9965c', hat: '#6b4a3a', hatShade: '#503630', chaps: '#b98a52', boot: '#6a3c28',
  blanket: '#e0c08a',
};
const HAND_NEAR: HandColors = {
  horse: HORSE_DUN, vest: '#b0946a', vestShade: '#8e7652', sleeve: '#f1e2c8', hat: '#b98a5a', hatShade: '#94683e', chaps: '#8a6a50', boot: '#5a3a2c',
  blanket: '#7a4a34',
};
const HAND_FAR: HandColors = {
  horse: HORSE_BAY, vest: '#b08a5c', vestShade: '#8e6c46', sleeve: '#b08a5c', hat: '#7a5238', hatShade: '#5c3c2c', chaps: '#8a6248', boot: '#5a3a2c',
  blanket: '#e0c08a',
};

/** A mounted cowhand. `x,y` is the ground under the horse's hind feet; `flip` turns the horse's head to the right. */
function hand(x: number, y: number, s: number, c: HandColors, flip = false): string {
  const sw = Math.min(3.6, Math.max(1, 3.6 * s)) / s;
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${((flip ? -1 : 1) * s).toFixed(3)} ${s.toFixed(3)})` }, horseRear(c.horse, sw, true) + handRider(c, sw));
}

/** A spoked wagon wheel seen at an angle. */
function wheel(cx: number, cy: number, rx: number, ry: number): string {
  let spokes = '';
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7 + 0.2;
    spokes += `M${n(cx)} ${n(cy)}L${n(cx + Math.cos(a) * rx * 0.88)} ${n(cy + Math.sin(a) * ry * 0.88)}`;
  }
  const t = ry * 0.2;
  return ellipse(cx, cy, rx, ry, { fill: 'none', stroke: INK, 'stroke-width': t + 4 })
    + ellipse(cx, cy, rx, ry, { fill: 'none', stroke: '#c9804c', 'stroke-width': t })
    + ellipse(cx - rx * 0.06, cy, rx * 0.9, ry * 0.93, { fill: 'none', stroke: '#8a4f38', 'stroke-width': t * 0.3 })
    + path(spokes, { fill: 'none', stroke: INK, 'stroke-width': ry * 0.11 }) + path(spokes, { fill: 'none', stroke: '#d9924f', 'stroke-width': ry * 0.055 })
    + ellipse(cx, cy, rx * 0.28, ry * 0.2, { fill: '#a8603c', ...ink(2.5) }) + ellipse(cx, cy, rx * 0.12, ry * 0.09, { fill: '#6a3a2a' });
}

/** A barrel standing on end. */
function barrel(x: number, y: number, w: number, h: number, fill: string): string {
  return path(`M${n(x)} ${n(y)}Q${n(x - w * 0.08)} ${n(y + h / 2)} ${n(x)} ${n(y + h)}L${n(x + w)} ${n(y + h)}Q${n(x + w * 1.08)} ${n(y + h / 2)} ${n(x + w)} ${n(y)}Z`, { fill, ...ink(3) })
    + ellipse(x + w / 2, y, w / 2, h * 0.07, { fill: '#f3b06c', ...ink(2.4) })
    + path(`M${n(x - w * 0.03)} ${n(y + h * 0.22)}L${n(x + w * 1.03)} ${n(y + h * 0.22)}M${n(x - w * 0.03)} ${n(y + h * 0.78)}L${n(x + w * 1.03)} ${n(y + h * 0.78)}`, { fill: 'none', ...ink(2.2) })
    + path(`M${n(x + w * 0.3)} ${n(y + h * 0.08)}L${n(x + w * 0.3)} ${n(y + h)}M${n(x + w * 0.62)} ${n(y + h * 0.08)}L${n(x + w * 0.62)} ${n(y + h)}`, { fill: 'none', stroke: '#8a4f38', 'stroke-width': 1.6 });
}

/** The chuck wagon with its team and driver, on the left of the trail. */
function chuckWagon(): string {
  const ol = ink(3.5);
  const wood = '#b86a40', woodShade = '#8f5236', woodLit = '#dc8c52';
  let out = '';
  // shadow thrown to the right
  out += poly([250, 930, 330, 900, 420, 890, 470, 866, 540, 872, 470, 912, 400, 946, 320, 980, 250, 990], { fill: '#7a5058', opacity: 0.85 });
  // far wheel
  out += wheel(104, 840, 30, 50);
  // team
  out += g({ transform: 'translate(408 858) scale(-0.640 0.800)' }, horseRear(HORSE_TEAM, 3.6, false));
  out += g({ transform: 'translate(450 876) scale(-0.700 0.860)' }, horseRear(HORSE_TEAM, 3.4, false));
  out += path('M380 748L420 756M382 744L462 768', { fill: 'none', stroke: INK, 'stroke-width': 2.4 });
  out += path('M388 770L426 756M430 784L476 768', { fill: 'none', stroke: '#eecf96', 'stroke-width': 4 });
  // bed
  out += poly([240, 798, 384, 774, 386, 842, 244, 868], { fill: wood, ...ol });
  out += poly([240, 798, 384, 774, 384, 786, 240, 811], { fill: woodLit });
  out += path('M241 826L385 800M242 846L386 820M290 791L292 858M338 783L340 850', { fill: 'none', stroke: INK, 'stroke-width': 2, opacity: 0.75 });
  // seat box and driver
  out += poly([328, 738, 366, 736, 368, 776, 328, 782], { fill: '#df9150', ...ol }) + path('M346 737L347 779', { fill: 'none', stroke: INK, 'stroke-width': 2 });
  out += path(dSmooth([340, 744, 372, 742, 384, 752, 382, 776, 350, 778], true), { fill: '#5f5262', ...ol });
  out += path(dSmooth([324, 696, 330, 680, 348, 676, 358, 686, 362, 744, 328, 748], true), { fill: '#6f6a7c', ...ol });
  out += path(dSmooth([350, 684, 362, 694, 378, 724, 384, 744, 372, 750, 362, 730, 350, 706], true), { fill: '#eadcc6', ...ol });
  out += circle(379, 748, 5, { fill: '#c98a62', ...ink(2) });
  out += ellipse(345, 670, 11, 10, { fill: '#3a2a26', ...ink(2.5) });
  out += ellipse(344, 663, 23, 6, { fill: '#5c4040', ...ink(2.8) }) + path(dSmooth([332, 663, 333, 651, 342, 647, 353, 650, 356, 663], false) + 'Z', { fill: '#6a4d4a', ...ink(2.8) });
  // cover
  const hoop = dSmooth([121, 792, 120, 722, 128, 686, 145, 665, 175, 652, 230, 648, 275, 646, 300, 655, 318, 672, 327, 700, 329, 762], false);
  out += path(hoop + 'L240 800Z', { fill: '#fad5a5', ...ol });
  out += path(dSmooth([240, 800, 238, 730, 232, 692, 216, 666, 178, 652, 146, 664, 128, 686, 120, 722, 121, 792], false) + 'Z', { fill: '#dca176' });
  out += poly([238, 706, 328, 694, 329, 762, 240, 800], { fill: '#e2b488' });
  out += path('M240 800C240 730 234 690 214 664M276 790C276 724 270 688 250 652M306 774C306 720 300 684 280 648', { fill: 'none', stroke: INK, 'stroke-width': 2 });
  out += path('M176 652L176 742', { fill: 'none', stroke: INK, 'stroke-width': 1.6, opacity: 0.7 });
  out += path(hoop, { fill: 'none', ...ol });
  // rear axle and tail board
  out += poly([110, 838, 246, 840, 246, 854, 110, 852], { fill: woodShade, ...ol }) + poly([112, 852, 132, 852, 130, 874, 116, 874], { fill: woodShade, ...ink(3) });
  // load in the open back
  out += poly([124, 770, 192, 768, 192, 800, 124, 802], { fill: wood, ...ol }) + path('M124 786L192 784', { fill: 'none', ...ink(2) });
  out += barrel(126, 796, 70, 44, wood);
  out += poly([140, 742, 212, 738, 212, 774, 142, 776], { fill: '#c97c46', ...ol }) + poly([140, 742, 150, 734, 210, 732, 212, 738], { fill: woodLit, ...ol })
    + path('M142 754L212 750M142 766L212 762', { fill: 'none', ...ink(1.8) });
  out += barrel(192, 766, 42, 72, woodLit);
  // near wheels
  out += wheel(385, 862, 22, 50) + wheel(287, 862, 35, 63);
  return out;
}

/** The turquoise mark over a cowhand. */
function chevron(x: number, y: number, s = 1): string {
  const d = `M${n(x - 11 * s)} ${n(y - 6 * s)}L${n(x)} ${n(y + 6 * s)}L${n(x + 11 * s)} ${n(y - 6 * s)}`;
  return path(d, { fill: 'none', stroke: INK, 'stroke-width': 9.5 * s, 'stroke-linejoin': 'miter', 'stroke-linecap': 'square' })
    + path(d, { fill: 'none', stroke: TURQUOISE, 'stroke-width': 6 * s, 'stroke-linejoin': 'miter', 'stroke-linecap': 'square' })
    + path(d, { fill: 'none', stroke: TURQUOISE_LIGHT, 'stroke-width': 3.4 * s, 'stroke-linejoin': 'miter', 'stroke-linecap': 'square' });
}

interface Sprite { y: number; svg: string }

/** Edge of the herd at a given depth, read off the design. */
function span(y: number, pts: number[]): number {
  for (let i = 0; i < pts.length - 2; i += 2) {
    if (y <= pts[i + 2]!) {
      const t = Math.max(0, (y - pts[i]!) / (pts[i + 2]! - pts[i]!));
      return pts[i + 1]! + (pts[i + 3]! - pts[i + 1]!) * t;
    }
  }
  return pts[pts.length - 1]!;
}

/** The herd, the hands riding with it and their dust, sorted far to near. */
function drive(): string {
  const sprites: Sprite[] = [];
  const r = rng(2970300);
  const height = (y: number) => Math.max(10, 0.42 * (y - 590));
  const left = [608, 1010, 620, 930, 632, 860, 648, 800, 668, 770, 700, 770, 730, 820, 760, 880, 800, 960];
  const right = [608, 1250, 620, 1290, 632, 1320, 648, 1360, 668, 1400, 700, 1460, 730, 1480, 760, 1480, 800, 1440];
  let k = 0;
  for (let y = 610; y < 764;) {
    const h = height(y);
    const x0 = span(y, left), x1 = span(y, right);
    const stepX = h * 1.02;
    for (let x = x0 + r() * stepX * 0.6; x <= x1; x += stepX * (0.85 + r() * 0.5)) {
      const yy = y + (r() - 0.5) * h * 0.2;
      sprites.push({ y: yy, svg: cowBack(x, yy, height(yy) * (0.92 + r() * 0.18), COATS[Math.floor(r() * COATS.length)]!, ++k) });
    }
    y += Math.max(6, h * 0.46);
  }
  // the animals nearest the camera, placed as in the design
  const near: [number, number, number, Coat, number][] = [
    [640, 742, 68, RED, 0.3], [690, 768, 86, WHITE, -0.5], [738, 778, 74, CREAM, 0.4], [918, 790, 84, RED, 0.3], [1030, 792, 84, ORANGE, -0.3],
    [1102, 800, 82, CREAM, 0.3], [1207, 772, 72, WHITE, 0.5], [1157, 812, 90, BROWN, -0.2], [1400, 790, 80, RED, -0.4], [1305, 826, 100, BROWN, 0.2],
    [975, 820, 100, RED, 0.2], [1486, 816, 98, BROWN, -0.7], [1224, 852, 120, CREAM, -0.4], [1086, 884, 126, ORANGE, -0.45],
    [1381, 884, 124, ORANGE, 0.6], [1291, 938, 134, RED, 0.7],
  ];
  for (const [x, y, h, coat, turn] of near) sprites.push({ y, svg: cowBack(x, y, h, coat, ++k, turn) });
  // dust rolling off both flanks and out from under the drag
  const puffs = [
    540, 668, 200, 44, 1, 480, 740, 200, 60, 2, 540, 812, 300, 70, 3, 600, 900, 260, 90, 4,
    1470, 800, 130, 50, 6, 1480, 900, 170, 90, 7, 880, 930, 260, 90, 8, 1150, 925, 130, 50, 9, 1000, 1000, 460, 120, 10, 1330, 985, 230, 80, 11,
  ];
  for (let i = 0; i < puffs.length; i += 5) {
    sprites.push({ y: puffs[i + 1]! + 1, svg: dust(puffs[i]!, puffs[i + 1]!, puffs[i + 2]!, puffs[i + 3]!, puffs[i + 4]!) });
  }
  // the hands on the far side and the left flank
  sprites.push({ y: 606, svg: hand(1076, 607, 0.2, HAND_FAR, true) + chevron(1073, 548) });
  sprites.push({ y: 606.5, svg: dust(1030, 612, 80, 16, 51) });
  sprites.push({ y: 643, svg: hand(630, 643, 0.27, HAND_FAR, true) + chevron(628, 566) });
  sprites.push({ y: 644, svg: dust(560, 650, 110, 24, 52) });
  sprites.push({ y: 763, svg: hand(536, 764, 0.5, HAND_FAR, true) + chevron(524, 608) });
  sprites.push({ y: 764, svg: dust(450, 774, 170, 44, 53) });
  sprites.sort((a, b) => a.y - b.y);
  return sprites.map((s) => s.svg).join('');
}

/** A sprig of sage: a small fan of pointed leaves. */
function sprig(cx: number, cy: number, sz: number, fill: string, a: Record<string, string | number>, tilt: number): string {
  const p: number[] = [cx - sz * 0.42, cy];
  const len = [0.6, 0.84, 1, 0.84, 0.6];
  for (let i = 0; i < 5; i++) {
    const ang = (i - 2) * 0.46 + tilt;
    p.push(cx + Math.sin(ang - 0.12) * sz * len[i]! * 0.82, cy - Math.cos(ang - 0.12) * sz * len[i]! * 0.82);
    p.push(cx + Math.sin(ang) * sz * len[i]!, cy - Math.cos(ang) * sz * len[i]!);
    p.push(cx + Math.sin(ang + 0.12) * sz * len[i]! * 0.82, cy - Math.cos(ang + 0.12) * sz * len[i]! * 0.82);
    if (i < 4) p.push(cx + Math.sin(ang + 0.23) * sz * 0.6, cy - Math.cos(ang + 0.23) * sz * 0.6);
  }
  p.push(cx + sz * 0.42, cy);
  return poly(p, { fill, ...a });
}

/** A sagebrush: a dark heart under rows of grey leafy sprigs. */
function brush(x: number, y: number, w: number, h: number, seed: number): string {
  const r = rng(seed * 53 + 9);
  const cx = x + w / 2;
  const sz = h * 0.44;
  const sw = Math.max(0.8, Math.min(3.2, h / 50));
  const rows = h > 90 ? 5 : h > 44 ? 4 : 3;
  let out = path(`M${n(x + w * 0.04)} ${n(y)}C${n(x + w * 0.08)} ${n(y - h * 0.8)} ${n(x + w * 0.92)} ${n(y - h * 0.8)} ${n(x + w * 0.96)} ${n(y)}Z`, { fill: SAGE_DARK, ...ink(sw) });
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1);
    const half = (w / 2) * (0.62 + 0.38 * t);
    const count = Math.max(2, Math.round((half * 2) / (sz * 0.62)));
    for (let i = 0; i < count; i++) {
      const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const px = cx + u * half * 0.9 + (r() - 0.5) * sz * 0.3;
      const py = y - h * 0.56 * (1 - t) * (1 - u * u * 0.75) - h * 0.02 + (r() - 0.5) * sz * 0.2;
      const fill = (i + j) % 3 === 1 ? SAGE_MID : SAGE;
      out += sprig(px, py, sz * (0.8 + r() * 0.4), fill, j === 0 || Math.abs(u) > 0.8 ? ink(sw) : { stroke: SAGE_DARK, 'stroke-width': sw * 0.8, 'stroke-linejoin': 'round' }, u * 0.5 + (r() - 0.5) * 0.3);
    }
  }
  return out;
}

const BLADES = ['#fdd06a', '#d9a040', '#fdc558', '#b8802f', '#fde08a', '#f0b548'];

/** Tall grass, sage, boulders and the hands on the near side of the herd. */
function foreground(): string {
  let out = '';
  // far right: the hand on the dark horse
  out += grass([1560, 742, 2010, 760, 2010, 860, 1640, 850], 60, 34, BLADES, 3, 14);
  out += brush(1548, 730, 60, 34, 5) + brush(1690, 770, 110, 56, 4) + brush(1936, 776, 62, 34, 6);
  out += dust(1740, 782, 190, 44, 32) + hand(1852, 772, 0.54, HAND_TAN) + chevron(1830, 628, 1.1);
  out += poly([1880, 668, 1960, 660, 2010, 662, 2010, 676, 1940, 682, 1870, 684], { fill: '#c98466', opacity: 0.7 });
  out += grass([1700, 850, 2010, 830, 2010, 960, 1740, 960], 60, 54, BLADES, 9, 32);
  // the hand in the grey vest
  out += poly([1540, 944, 1600, 938, 1650, 950, 1700, 990, 1640, 990, 1580, 968], { fill: SHADOW, opacity: 0.85 });
  out += dust(1660, 984, 170, 44, 33) + hand(1650, 962, 1, HAND_GREY) + chevron(1637, 712, 1.3);
  // wagon dust and the sage beside it
  out += dust(-40, 975, 380, 130, 41) + dust(130, 990, 230, 70, 42);
  out += brush(-40, 800, 150, 160, 1);
  out += grass([-20, 800, 100, 810, 80, 900, -20, 900], 16, 50, BLADES, 2, 36);
  
  out += grass([470, 950, 680, 920, 670, 1010, 470, 1040], 60, 50, BLADES, 8, 36);
  out += grass([1740, 930, 2010, 900, 2010, 1010, 1700, 1010], 50, 64, BLADES, 4, 44);
  // the nearest hand, riding through the grass
  out += grass([1080, 1010, 1560, 1020, 1560, 1100, 1060, 1100], 70, 70, BLADES, 5, 50);
  out += hand(1467, 1092, 0.95, HAND_NEAR) + chevron(1465, 878, 1.25);
  out += grass([1060, 1090, 1560, 1090, 1560, 1150, 1040, 1150], 60, 80, BLADES, 15, 64);
  out += grass([1560, 1000, 2010, 980, 2010, 1140, 1560, 1140], 80, 84, BLADES, 7, 60);
  out += brush(1716, 1104, 290, 196, 3);
  out += poly([1540, 1140, 1580, 1050, 1630, 1016, 1700, 998, 1736, 1000, 1794, 1036, 1826, 1140], { fill: '#efad79', ...ink(4) });
  out += poly([1730, 1004, 1790, 1040, 1820, 1140, 1740, 1140, 1760, 1070], { fill: '#b9806a' });
  out += path('M1640 1060L1690 1056L1700 1140M1690 1056L1740 1040', { fill: 'none', ...ink(2.4) });
  out += grass([1800, 1110, 2010, 1100, 2010, 1150, 1800, 1150], 20, 80, BLADES, 6, 70) + grass([1440, 1120, 1600, 1120, 1600, 1150, 1440, 1150], 14, 70, BLADES, 16, 60);
  return out;
}

/** The player's shadow, thrown to the right across the trail. */
function playerShadow(): string {
  return poly([836, 1120, 880, 1086, 940, 1050, 1000, 1028, 1060, 1000, 1092, 984, 1100, 966, 1040, 974, 1010, 962, 960, 984, 900, 1010,
    860, 1060, 810, 1100], { fill: SHADOW, opacity: 0.9 });
}

/** The drive's tally in the top-right corner. */
function tally(): string {
  const x = 1441, y = 22, w = 537, h = 52, size = 20;
  const o = { face: 'italicBold', weight: 16 } as const;
  const runs = ['Head: 297 / 300', 'Strays 2', 'Mood: Uneasy'];
  const widths = runs.map((s) => textWidth(s, size, o));
  const gap = (w - 44 - widths.reduce((a, b) => a + b, 0)) / 2;
  let out = paper(x, y, w, h, { seed: 7, inner: 4 });
  let cx = x + 22;
  runs.forEach((s, i) => {
    out += text(s, cx, y + h / 2 + size / 2, size, o);
    cx += widths[i]!;
    if (i < 2) out += circle(cx + gap / 2, y + h / 2 + 1, 2.6, { fill: INK });
    cx += gap;
  });
  return out;
}

/** The name plate of the drive in the top-left corner. */
function title(): string {
  return paper(20, 22, 438, 58, { seed: 3, inner: 4 }) + text('THE CATTLE DRIVE', 239, 68, 34, { anchor: 'middle', maxWidth: 344 })
    + star(46, 51, 10) + star(432, 51, 10);
}

export function render(): string {
  return svgDoc([
    sky(), farLand(), plain(), mesa(), hillside(), trail(), chuckWagon(), drive(), playerShadow(),
    riderBack(800, 1114, 0.67) + chevron(809, 659, 1.25),
    foreground(),
    title(),
    compass(),
    tally(),
    horsePanel({ stamina: 0.86, gait: 'Canter' }),
  ]);
}
