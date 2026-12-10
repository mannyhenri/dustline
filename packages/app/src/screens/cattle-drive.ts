// The cattle drive: the herd strung out toward the river crossing, the chuck wagon, and the hands
// marked for the player. Design: Same-art-direction-as-the-reference-exac9.png
import {
  EVENING, INK, RIDER_EVENING, TURQUOISE, TURQUOISE_LIGHT, circle, compass, distantTrain, dSmooth, ellipse, g, grass,
  hills, horsePanel, n, paper, path, patch, pines, poly, rect, ridge, riderBack, rng, rock, sage, shrubs,
  skyBands, star, svgDoc, text, textWidth, trestle,
} from '@dustline/render';
import type { RiderColors, SkyPalette } from '@dustline/render';
import { bigMesa } from './vista.ts';

const P: SkyPalette = EVENING;
const DUST = '#f6ddb2';
const DUST_LIT = '#fbebcb';
const DUST_SHADE = '#eabf8e';

/** Path data for a full circle. */
function dCircle(cx: number, cy: number, r: number): string {
  return `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
}

/** Scalloped heaps along a flat base: the lit part of a cloud or a roll of dust. */
function heaps(x: number, y: number, w: number, h: number, seed: number, fill: string, flat = true): string {
  const r = rng(seed * 577 + 19);
  const count = Math.max(3, Math.round(w / (h * 0.62)));
  let d = '';
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const env = 0.35 + 0.65 * Math.sin(Math.PI * t);
    const rad = h * (0.36 + r() * 0.2) * env;
    const cx = x + w * t + (r() - 0.5) * w * 0.04;
    d += dCircle(cx, y - rad * (flat ? 0.78 : 0.3), rad);
  }
  if (flat) d += `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w * 0.9)} ${n(y - h * 0.25)}L${n(x + w * 0.1)} ${n(y - h * 0.25)}Z`;
  const body = path(d, { fill });
  if (!flat) return body;
  const c = `cd-h${seed}`;
  return `<clipPath id="${c}"><rect x="${n(x - h)}" y="${n(y - h * 2)}" width="${n(w + 2 * h)}" height="${n(h * 2)}"/></clipPath>`
    + g({ 'clip-path': `url(#${c})` }, body);
}

/** A cumulus cloud: purple shadow streaks behind and under flat-bottomed lit heaps. */
function cumulus(x: number, y: number, w: number, h: number, seed: number): string {
  const shade = [x + w * 0.1, y + h * 0.02, x + w * 0.4, y - h * 0.22, x + w * 0.8, y - h * 0.2, x + w * 1.12, y + h * 0.04,
    x + w * 0.95, y + h * 0.2, x + w * 0.5, y + h * 0.26, x + w * 0.2, y + h * 0.2];
  return path(dSmooth(shade, true), { fill: P.cloudShade }) + heaps(x, y, w, h, seed, P.cloudLit)
    + poly([x - w * 0.06, y - 1, x + w * 1.04, y - 1, x + w * 0.9, y + h * 0.07, x + w * 0.1, y + h * 0.06], { fill: P.cloudLit });
}

function sky(): string {
  let out = skyBands(P);
  // left cloud
  out += path(dSmooth([470, 196, 560, 178, 700, 176, 850, 184, 880, 192, 760, 204, 600, 210, 500, 206], true), { fill: P.cloudShade });
  out += heaps(540, 186, 190, 86, 1, P.cloudLit) + heaps(430, 198, 150, 40, 2, P.cloudLit) + heaps(650, 190, 180, 52, 3, P.cloudLit);
  out += poly([386, 204, 440, 194, 760, 184, 880, 190, 700, 196, 480, 206], { fill: P.cloudLit });
  // the big bank on the right
  out += path(dSmooth([1090, 292, 1200, 266, 1330, 262, 1470, 230, 1560, 200, 1700, 186, 1830, 196, 1880, 232, 1958, 248,
    1840, 262, 1700, 268, 1570, 276, 1540, 294, 1380, 300, 1180, 312, 1110, 304], true), { fill: P.cloudShade });
  out += heaps(1380, 232, 250, 190, 4, P.cloudLit) + heaps(1250, 262, 180, 110, 5, P.cloudLit) + heaps(1590, 212, 180, 96, 6, P.cloudLit)
    + heaps(1730, 222, 170, 62, 7, P.cloudLit) + heaps(1040, 296, 230, 100, 8, P.cloudLit) + heaps(940, 306, 150, 34, 9, P.cloudLit);
  out += poly([930, 308, 1000, 296, 1280, 290, 1100, 306], { fill: P.cloudLit });
  out += path(dSmooth([1566, 170, 1574, 128, 1594, 104, 1618, 118, 1632, 150, 1604, 176, 1580, 180], true), { fill: P.cloudShade });
  out += path(dSmooth([1210, 270, 1300, 258, 1420, 262, 1340, 280, 1240, 284], true), { fill: P.cloudShade });
  // wisps low in the sky
  out += cumulus(1230, 344, 200, 16, 11) + cumulus(1570, 368, 110, 22, 12) + cumulus(1830, 364, 120, 22, 13);
  return out;
}

/** Far ranges, mid mesas and the butte, as on the riding screen but without the town. */
function farLand(): string {
  const [d0, d1, d2, d3] = P.distant as [string, string, string, string];
  const X = 2010;
  let out = '';
  out += ridge([470, 380, 520, 350, 548, 360, 580, 356, 640, 374, 690, 360, 740, 351, 780, 362, 860, 386, 960, 394, 1100, 388,
    1250, 400, 1400, 394, 1550, 404, 1700, 398, 1900, 394, X, 396], 580, d0);
  out += poly([500, 362, 520, 350, 548, 360, 580, 356, 600, 364, 566, 364, 540, 370, 522, 362, 510, 370], { fill: P.cloudLit })
    + poly([660, 368, 690, 360, 740, 351, 780, 362, 812, 372, 770, 368, 744, 362, 722, 372, 700, 364], { fill: P.cloudLit });
  out += hills(470, X, 424, 9, 580, d1, 4, 90);
  out += ridge([470, 440, 640, 446, 900, 474, 1090, 500, 1300, 500, 1480, 480, 1700, 466, X, 446], 580, d2);
  const mesa = (x0: number, x1: number, top: number, base: number) =>
    poly([x0 - 26, base, x0, top + 4, x0 + 30, top, x1 - 20, top, x1, top + 6, x1 + 34, base], { fill: P.rockLit })
    + poly([x0 - 10, top + (base - top) * 0.38, x1 + 14, top + (base - top) * 0.38, x1 + 20, top + (base - top) * 0.52, x0 - 16, top + (base - top) * 0.52], { fill: P.rockStripe })
    + poly([x0 - 26, base, x0 - 14, top + (base - top) * 0.62, x1 + 22, top + (base - top) * 0.62, x1 + 34, base], { fill: P.rockSide })
    + poly([x1 - 60, top, x1 - 20, top, x1, top + 6, x1 + 34, base, x1 - 30, base], { fill: P.rockShadow, opacity: 0.45 });
  out += mesa(676, 922, 421, 472) + mesa(1214, 1416, 458, 492);
  out += ridge([560, 468, 760, 476, 1000, 496, 1120, 510, 560, 520], 530, d3) + ridge([1330, 512, 1500, 498, 1700, 492, X, 480], 530, d3, { opacity: 0.8 });
  // the butte on the right
  out += poly([1470, 508, 1600, 482, 1660, 468, 1688, 450, 1692, 382, 1706, 356, 1732, 352, 1760, 362, 1768, 396, 1778, 384, 1792, 390, 1796, 380, 1822, 382, 1830, 432, 1850, 462, 1900, 474, X, 500, X, 530, 1470, 530], { fill: P.rockLit });
  out += poly([1740, 354, 1760, 362, 1768, 396, 1778, 384, 1792, 390, 1796, 380, 1822, 382, 1830, 432, 1850, 462, 1760, 462, 1750, 400], { fill: P.rockSide });
  out += poly([1640, 474, 1688, 450, 1850, 462, 1900, 474, 1880, 482, 1660, 482], { fill: P.rockStripe });
  out += poly([1470, 508, 1600, 490, 1900, 490, X, 500, X, 530, 1470, 530], { fill: P.rockSide }) + poly([1588, 470, 1592, 436, 1606, 432, 1612, 470], { fill: P.rockLit });
  out += poly([1500, 516, 1700, 504, 1900, 506, X, 514, X, 532, 1470, 532], { fill: d3, opacity: 0.75 });
  return out;
}

/** The plain, the railhead on the horizon and the river the herd is fording. */
function plain(): string {
  let out = '';
  out += rect(-10, 516, 2020, 30, { fill: '#eaa27c' }) + rect(-10, 532, 2020, 610, { fill: P.ground });
  out += patch([640, 540, 1000, 536, 1500, 540, 2010, 536, 2010, 566, 1600, 560, 1200, 556, 800, 566], P.groundLit);
  // railhead: train, trestle, water tower, stock pens
  const dark = '#4a3440';
  out += rect(690, 525.5, 1010, 1.6, { fill: dark, opacity: 0.7 });
  out += trestle(1178, 1336, 524, 9, dark) + distantTrain(1106, 525, 0.72, { smoke: '#fbf0d8' });
  out += path('M1340 532L1344 512M1362 532L1358 512M1351 532L1351 512M1340 528L1362 516M1362 528L1340 516', { fill: 'none', stroke: dark, 'stroke-width': 1.6 })
    + rect(1339, 497, 24, 16, { fill: '#9a5a44', stroke: dark, 'stroke-width': 1 }) + poly([1336, 497, 1351, 489, 1366, 497], { fill: dark });
  let pens = '';
  for (let x = 1430; x <= 1640; x += 10) pens += `M${x} 524L${x} 538`;
  out += path(pens + 'M1428 527L1642 527M1428 533L1642 533', { fill: 'none', stroke: dark, 'stroke-width': 1.4 });
  out += rect(1530, 518, 30, 20, { fill: '#c98058', stroke: dark, 'stroke-width': 1 }) + poly([1527, 518, 1545, 510, 1563, 518], { fill: dark })
    + rect(1612, 520, 18, 18, { fill: '#c98058', stroke: dark, 'stroke-width': 1 }) + poly([1609, 520, 1621, 513, 1633, 520], { fill: dark });
  out += shrubs(960, 528, 1110, 526, 9, 4, P.treeLit, undefined, 21) + shrubs(1220, 546, 1330, 548, 6, 5, P.treeLit, undefined, 22);
  // river
  out += path(dSmooth([1212, 562, 1300, 566, 1420, 572, 1600, 578, 1800, 590, 1900, 600, 1940, 612, 1900, 630, 1790, 650,
    1620, 668, 1450, 670, 1320, 656, 1268, 636, 1300, 614, 1390, 600, 1380, 588, 1300, 574], true), { fill: '#7f93cf' });
  out += path(dSmooth([1420, 584, 1600, 588, 1780, 600, 1880, 612, 1760, 618, 1600, 606, 1460, 600], true), { fill: '#98a9dc' });
  out += path('M1330 640L1450 652M1380 628L1470 634M1500 660L1640 656M1560 640L1700 632M1640 618L1760 624M1700 606L1850 612M1440 592L1560 596M1320 574L1400 580M1740 648L1800 640',
    { fill: 'none', stroke: P.waterLit, 'stroke-width': 3, 'stroke-linecap': 'round' });
  out += path(dSmooth([1640, 640, 1700, 630, 1790, 634, 1800, 642, 1720, 648, 1660, 648], true), { fill: '#e3a268' })
    + ellipse(1600, 634, 22, 5, { fill: '#e3a268' }) + ellipse(1560, 646, 14, 4, { fill: '#c98a5a' });
  // far bank and its shade
  out += patch([1500, 676, 1700, 664, 1900, 644, 2010, 640, 2010, 690, 1800, 700, 1600, 700], P.groundShade, 0.75);
  out += patch([1300, 690, 1500, 700, 1800, 720, 2010, 716, 2010, 780, 1700, 790, 1400, 750], P.groundLit, 0.7);
  out += shrubs(290, 552, 560, 556, 14, 9, '#6f8a5a', '#8fa56a', 31) + shrubs(700, 566, 850, 570, 7, 8, '#6f8a5a', '#8fa56a', 32)
    + shrubs(858, 592, 930, 590, 4, 10, '#5d7a55', '#8fa56a', 33) + shrubs(1240, 590, 1370, 586, 7, 11, P.tree, '#6f8a5a', 34)
    + shrubs(1500, 566, 2000, 556, 20, 8, '#5d7a55', '#8fa56a', 35) + shrubs(1880, 628, 2010, 606, 6, 14, P.tree, '#6f8a5a', 36)
    + shrubs(1200, 548, 1320, 552, 5, 6, '#6f8a5a', undefined, 37) + shrubs(1540, 716, 1600, 716, 2, 14, '#7d8f78', '#9aab8a', 38)
    + shrubs(1460, 676, 1520, 678, 2, 8, '#7d8f78', '#9aab8a', 39);
  return out;
}

/** The left slope under the mesa with its pines and boulders. */
function hillside(): string {
  let out = '';
  out += path(dSmooth([-20, 420, 120, 470, 300, 520, 480, 540, 700, 548, 800, 560, 620, 640, 300, 700, -20, 760]) + 'Z', { fill: P.ground });
  out += patch([-20, 440, 120, 480, 300, 532, 520, 548, 300, 572, 60, 540, -20, 520], P.groundLit);
  out += patch([180, 560, 420, 574, 640, 580, 520, 610, 300, 620, 200, 600], P.groundShade, 0.45);
  out += pines(0, 470, 250, 590, 10, 92, P, 8) + pines(250, 560, 420, 590, 3, 40, P, 9) + pines(100, 440, 280, 480, 5, 40, P, 10)
    + pines(300, 500, 640, 530, 8, 26, P, 11);
  const lit = '#d79a8a', side = '#9a6a72';
  out += rock(30, 622, 190, 74, P, { lit, side }) + rock(-10, 584, 60, 30, P, { lit, side }) + rock(228, 630, 60, 18, P, { lit, side });
  out += shrubs(300, 612, 440, 616, 5, 14, '#5d7a55', '#8fa56a', 41);
  return out;
}

/** A roll of trail dust: a peach underside with pale heaps on top. */
function dust(x: number, y: number, w: number, h: number, seed: number): string {
  return heaps(x - w * 0.04, y + h * 0.1, w * 1.08, h, seed + 100, DUST_SHADE, false)
    + heaps(x, y, w, h * 0.95, seed, DUST, false) + heaps(x + w * 0.12, y - h * 0.12, w * 0.7, h * 0.6, seed + 50, DUST_LIT, false);
}

/** The churned trail under the herd. */
function trail(): string {
  let out = '';
  out += path(dSmooth([-20, 930, 120, 860, 330, 760, 520, 668, 700, 618, 900, 600, 1260, 604, 1420, 640, 1560, 720, 1600, 820,
    1560, 930, 1440, 1030, 1340, 1140, 440, 1140, 300, 1040, -20, 1000], true), { fill: P.trail });
  out += path(dSmooth([560, 700, 760, 640, 1000, 640, 1200, 700, 1300, 800, 1220, 960, 1100, 1140, 700, 1140, 600, 960, 520, 800], true), { fill: '#eeb880', opacity: 0.8 });
  out += path(dSmooth([330, 940, 520, 860, 640, 800, 700, 820, 560, 900, 420, 980], true), { fill: '#d38a52', opacity: 0.5 });
  const pebbles = [520, 1090, 12, 610, 1040, 9, 500, 890, 10, 560, 1112, 9, 950, 1046, 9, 1160, 1090, 12, 690, 1120, 10, 1010, 1120, 8, 420, 920, 8];
  for (let i = 0; i < pebbles.length; i += 3) out += rock(pebbles[i]!, pebbles[i + 1]!, pebbles[i + 2]! * 2, pebbles[i + 2]! * 0.8, P, { lit: '#d79a8a', side: '#9a6a72' });
  return out;
}

type Coat = [base: string, shade: string, lit: string];
const COATS: Coat[] = [
  ['#b9552f', '#86392a', '#d0703c'], ['#c9683a', '#954430', '#de8448'], ['#a34a2c', '#73302a', '#bd6034'],
  ['#b9552f', '#86392a', '#d0703c'], ['#efdcc0', '#c9a98e', '#fbf0da'], ['#c9683a', '#954430', '#de8448'],
  ['#e3c19a', '#b98f72', '#f3dab8'], ['#8f3f2a', '#632a26', '#a85432'],
];
const HORN = '#f3e3c4';

/**
 * A longhorn walking away from the camera. `x,y` is the ground between its hind feet and `h`
 * the height of its back in pixels.
 */
function cowBack(x: number, y: number, h: number, coat: Coat, seed: number): string {
  const r = rng(seed * 811 + 5);
  const s = h / 100;
  const [base, shade, lit] = coat;
  const sw = (0.8 + 2.4 * Math.min(1, s / 1.4)) / s;
  const ol = { stroke: INK, 'stroke-width': sw, 'stroke-linejoin': 'round' } as const;
  const flip = r() < 0.5 ? -1 : 1;
  const hx = (r() - 0.5) * 26;
  const hy = -104 - r() * 10;
  const droop = r() * 16;
  const near = h > 44;
  let o = '';
  // horns and head, beyond the body
  const q = h > 84 ? 1 : near ? 0.8 : 0.6;
  const horn = (k: number) => `M${n(hx + 8 * k)} ${n(hy - 4)}C${n(hx + 34 * k * q)} ${n(hy - 6 + droop * 0.4)} ${n(hx + 50 * k * q)} ${n(hy + 2 + droop * 0.3)} ${n(hx + 66 * k * q)} ${n(hy - 20 + droop)}`;
  const hw = h > 84 ? 5 : near ? 4.2 : 5;
  if (near) o += path(horn(1) + horn(-1), { fill: 'none', stroke: INK, 'stroke-width': hw + sw * 1.7, 'stroke-linecap': 'round' });
  o += path(horn(1) + horn(-1), { fill: 'none', stroke: h > 84 ? HORN : '#ecd5ae', 'stroke-width': hw, 'stroke-linecap': 'round' });
  o += ellipse(hx, hy + 2, 15, 12, { fill: shade, ...ol });
  if (near) o += poly([hx - 15, hy + 2, hx - 26, hy + 6, hx - 14, hy + 9], { fill: shade, ...ol }) + poly([hx + 15, hy + 2, hx + 26, hy + 6, hx + 14, hy + 9], { fill: shade, ...ol });
  // legs
  const step = (r() - 0.5) * 10;
  o += poly([-7, -44, 1, -44, 0, -12 + step, -7, -12 + step], { fill: shade }) + poly([4, -44, 11, -44, 10, -14 - step, 4, -14 - step], { fill: shade });
  o += poly([-33, -52, -12, -50, -15, -6 - step, -28, -6 - step], { fill: shade, ...ol }) + poly([12, -50, 33, -52, 28, -4 + step, 15, -4 + step], { fill: base, ...ol });
  if (near) o += rect(-28, -8 - step, 13, 8, { fill: INK }) + rect(15, -6 + step, 13, 8, { fill: INK });
  // rump
  o += path(dSmooth([-37, -50, -41, -76, -32, -98, 0, -105, 32, -98, 41, -76, 37, -50, 20, -40, -20, -40], true), { fill: base, ...ol });
  o += path(dSmooth([-36, -50, -40, -76, -31, -97, -12, -102, -20, -74, -15, -46, -22, -41], true), { fill: shade });
  if (near) {
    o += path(dSmooth([-4, -102, 22, -99, 36, -84, 38, -70, 22, -86, 4, -92], true), { fill: lit });
    if (r() < 0.3) o += path(dSmooth([4, -84, 24, -80, 30, -62, 14, -56, 2, -68], true), { fill: coat === COATS[4] ? '#c9683a' : '#efdcc0', opacity: 0.9 });
    o += path('M0 -103C4 -84 -3 -66 2 -50', { fill: 'none', stroke: INK, 'stroke-width': sw * 1.2 + 1.5, 'stroke-linecap': 'round' })
      + ellipse(2, -45, 3.5, 8, { fill: INK });
  }
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${(flip * s).toFixed(3)} ${s.toFixed(3)})` }, o);
}

/** A draught horse in harness seen from behind. `h` is the height of its rump. */
function horseBack(x: number, y: number, h: number, coat: Coat, mane: string): string {
  const s = h / 100;
  const [base, shade, lit] = coat;
  const ol = { stroke: INK, 'stroke-width': 2.4 / s, 'stroke-linejoin': 'round' } as const;
  let o = '';
  o += path(dSmooth([-10, -96, -4, -128, 6, -150, 20, -152, 24, -132, 18, -100], true), { fill: base, ...ol });
  o += poly([6, -150, 9, -164, 14, -150], { fill: base, ...ol }) + poly([15, -151, 20, -163, 23, -148], { fill: shade, ...ol });
  o += path(dSmooth([-8, -100, -4, -128, 6, -148, 10, -124, 8, -98], true), { fill: mane });
  o += poly([-24, -56, -8, -56, -10, -30, -6, -4, -18, -4, -22, -30], { fill: shade, ...ol }) + poly([8, -56, 24, -56, 22, -30, 26, -12, 14, -10, 12, -30], { fill: base, ...ol });
  o += rect(-19, -6, 14, 7, { fill: INK }) + rect(13, -14, 14, 7, { fill: INK });
  o += path(dSmooth([-27, -58, -30, -82, -22, -100, 0, -106, 22, -100, 30, -82, 27, -58, 0, -48], true), { fill: base, ...ol });
  o += path(dSmooth([-26, -58, -29, -82, -21, -99, -8, -103, -14, -78, -10, -52], true), { fill: shade });
  o += path(dSmooth([2, -103, 20, -98, 28, -82, 16, -90], true), { fill: lit });
  o += path(dSmooth([-4, -102, 4, -102, 9, -70, 12, -40, 4, -30, -4, -36, -8, -66], true), { fill: mane, ...ol });
  o += path('M-26 -92L26 -92M-22 -98L-12 -128M22 -98L20 -128', { fill: 'none', stroke: '#e0a04a', 'stroke-width': 3.2 / s * s });
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(${s.toFixed(3)})` }, o);
}

/** A spoked wagon wheel. */
function wheel(cx: number, cy: number, r: number, squash = 0.82): string {
  let spokes = '';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + 0.2;
    spokes += `M${n(cx)} ${n(cy)}L${n(cx + Math.cos(a) * r * squash * 0.9)} ${n(cy + Math.sin(a) * r * 0.9)}`;
  }
  return ellipse(cx, cy, r * squash, r, { fill: 'none', stroke: INK, 'stroke-width': r * 0.24 })
    + ellipse(cx, cy, r * squash, r, { fill: 'none', stroke: '#b9743e', 'stroke-width': r * 0.14 })
    + path(spokes, { fill: 'none', stroke: INK, 'stroke-width': r * 0.13 }) + path(spokes, { fill: 'none', stroke: '#c98a4c', 'stroke-width': r * 0.06 })
    + ellipse(cx, cy, r * 0.2 * squash, r * 0.2, { fill: '#8b4a33', stroke: INK, 'stroke-width': 2.5 });
}

/** The chuck wagon with its team and driver, on the left of the trail. */
function chuckWagon(): string {
  const ol = { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' } as const;
  const wood = '#a8663c', woodShade = '#7d4630', woodLit = '#c98a4c';
  let out = '';
  out += patch([70, 900, 200, 870, 420, 880, 520, 850, 560, 880, 430, 925, 240, 940, 110, 930], P.shadow, 0.75);
  // team
  out += path('M372 800L470 756M372 812L424 800', { fill: 'none', stroke: INK, 'stroke-width': 5 });
  out += horseBack(466, 852, 104, ['#b9552f', '#86392a', '#d0703c'], '#5a2c22') + horseBack(416, 872, 116, ['#a34a2c', '#73302a', '#bd6034'], '#4a2420');
  // far wheel
  out += wheel(100, 836, 52, 0.7);
  // bed
  out += poly([118, 772, 250, 762, 386, 752, 388, 830, 250, 846, 120, 842], { fill: wood, ...ol });
  out += poly([118, 772, 250, 762, 250, 846, 120, 842], { fill: woodShade, ...ol });
  out += path('M250 790L387 778M250 818L388 804M300 759L300 840M345 756L346 835', { fill: 'none', stroke: INK, 'stroke-width': 2, opacity: 0.7 });
  out += poly([250, 762, 386, 752, 386, 762, 250, 773], { fill: woodLit });
  // load in the open back
  out += rect(138, 738, 74, 50, { fill: '#b9743e', ...ol }) + path('M138 754L212 754M138 770L212 770', { fill: 'none', stroke: INK, 'stroke-width': 2 });
  out += rect(126, 786, 62, 48, { fill: '#8f5434', ...ol }) + path('M126 802L188 802M126 818L188 818', { fill: 'none', stroke: INK, 'stroke-width': 2 });
  out += path(dSmooth([190, 772, 196, 762, 232, 762, 238, 772, 240, 826, 232, 838, 196, 838, 188, 826], true), { fill: woodLit, ...ol })
    + path('M189 782L239 782M188 818L240 818', { fill: 'none', stroke: INK, 'stroke-width': 3 }) + path('M204 764L204 836M222 764L222 836', { fill: 'none', stroke: woodShade, 'stroke-width': 2 });
  // cover
  out += path(dSmooth([120, 772, 118, 716, 132, 672, 170, 650, 250, 646, 306, 658, 328, 690, 332, 730, 332, 768], false) + 'L250 774Z', { fill: '#e9dbbc', ...ol });
  out += path(dSmooth([120, 772, 118, 716, 132, 672, 170, 650, 196, 650, 172, 676, 164, 720, 166, 774], false) + 'Z', { fill: '#cdbb98' });
  out += path(dSmooth([166, 774, 164, 720, 172, 676, 198, 650, 236, 648, 214, 676, 208, 720, 210, 774], false) + 'Z', { fill: '#f6ecd2' });
  out += path('M210 774C206 720 212 680 236 648M258 772C254 720 260 680 280 652M300 770C298 724 300 690 312 664', { fill: 'none', stroke: '#b9a27c', 'stroke-width': 3 });
  out += path(dSmooth([120, 772, 118, 716, 132, 672, 170, 650, 250, 646, 306, 658, 328, 690, 332, 730, 332, 768], false), { fill: 'none', ...ol });
  // driver on the box
  out += poly([326, 742, 382, 736, 386, 754, 326, 762], { fill: woodShade, ...ol });
  out += path(dSmooth([324, 700, 332, 678, 352, 676, 366, 692, 372, 740, 326, 744], true), { fill: '#8d8aa6', ...ol });
  out += path(dSmooth([330, 700, 336, 682, 352, 680, 358, 700, 356, 740, 332, 742], true), { fill: '#5f5a7c' });
  out += poly([362, 700, 384, 722, 378, 730, 358, 716], { fill: '#8d8aa6', ...ol });
  out += ellipse(344, 668, 12, 11, { fill: '#3a241c', ...ol });
  out += ellipse(344, 660, 24, 6.5, { fill: '#6b3a27', ...ol }) + path(dSmooth([332, 660, 334, 648, 344, 644, 355, 648, 357, 660], false) + 'Z', { fill: '#6b3a27', ...ol });
  // near wheels
  out += wheel(384, 862, 46) + wheel(282, 850, 62);
  return out;
}

/** The turquoise mark over a cowhand. */
function chevron(x: number, y: number, s = 1): string {
  const d = `M${n(x - 11 * s)} ${n(y - 6 * s)}L${n(x)} ${n(y + 6 * s)}L${n(x + 11 * s)} ${n(y - 6 * s)}`;
  return path(d, { fill: 'none', stroke: INK, 'stroke-width': 9.5 * s, 'stroke-linejoin': 'miter', 'stroke-linecap': 'square' })
    + path(d, { fill: 'none', stroke: TURQUOISE, 'stroke-width': 6 * s, 'stroke-linejoin': 'miter', 'stroke-linecap': 'square' })
    + path(d, { fill: 'none', stroke: TURQUOISE_LIGHT, 'stroke-width': 3.4 * s, 'stroke-linejoin': 'miter', 'stroke-linecap': 'square' });
}

const HAND_BAY: RiderColors = {
  ...RIDER_EVENING, horse: '#9a4a2c', horseLit: '#b55f36', horseShade: '#6a3024', mane: '#5a2c22',
  coat: '#a8905c', coatLit: '#c2aa70', coatShade: '#7d6a44', hat: '#b98b52', hatShade: '#8b6436', trousers: '#6f5a4c',
};
const HAND_DARK: RiderColors = {
  ...RIDER_EVENING, horse: '#5a3a3c', horseLit: '#75504c', horseShade: '#3c2630', mane: '#2e1c22',
  coat: '#8d8aa6', coatLit: '#a9a6c0', coatShade: '#625e80', hat: '#c79a5c', hatShade: '#94703c', trousers: '#7a4a34',
  bedroll: '#cfa46a', sock: '#5a3a3c',
};
const HAND_BROWN: RiderColors = {
  ...RIDER_EVENING, horse: '#7a4630', horseLit: '#96583a', horseShade: '#522c26', mane: '#3a2020',
  coat: '#a89a6c', coatLit: '#c2b482', coatShade: '#7a6e4c', hat: '#a87a4a', hatShade: '#7a5632', trousers: '#6a5248', sock: '#7a4630',
};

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

/** The herd, the hands and their dust, sorted far to near. */
function drive(): string {
  const sprites: Sprite[] = [];
  const r = rng(2970300);
  const height = (y: number) => Math.max(13, 0.43 * (y - 566));
  const left = [600, 790, 640, 770, 676, 610, 712, 620, 740, 870, 800, 960, 860, 1030, 905, 1220, 950, 1250];
  const right = [600, 1290, 640, 1300, 680, 1410, 740, 1540, 800, 1530, 860, 1500, 905, 1400, 950, 1390];
  let k = 0;
  for (let y = 612; y < 915;) {
    const h = height(y);
    const x0 = span(y, left), x1 = span(y, right);
    const stepX = h * 0.82;
    for (let x = x0 + r() * stepX * 0.6; x <= x1; x += stepX * (0.8 + r() * 0.5)) {
      const yy = y + (r() - 0.5) * h * 0.24;
      sprites.push({ y: yy, svg: cowBack(x, yy, height(yy) * (0.9 + r() * 0.2), COATS[Math.floor(r() * COATS.length)]!, ++k) });
    }
    y += Math.max(5, h * 0.3);
  }
  // the lead cattle fording the river
  for (let i = 0; i < 30; i++) {
    const t = i / 29;
    const x = 1286 + 388 * t + (r() - 0.5) * 8, y = 636 - 36 * t - Math.sin(t * Math.PI) * 4 + (r() - 0.5) * 5;
    sprites.push({ y: y - 30, svg: cowBack(x, y, 19 - 6 * t, COATS[Math.floor(r() * COATS.length)]!, ++k) });
    if (i % 3 === 0) sprites.push({ y: y - 31, svg: ellipse(x, y + 1, 12 - 4 * t, 2, { fill: P.waterLit }) });
  }
  // dust rolling off the herd
  const puffs = [
    690, 652, 130, 44, 1, 570, 676, 170, 60, 2, 450, 716, 190, 70, 3, 600, 760, 210, 76, 4, 740, 700, 130, 50, 5,
    920, 690, 120, 30, 6, 1100, 716, 110, 30, 7, 1290, 700, 110, 30, 8, 1000, 760, 130, 44, 9, 1380, 800, 120, 40, 10,
    860, 846, 230, 90, 11, 1110, 886, 200, 76, 12, 960, 980, 330, 120, 13, 1260, 950, 300, 110, 14, 1470, 880, 170, 76, 15,
    1150, 800, 120, 40, 16, 1260, 660, 90, 22, 17, 860, 640, 100, 24, 18, 1520, 770, 110, 44, 19, 1090, 1010, 260, 90, 20,
    1400, 1000, 200, 80, 21, 560, 830, 180, 60, 22,
  ];
  for (let i = 0; i < puffs.length; i += 5) {
    sprites.push({ y: puffs[i + 1]! - 4, svg: dust(puffs[i]!, puffs[i + 1]!, puffs[i + 2]!, puffs[i + 3]!, puffs[i + 4]!) });
  }
  // the hands
  const hand = (x: number, y: number, s: number, c: RiderColors, cy: number, sortY = y) => {
    sprites.push({ y: sortY, svg: riderBack(x, y, s, c, { dust: false }) + chevron(x + 4 * s, cy) });
  };
  hand(1073, 604, 0.068, HAND_BAY, 548);
  hand(625, 642, 0.1, HAND_BROWN, 567);
  sprites.push({ y: 741, svg: dust(450, 746, 90, 40, 31) });
  hand(524, 750, 0.2, HAND_BAY, 608, 742);
  sprites.sort((a, b) => a.y - b.y);
  return sprites.map((s) => s.svg).join('');
}

/** Tall grass, sage and boulders nearest the camera. */
function foreground(): string {
  const blades = ['#c88a2a', '#dba032', '#f3c250', '#b87a26', '#f8d468'];
  let out = '';
  out += grass([1600, 700, 2010, 690, 2010, 860, 1700, 860], 36, 50, blades, 3, 18);
  out += sage(1740, 762, 56, 4) + sage(1566, 722, 34, 5) + sage(1962, 772, 34, 6);
  out += dust(1840, 790, 150, 34, 32) + riderBack(1828, 772, 0.2, HAND_DARK, { dust: false }) + chevron(1830, 632);
  out += grass([1700, 830, 2010, 800, 2010, 960, 1740, 960], 40, 80, blades, 9, 40);
  out += dust(1540, 986, 170, 56, 33) + riderBack(1636, 964, 0.36, HAND_DARK, { dust: false }) + chevron(1637, 714);
  out += dust(-30, 930, 330, 96, 41) + dust(120, 968, 260, 70, 42);
  out += sage(40, 770, 110, 1);
  out += grass([-20, 800, 80, 810, 60, 930, -20, 930], 10, 80, blades, 2, 60);
  out += grass([470, 940, 680, 910, 660, 1010, 470, 1040], 40, 110, blades, 8, 80);
  out += grass([1740, 930, 2010, 900, 2010, 1010, 1700, 1010], 30, 110, blades, 4, 60);
  out += dust(1330, 1080, 200, 60, 43) + riderBack(1462, 1186, 0.45, HAND_BROWN, { dust: false }) + chevron(1465, 878);
  out += grass([1080, 1040, 1560, 1050, 1560, 1140, 1060, 1140], 50, 130, blades, 5, 90);
  out += sage(1862, 1022, 150, 3);
  out += grass([1560, 1000, 2010, 980, 2010, 1140, 1560, 1140], 50, 150, blades, 7, 90);
  out += rock(1570, 1140, 240, 130, P, { lit: '#eeb47c', side: '#b9785c' });
  out += grass([1800, 1080, 2010, 1060, 2010, 1140, 1820, 1140], 14, 200, blades, 6, 160);
  return out;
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
    sky(), farLand(), plain(), bigMesa(P), hillside(), trail(), chuckWagon(), drive(),
    riderBack(790, 1114, 0.68) + chevron(809, 658, 1.25),
    foreground(),
    title(),
    compass(),
    tally(),
    horsePanel({ stamina: 0.86, gait: 'Canter' }),
  ]);
}
