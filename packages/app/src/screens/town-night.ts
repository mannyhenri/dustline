// Town by night: lamplight on the main street. Design: Same-art-direction-as-the-reference-exac3.png
import {
  NIGHT, RIDER_EVENING, circle, cloud, compass, dSmooth, horsePanel, line, logoPlaque, objectiveCard, path, pine, poly, rect, riderBack,
  ridge, rng, skyBands, star, stars, svgDoc,
} from '@dustline/render';
import type { SkyPalette } from '@dustline/render';
import {
  band, barrel, bracedPost, horseSide, lantern, mesa, person, post, qlines, railing, signBoard, stones, sub, wall, waterTower, windowOn,
} from './town.ts';

const NK = '#14143a';
const P: SkyPalette = { ...NIGHT, sky: ['#1b1f62', '#1e2a7a', '#22368f', '#2742a2', '#2a4fb8', '#2f58c2'], cloudLit: '#4878d6', cloudShade: '#3a63c4' };
const AMBER = '#f2a93c', AMBER_LIT = '#fbd05a', AMBER_DEEP = '#d9862e';
const WOOD = { lit: '#5b5fa6', side: '#454a92', shade: '#33367a', dark: '#23245c', roof: '#5f7fd0', roofShade: '#3f56a8' };
const STREET = '#3c4296', STREET_FAR = '#343a8c', WALK = '#4a4f9e', WALK_SHADE = '#2a2c6c';
const SIL = '#1a1838';

const ol = (w: number) => ({ stroke: NK, 'stroke-width': w, 'stroke-linejoin': 'round' }) as const;

/** A lit window: amber glass with dark glazing bars. */
function litWindow(q: number[], sw = 1.6, cols = 2, rows = 2): string {
  return windowOn(q, { frame: WOOD.shade, glass: AMBER, glow: AMBER_LIT, bars: '#6a4a3c', sw, cols, rows, stroke: NK });
}

/** A street lamp post with a side arm and a glowing lantern. `dir` is the side the arm reaches to. */
function lampPost(x: number, y0: number, y1: number, w: number, dir: number, reach: number, s: number, glow: number): string {
  const lx = x + dir * reach;
  let o = lantern(lx, y0 + w * 0.9, s, { lit: true, glow, metal: NK });
  o += line(x, y0 + reach * 0.9, x + dir * reach * 0.8, y0 + w * 0.6, { stroke: NK, 'stroke-width': w * 0.5 + 2 })
    + line(x, y0 + reach * 0.9, x + dir * reach * 0.8, y0 + w * 0.6, { stroke: '#5a4a6c', 'stroke-width': w * 0.5 - 1 });
  o += post(x, y0, y1, w, '#6a5070', '#3c3058', Math.max(1.2, w / 9), NK);
  o += rect(Math.min(x - dir * w, lx + dir * w * 0.6), y0 + w * 0.1, reach + w * 1.6, w * 0.8, { fill: '#6a5070', ...ol(Math.max(1.2, w / 9)) });
  return o;
}

/** Sky, stars, moon, clouds and the far country. */
function backdrop(): string {
  let o = skyBands(P, [130, 255, 345, 430, 520, 700]);
  o += stars(150, 5, 330, '#bcd6ff');
  o += circle(1368, 183, 88, { fill: '#a8d2fb' }) + circle(1368, 183, 88, { fill: 'none', stroke: '#c8e2ff', 'stroke-width': 2, opacity: 0.6 });
  o += cloud(360, 208, 400, 70, P, 3) + cloud(990, 268, 360, 72, P, 6) + cloud(1480, 272, 380, 66, P, 9) + cloud(800, 318, 130, 16, P, 12);
  o += ridge([480, 430, 700, 420, 900, 400, 1060, 388, 1200, 370, 1300, 384, 1420, 400, 1600, 392, 1800, 404, 2000, 396], 700, '#2f48a8');
  o += ridge([480, 480, 700, 470, 860, 450, 1000, 460, 1120, 452, 1200, 440, 1300, 456, 1500, 466, 2000, 450], 700, '#2a3f98');
  const far = { lit: '#4f6cc4', side: '#3d58b0', shadow: '#2c3f94' };
  o += mesa([520, 380, 560, 364, 640, 360, 716, 368, 738, 400, 770, 440, 800, 470], 520, P, 3, far);
  o += mesa([790, 470, 830, 452, 900, 448, 980, 452, 1012, 474, 1060, 500], 520, P, 5, far);
  o += mesa([1800, 420, 1850, 400, 1880, 340, 1896, 316, 1950, 312, 1968, 332, 1990, 380, 2010, 400], 470, P, 7, far);
  o += ridge([480, 530, 700, 520, 900, 500, 1060, 512, 1200, 498, 1400, 510, 1700, 470, 2000, 440], 700, '#263a8c');
  for (const [x, y, h] of [[548, 366, 44], [566, 364, 56], [586, 362, 70], [606, 364, 50], [628, 362, 46], [654, 364, 36], [676, 366, 28], [18, 240, 76]] as const) {
    o += pine(x, y, h, { ...P, tree: '#1c2466', treeLit: '#1c2466' });
  }
  for (let i = 0; i < 16; i++) o += pine(820 + i * 13, 452 - (i % 3) * 2, 12 + (i % 4) * 3, { ...P, tree: '#22307c', treeLit: '#22307c' });
  for (let i = 0; i < 14; i++) o += pine(1000 + i * 17, 596 - (i % 2) * 4, 30 + (i % 3) * 8, { ...P, tree: '#1e2a70', treeLit: '#1e2a70' });
  o += rect(0, 640, 2000, 500, { fill: STREET });
  o += poly([900, 640, 1320, 640, 1500, 720, 700, 720], { fill: STREET_FAR });
  return o;
}

/** The far end of the street: small lit buildings, the water tower and the row of lamps. */
function farStreet(): string {
  let o = '';
  o += waterTower(1136, 646, 1.32, { tank: '#33407e', shade: '#283068', roof: '#283068', leg: '#1c2058' });
  // left row, shrinking toward the vanishing point
  for (const [x0, x1, t0, t1, b0, b1] of [[1010, 1056, 626, 634, 664, 660], [960, 1012, 610, 624, 672, 664], [880, 962, 586, 608, 684, 672]] as const) {
    const q = wall(x0, t0, b0, x1, t1, b1);
    o += poly(q, { fill: WOOD.shade, ...ol(1) }) + poly(band(x0, (t0 + b0) / 2 - 6, x1, (t1 + b1) / 2 - 4, 4, 3), { fill: WOOD.roof });
    o += poly(sub(q, 0.2, 0.62, 0.42, 0.9), { fill: AMBER }) + poly(sub(q, 0.6, 0.62, 0.8, 0.9), { fill: AMBER });
  }
  // right row
  for (const [x0, x1, t0, t1, b0, b1] of [[1076, 1120, 636, 628, 660, 664], [1118, 1180, 624, 606, 664, 672], [1178, 1312, 606, 566, 672, 700]] as const) {
    const q = wall(x0, t0, b0, x1, t1, b1);
    o += poly(q, { fill: WOOD.shade, ...ol(1) }) + poly(band(x0, (t0 + b0) / 2 - 4, x1, (t1 + b1) / 2 - 8, 3, 5), { fill: WOOD.roof });
    o += poly(sub(q, 0.16, 0.6, 0.34, 0.9), { fill: AMBER }) + poly(sub(q, 0.5, 0.6, 0.66, 0.9), { fill: AMBER }) + poly(sub(q, 0.78, 0.6, 0.92, 0.9), { fill: AMBER });
  }
  for (const x of [1196, 1226, 1262, 1296]) o += post(x, 628 - (x - 1196) * 0.12, 680 + (x - 1196) * 0.16, 4, WOOD.lit, WOOD.shade, 1, NK);
  o += poly([1040, 656, 1090, 656, 1098, 664, 1030, 664], { fill: AMBER, opacity: 0.8 });
  // lamps
  o += lampPost(1042, 622, 664, 3, -1, 8, 0.22, 7) + lampPost(1100, 628, 664, 3, 1, 8, 0.22, 7);
  o += lampPost(1008, 598, 672, 5, 1, 13, 0.36, 12) + lampPost(1130, 612, 668, 4, -1, 10, 0.26, 8);
  o += lampPost(940, 548, 690, 8, 1, 27, 0.56, 19) + lampPost(1280, 522, 702, 9, -1, 32, 0.62, 21);
  return o;
}

/** Pools of lamplight lying on the street. */
function lightPools(): string {
  let d = '';
  for (const q of [
    [924, 708, 1044, 712, 1014, 722, 916, 718], [1096, 706, 1262, 712, 1256, 721, 1110, 716], [960, 686, 1040, 686, 1030, 692, 950, 692],
    [1090, 682, 1200, 688, 1196, 694, 1094, 690], [1140, 760, 1420, 750, 1444, 772, 1250, 776], [1368, 790, 1566, 780, 1604, 800, 1440, 804],
    [1440, 806, 1700, 800, 1724, 820, 1560, 832], [430, 802, 622, 770, 684, 790, 604, 830, 440, 824], [540, 780, 672, 758, 716, 770, 600, 794],
    [620, 742, 740, 724, 772, 734, 660, 756],
  ]) d += `M${q.join(' ')}Z`;
  return path(d, { fill: AMBER }) + path('M470 806L600 786L640 800L520 822ZM1190 762L1400 754L1412 764L1250 770Z', { fill: AMBER_LIT, opacity: 0.6 });
}

/** The saloon along the left side of the street. */
function saloon(): string {
  let o = '';
  // boardwalk
  o += poly([-10, 846, 612, 716, 690, 690, 690, 702, 612, 742, -10, 900], { fill: WALK_SHADE, ...ol(2.4) });
  o += poly([-10, 760, 672, 668, 690, 690, 612, 716, -10, 846], { fill: WALK, ...ol(2.4) });
  for (let i = 0; i < 8; i++) o += line(20 + i * 82, 842 - i * 17, 90 + i * 76, 752 - i * 10, { stroke: WALK_SHADE, 'stroke-width': 1.6 });
  for (const x of [60, 200, 330, 450, 560]) o += rect(x, 852 - x * 0.206, 16, 44 - x * 0.03, { fill: SIL });
  o += poly([470, 772, 640, 728, 720, 742, 540, 792], { fill: WALK, ...ol(2.2) }) + poly([540, 792, 720, 742, 720, 754, 540, 808], { fill: WALK_SHADE, ...ol(2.2) });
  // wall behind the porch
  const w = wall(-10, 420, 762, 672, 552, 668);
  o += poly(w, { fill: WOOD.shade, ...ol(2.6) }) + qlines(w, 14, { stroke: WOOD.dark, 'stroke-width': 1.4 });
  o += litWindow(wall(56, 514, 652, 72, 516, 650), 2.4, 1, 2);
  o += litWindow(wall(134, 510, 648, 206, 518, 644), 2.6);
  o += litWindow(wall(294, 530, 650, 346, 536, 646), 2.4);
  o += poly(wall(384, 526, 708, 470, 536, 700), { fill: AMBER_LIT, ...ol(2.6) }) + poly(wall(396, 560, 708, 458, 566, 701), { fill: AMBER });
  o += litWindow(wall(490, 558, 652, 532, 562, 648), 2);
  o += litWindow(wall(564, 574, 652, 600, 577, 648), 1.8);
  o += litWindow(wall(626, 590, 652, 656, 592, 650), 1.5);
  // light spilling over the boards
  o += path('M386 708L470 700L610 742L470 770ZM130 742L210 736L330 790L190 812ZM296 724L346 720L450 760L380 776ZM492 690L532 688L600 706L560 714Z', { fill: AMBER, opacity: 0.92 });
  o += path('M400 710L458 704L560 742L470 760Z', { fill: AMBER_LIT, opacity: 0.7 });
  // people inside and on the porch
  o += person(402, 698, 122, { sil: SIL }) + person(440, 696, 112, { sil: SIL });
  o += poly([388, 612, 426, 608, 428, 672, 388, 676], { fill: AMBER_DEEP, ...ol(2) }) + poly([430, 608, 466, 614, 466, 672, 430, 672], { fill: AMBER_DEEP, ...ol(2) });
  o += path('M394 622L422 619M394 634L422 631M394 646L422 643M394 658L422 656M435 620L461 623M435 632L461 635M435 644L461 646M435 656L461 658', { fill: 'none', stroke: '#8a5a2c', 'stroke-width': 2 });
  o += person(156, 730, 152, { sil: SIL, stance: 1.5 }) + person(338, 700, 112, { sil: SIL }) + person(508, 702, 108, { sil: SIL, stance: 1 }) + person(582, 690, 84, { sil: SIL });
  o += person(258, 716, 104, { sil: SIL }) + person(304, 706, 80, { sil: SIL });
  o += rect(256, 664, 96, 8, { fill: SIL }) + rect(266, 670, 7, 50, { fill: SIL }) + rect(336, 670, 7, 46, { fill: SIL });
  // upper wall and the arched false front
  const up = wall(-10, 236, 420, 296, 322, 470);
  o += poly(up, { fill: WOOD.side, ...ol(2.8) }) + qlines(up, 8, { stroke: WOOD.shade, 'stroke-width': 1.6 });
  o += poly(band(-10, 226, 300, 318, 14, 12), { fill: WOOD.lit, ...ol(2.6) });
  o += poly([-10, 240, 52, 250, 52, 300, -10, 292], { fill: WOOD.shade, ...ol(2.6) });
  o += path('M288 330L352 318C372 292 420 280 458 290C500 294 530 318 536 352L584 372L584 500L288 440Z', { fill: WOOD.lit, ...ol(3) });
  o += path('M300 340L356 330C378 304 420 294 456 302C494 306 520 326 526 358L572 378L572 486L300 432Z', { fill: WOOD.side, ...ol(1.6) });
  o += star(457, 343, 21, '#e9b27c', 8) + path('M408 338C420 328 428 344 440 336M478 350C490 344 496 360 508 356', { fill: 'none', stroke: '#e9b27c', 'stroke-width': 3, 'stroke-linecap': 'round' });
  const sq = [326, 357, 557, 425, 557, 485, 326, 428];
  o += poly([330, 370, 562, 440, 562, 486, 330, 434], { fill: WOOD.dark });
  o += signBoard(sq, ['SALOON'], { fill: AMBER, ink: '#2a2560', stroke: NK, sw: 3, fit: 0.8, span: 0.9 });
  o += poly(wall(584, 440, 500, 628, 452, 512), { fill: WOOD.side, ...ol(2) }) + qlines(wall(584, 440, 500, 628, 452, 512), 4, { stroke: WOOD.shade, 'stroke-width': 1.2 });
  // porch roof
  o += poly([-10, 352, 606, 494, 672, 544, -10, 380], { fill: WOOD.roof, ...ol(2.8) });
  o += poly([-10, 352, 606, 494, 616, 502, -10, 360], { fill: '#7f9be0', opacity: 0.7 });
  o += poly(band(-10, 380, 672, 544, 20, 9), { fill: WOOD.shade, ...ol(2.6) });
  // posts
  o += bracedPost(650, 552, 682, 8, WOOD.lit, WOOD.shade, 1.8, 12, NK) + bracedPost(610, 544, 692, 10, WOOD.lit, WOOD.shade, 2, 16, NK);
  o += bracedPost(545, 530, 706, 13, WOOD.lit, WOOD.shade, 2.2, 22, NK) + bracedPost(355, 492, 736, 19, WOOD.lit, WOOD.shade, 2.6, 34, NK);
  o += bracedPost(215, 462, 748, 24, WOOD.lit, WOOD.shade, 2.8, 42, NK);
  return o;
}

/** The big lamp post in the left foreground. */
function bigLamp(): string {
  let o = lantern(250, 176, 2.5, { lit: true, glow: 92, metal: NK });
  o += line(92, 300, 210, 160, { stroke: NK, 'stroke-width': 24 }) + line(92, 300, 210, 160, { stroke: '#7a5a6c', 'stroke-width': 17 });
  o += post(90, 118, 950, 56, '#7d5048', '#4a2f40', 3.6, NK);
  o += poly([44, 138, 298, 134, 286, 166, 44, 172], { fill: '#7d5048', ...ol(3.6) }) + poly([44, 160, 288, 154, 286, 166, 44, 172], { fill: '#4a2f40' });
  o += poly([50, 108, 126, 112, 126, 138, 50, 138], { fill: '#8d5c50', ...ol(3.6) });
  o += rect(52, 690, 76, 42, { fill: '#5a4064', ...ol(3.4) }) + circle(74, 711, 4, { fill: NK }) + circle(106, 711, 4, { fill: NK });
  o += path('M64 180L68 680M64 740L70 930', { fill: 'none', stroke: '#e0925a', 'stroke-width': 3, opacity: 0.8 });
  return o;
}

/** The hotel on the right of the street. */
function hotel(): string {
  let o = '';
  // the side that faces the camera
  o += poly([1590, 372, 1762, 404, 1762, 730, 1590, 720], { fill: WOOD.dark, ...ol(2.4) });
  const up = wall(1312, 496, 578, 1590, 404, 548);
  o += poly(up, { fill: WOOD.shade, ...ol(2.4) }) + qlines(up, 6, { stroke: WOOD.dark, 'stroke-width': 1.2 });
  o += litWindow(sub(up, 0.34, 0.14, 0.46, 0.78), 1.6) + litWindow(sub(up, 0.56, 0.12, 0.68, 0.8), 1.8) + litWindow(sub(up, 0.76, 0.1, 0.93, 0.82), 2);
  o += person(1496, 548, 84, { sil: SIL }) + person(1538, 546, 92, { sil: SIL });
  const low = wall(1312, 578, 700, 1590, 548, 722);
  o += poly(low, { fill: WOOD.shade, ...ol(2.4) }) + qlines(low, 9, { stroke: WOOD.dark, 'stroke-width': 1.2 });
  o += litWindow(wall(1336, 604, 680, 1352, 603, 682), 1.2, 1, 2) + litWindow(wall(1388, 598, 692, 1426, 595, 694), 1.8);
  o += litWindow(wall(1458, 592, 694, 1496, 589, 697), 1.8) + litWindow(wall(1532, 584, 690, 1572, 580, 694), 2);
  // false front with an arched top
  o += path('M1350 408L1392 396C1396 362 1440 336 1470 356L1490 366L1530 340L1532 424L1352 470Z', { fill: WOOD.lit, ...ol(2.6) });
  o += star(1432, 372, 10, '#e9b27c', -6);
  o += signBoard([1375, 400, 1487, 372, 1487, 420, 1375, 447], ['HOTEL'], { fill: AMBER, ink: '#2a2560', stroke: NK, sw: 2.2, fit: 0.66, span: 0.8 });
  // balcony roof, rail and floor
  o += poly([1300, 474, 1594, 384, 1594, 402, 1300, 490], { fill: WOOD.roof, ...ol(2.4) }) + poly(band(1300, 490, 1594, 402, 6, 8), { fill: WOOD.dark });
  for (const x of [1322, 1378, 1440, 1512, 1584]) {
    const t = (x - 1312) / 278;
    o += bracedPost(x, 494 - t * 88, 574 - t * 28, 5 + t * 4, WOOD.lit, WOOD.shade, 1.6, 9 + t * 6, NK);
  }
  o += railing(1312, 530, 1590, 500, 42, 44, 26, WOOD.lit, WOOD.dark, 1.8, NK);
  o += poly(band(1304, 572, 1594, 542, 14, 18), { fill: WOOD.lit, ...ol(2.4) }) + poly(band(1304, 582, 1594, 554, 4, 6), { fill: WOOD.dark });
  for (const x of [1322, 1378, 1440, 1512, 1584]) {
    const t = (x - 1312) / 278;
    o += bracedPost(x, 586 - t * 28, 700 + t * 22, 6 + t * 5, WOOD.lit, WOOD.shade, 1.8, 10 + t * 8, NK);
  }
  o += person(1296, 692, 54, { sil: SIL }) + person(1330, 698, 66, { sil: SIL }) + person(1360, 702, 74, { sil: SIL }) + person(1406, 706, 82, { sil: SIL }) + person(1472, 704, 84, { sil: SIL });
  return o;
}

/** The sheriff's office in the right foreground, with the boardwalk in front of both buildings. */
function sheriff(): string {
  let o = '';
  const w = wall(1640, 548, 752, 2010, 404, 800);
  o += poly(w, { fill: WOOD.side, ...ol(2.8) }) + qlines(w, 13, { stroke: WOOD.shade, 'stroke-width': 1.5 });
  o += poly(band(1760, 440, 2010, 388, 16, 20), { fill: WOOD.lit, ...ol(2.8) });
  o += poly([1628, 536, 1760, 478, 1800, 486, 1800, 506, 1640, 560], { fill: WOOD.roof, ...ol(2.6) }) + poly(band(1628, 536, 1800, 506, 12, 14), { fill: WOOD.shade, ...ol(2.2) });
  o += bracedPost(1668, 560, 742, 10, WOOD.lit, WOOD.shade, 2.2, 14, NK);
  o += signBoard([1795, 490, 1985, 465, 1985, 520, 1795, 540], ['SHERIFF'], { fill: AMBER, ink: '#2a2560', stroke: NK, sw: 2.8, fit: 0.56, stars: true, span: 0.62 });
  o += circle(1877, 572, 44, { fill: AMBER, opacity: 0.5 });
  o += litWindow(wall(1720, 588, 658, 1754, 586, 660), 2) + litWindow(wall(1798, 588, 668, 1834, 586, 670), 2.4) + litWindow(wall(1938, 578, 668, 1994, 574, 672), 2.8);
  o += poly(wall(1846, 592, 740, 1916, 590, 748), { fill: WOOD.dark, ...ol(2.4) }) + poly(wall(1855, 600, 738, 1908, 599, 744), { fill: '#6b3f52', ...ol(2.4) });
  o += star(1882, 634, 15, '#f2c24a') + circle(1862, 676, 3, { fill: NK });
  o += path('M1880 548C1870 540 1872 556 1877 556', { fill: 'none', stroke: NK, 'stroke-width': 3 }) + lantern(1877, 548, 0.72, { lit: true, metal: NK });
  // boardwalk along the right side
  o += poly([1290, 700, 1640, 742, 2010, 770, 2010, 866, 1640, 790, 1290, 712], { fill: WALK, ...ol(2.4) });
  o += poly([1290, 712, 1640, 790, 2010, 866, 2010, 900, 1640, 822, 1290, 722], { fill: WALK_SHADE, ...ol(2.4) });
  for (const x of [1680, 1800, 1930]) o += rect(x, 800 + (x - 1640) * 0.2, 18, 40, { fill: SIL });
  o += path('M1700 752L1840 760L1960 800L1800 792ZM1850 744L1912 748L1990 772L1900 770Z', { fill: AMBER, opacity: 0.9 });
  o += barrel(1952, 768, 66, 80, '#5a4a8a', '#3a3070', NK, 2.4, NK);
  return o;
}

/** Two saddled horses tied at the rail, and the right-hand lamp post. */
function hitching(): string {
  const c = { body: '#6e4038', shade: '#452838', mane: '#2e1c2c', saddle: '#3a2a4c', blanket: '#8a7aa8', stroke: NK };
  let o = '';
  o += poly([1440, 790, 1600, 786, 1640, 800, 1470, 806], { fill: '#23245c', opacity: 0.7 }) + poly([1590, 800, 1740, 798, 1770, 814, 1620, 818], { fill: '#23245c', opacity: 0.7 });
  o += horseSide(1512, 788, 1.42, c) + horseSide(1660, 800, 1.46, c);
  for (const [x, y, h] of [[1428, 694, 76], [1565, 704, 92], [1735, 716, 116]] as const) o += post(x, y, y + h, 16 + (x - 1428) * 0.02, '#6a5a9c', '#3c346e', 2.4, NK);
  o += line(1414, 700, 1760, 724, { stroke: NK, 'stroke-width': 18, 'stroke-linecap': 'round' }) + line(1414, 700, 1760, 724, { stroke: '#7a6aa8', 'stroke-width': 12, 'stroke-linecap': 'round' });
  o += lantern(1687, 352, 1.6, { lit: true, glow: 56, metal: NK });
  o += line(1766, 440, 1700, 350, { stroke: NK, 'stroke-width': 13 }) + line(1766, 440, 1700, 350, { stroke: '#5a4a6c', 'stroke-width': 8 });
  o += post(1767, 322, 800, 30, '#6a5070', '#3c3058', 3, NK);
  o += poly([1662, 328, 1786, 338, 1786, 360, 1662, 350], { fill: '#6a5070', ...ol(3) }) + rect(1750, 700, 36, 22, { fill: '#4a3a64', ...ol(2.6) });
  return o;
}

/** A clump of sage: a fan of pointed leaves, dark ones behind lighter ones. */
function sage(x: number, y: number, s: number, seed: number, fill: string, dark: string): string {
  const r = rng(seed * 71 + 3);
  let back = '', front = '';
  for (let i = 0; i < 34; i++) {
    const a = -Math.PI * (0.06 + 0.88 * r()), len = s * (0.55 + r() * 0.55), w = s * (0.05 + r() * 0.04);
    const bx = x + (r() - 0.5) * s * 0.9, by = y + r() * s * 0.1;
    const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len;
    const px = -Math.sin(a) * w, py = Math.cos(a) * w;
    const mx = bx + Math.cos(a) * len * 0.45, my = by + Math.sin(a) * len * 0.45;
    const d = `M${Math.round(bx)} ${Math.round(by)}L${Math.round(mx + px)} ${Math.round(my + py)}L${Math.round(tx)} ${Math.round(ty)}L${Math.round(mx - px)} ${Math.round(my - py)}Z`;
    if (i % 3 === 0) back += d; else front += d;
  }
  return path(back + front, { fill: dark, stroke: NK, 'stroke-width': 5, 'stroke-linejoin': 'round' }) + path(back, { fill: dark }) + path(front, { fill });
}

/** Sage and rocks nearest the camera. */
function foreground(): string {
  const blue = '#4468c0', deep = '#2b3f90';
  let o = '';
  o += sage(36, 968, 120, 3, blue, deep) + sage(214, 962, 104, 5, blue, deep) + sage(140, 1000, 70, 7, '#5a80d8', deep);
  const rk = { lit: '#5a6cc4', side: '#3a4698', shadow: '#22245c' };
  o += poly([1380, 1110, 1990, 1090, 2010, 1131, 1340, 1131], { fill: rk.shadow, opacity: 0.7 });
  o += poly([1418, 1030, 1480, 940, 1640, 898, 1700, 950, 1760, 1100, 1500, 1100], { fill: rk.lit, ...ol(4) })
    + poly([1480, 940, 1640, 898, 1700, 950, 1560, 962], { fill: '#7286d8' }) + poly([1560, 962, 1700, 950, 1760, 1100, 1600, 1100], { fill: rk.side })
    + path('M1480 940L1560 962L1600 1100M1560 962L1700 950', { fill: 'none', stroke: NK, 'stroke-width': 3 });
  o += poly([1306, 1100, 1350, 1040, 1440, 1020, 1500, 1050, 1530, 1112], { fill: rk.lit, ...ol(3.6) }) + poly([1440, 1020, 1500, 1050, 1530, 1112, 1450, 1110, 1420, 1052], { fill: rk.side });
  o += poly([1186, 1058, 1214, 1034, 1268, 1026, 1310, 1056], { fill: rk.lit, ...ol(3) }) + poly([1268, 1026, 1310, 1056, 1262, 1057, 1250, 1036], { fill: rk.side });
  o += sage(1790, 1120, 230, 11, blue, deep) + sage(1950, 1090, 190, 13, '#5a80d8', deep) + sage(1620, 1150, 120, 17, blue, deep) + sage(1690, 960, 80, 19, blue, deep);
  return o;
}

/** Hoof dust, pale blue in the moonlight. */
function dust(): string {
  return path(dSmooth([500, 1150, 490, 1080, 540, 1030, 590, 1040, 610, 1000, 670, 990, 700, 1040, 720, 1090, 730, 1150], true), { fill: '#6f8fe0' })
    + path(dSmooth([640, 1150, 640, 1100, 690, 1070, 730, 1100, 740, 1150], true), { fill: '#8aa6ee' });
}

export function render(): string {
  const st = ['#5560b4', '#3a4296', '#262a6c'] as const;
  return svgDoc([
    backdrop(),
    farStreet(),
    lightPools(),
    saloon(),
    hotel(),
    sheriff(),
    hitching(),
    stones(46, 300, 1700, 800, 1120, 9, st[0], st[1], st[2], 1, NK),
    stones(16, 760, 1300, 700, 800, 4, st[0], st[1], st[2], 0.5, NK),
    bigLamp(),
    dust(),
    riderBack(790, 1120, 1, { ...RIDER_EVENING, shadow: '#262a6c' }, { dust: false }),
    foreground(),
    logoPlaque(),
    compass(),
    objectiveCard('REACH RIVERDALE', 'Follow the trail to town.'),
    horsePanel({ stamina: 0.86, gait: 'Canter' }),
  ]);
}
