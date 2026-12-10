// Duel: the stand-off in the street at sundown. Design: Same-art-direction-as-the-reference-exac4.png
import {
  EVENING, INK, PAPER, PAPER_LIGHT, RED, TURQUOISE_LIGHT, circle, cloud, ellipse, line, paper, path, poly, rect, ridge, skyBands, star, svgDoc, text,
} from '@dustline/render';
import {
  band, barrel, bracedPost, crate, lantern, mesa, person, post, qlines, railing, signBoard, stones, sub, wall, waterTower, windowOn,
} from './town.ts';

const P = EVENING;
const GROUND = '#e9a362', GROUND_LIT = '#f2b674', SHADOW = '#5d3c56';
const WOOD = { lit: '#f0c48c', side: '#d9a06a', shade: '#a86a52', dark: '#5a3440', deep: '#3e2430' };
const COAT = { lit: '#c8873a', mid: '#ad6c2e', dark: '#3f2420' };
const LEG = { lit: '#6a4048', shade: '#472a34' };

const ol = (w: number) => ({ stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' }) as const;

/** Sky, setting sun, far ranges and the open ground. */
function backdrop(): string {
  let o = skyBands(P, [110, 225, 325, 395, 480, 760]);
  o += circle(1263, 487, 66, { fill: '#fbe7a0' });
  o += cloud(800, 286, 1000, 200, P, 4) + cloud(980, 366, 330, 30, P, 9);
  o += ridge([700, 470, 800, 456, 870, 440, 915, 430, 960, 444, 1040, 462, 1120, 474, 1200, 484, 1340, 478, 1500, 486, 1700, 474, 2000, 480], 760, P.distant[0]!);
  o += poly([800, 456, 870, 440, 915, 430, 950, 442, 918, 440, 900, 452, 880, 446, 850, 458], { fill: '#fbf3e2' });
  o += rect(1190, 484, 150, 26, { fill: '#f0a04a' });
  o += ridge([700, 520, 860, 500, 1000, 510, 1150, 498, 1300, 508, 1460, 500, 1640, 510, 2000, 500], 760, P.distant[1]!);
  const m = { lit: '#f0906a', side: '#d0605a', shadow: '#8a5a8c' };
  o += mesa([1380, 500, 1400, 468, 1420, 460, 1440, 470, 1452, 446, 1500, 432, 1548, 428, 1570, 446, 1590, 470, 1600, 448, 1616, 452, 1626, 500], 528, P, 3, m);
  o += mesa([770, 520, 800, 506, 900, 498, 1010, 496, 1062, 502, 1080, 530], 560, P, 5, m);
  o += ridge([700, 570, 900, 556, 1100, 566, 1300, 580, 1500, 560, 1700, 572, 2000, 560], 760, P.distant[2]!);
  o += mesa([1040, 640, 1080, 630, 1200, 628, 1320, 634, 1420, 640, 1480, 660], 668, P, 7, m);
  o += ridge([700, 640, 900, 630, 1100, 644, 1300, 660, 1500, 650, 1700, 660, 2000, 650], 760, P.distant[3]!);
  o += rect(0, 700, 2000, 440, { fill: GROUND });
  o += poly([700, 700, 2000, 700, 2000, 760, 400, 760], { fill: GROUND_LIT });
  o += path('M1100 716L1700 716L1700 722L1140 722Z', { fill: '#d48a5a', opacity: 0.6 });
  return o;
}

/** Hazy buildings down the street and the water tower. */
function farTown(): string {
  const lit = '#dba06a', shade = '#a8705c', dark = '#6a4650', roof = '#e3ae72';
  let o = '';
  // left group
  o += rect(1030, 668, 62, 76, { fill: lit, ...ol(1.4) }) + poly([1026, 670, 1060, 652, 1096, 670], { fill: roof, ...ol(1.4) }) + rect(1052, 700, 12, 22, { fill: dark });
  o += rect(922, 624, 108, 122, { fill: lit, ...ol(1.6) }) + rect(1000, 624, 30, 122, { fill: shade }) + poly([914, 626, 950, 606, 1024, 606, 1036, 626], { fill: roof, ...ol(1.6) })
    + rect(950, 596, 12, 12, { fill: shade, ...ol(1.2) }) + rect(1012, 660, 10, 26, { fill: dark }) + rect(1012, 700, 10, 26, { fill: dark });
  o += rect(742, 566, 104, 180, { fill: lit, ...ol(1.8) }) + rect(742, 560, 104, 10, { fill: roof, ...ol(1.6) });
  o += rect(842, 524, 82, 222, { fill: lit, ...ol(2) }) + rect(900, 524, 24, 222, { fill: shade }) + poly([836, 528, 842, 516, 928, 532, 928, 546], { fill: roof, ...ol(1.8) });
  for (let y = 548; y < 640; y += 14) o += line(844, y, 898, y, { stroke: shade, 'stroke-width': 1 });
  o += rect(884, 586, 14, 30, { fill: dark }) + rect(856, 544, 10, 10, { fill: shade, ...ol(1) });
  o += poly([742, 612, 800, 620, 846, 660, 742, 652], { fill: roof, ...ol(1.6) }) + poly([826, 628, 940, 636, 986, 678, 836, 668], { fill: roof, ...ol(1.6) })
    + poly([836, 668, 986, 678, 986, 684, 836, 674], { fill: shade });
  o += rect(742, 652, 104, 94, { fill: dark, opacity: 0.55 }) + rect(846, 674, 130, 72, { fill: dark, opacity: 0.5 });
  for (const x of [780, 826, 876, 916, 972]) o += post(x, x < 840 ? 652 : 676, 748, 5, lit, shade, 1.2);
  o += rect(760, 722, 236, 4, { fill: lit, ...ol(1) }) + rect(760, 736, 236, 4, { fill: lit, ...ol(1) });
  o += person(852, 748, 62, { sil: dark }) + person(930, 748, 52, { sil: dark });
  for (const x of [1038, 1072, 1110, 1148, 1184]) o += rect(x, 712, 6, 36, { fill: lit, ...ol(1) });
  o += rect(1034, 720, 152, 5, { fill: lit, ...ol(1) }) + rect(1034, 734, 152, 5, { fill: lit, ...ol(1) });
  // right group
  o += poly([1570, 624, 1640, 588, 1640, 744, 1570, 744], { fill: lit, ...ol(1.6) }) + poly([1562, 630, 1644, 582, 1648, 592, 1566, 638], { fill: roof, ...ol(1.4) });
  o += rect(1456, 680, 40, 62, { fill: lit, ...ol(1.2) }) + poly([1450, 684, 1476, 670, 1500, 684], { fill: roof, ...ol(1.2) });
  o += waterTower(1532, 744, 1.74, { tank: '#c98a62', shade: '#9a5f58', roof: '#b0705c', leg: '#4a2c38' });
  for (const x of [1484, 1512, 1540, 1568]) o += rect(x, 704, 6, 40, { fill: lit, ...ol(1) });
  o += rect(1480, 712, 96, 5, { fill: lit, ...ol(1) }) + rect(1480, 728, 96, 5, { fill: lit, ...ol(1) });
  o += person(1597, 758, 98, { sil: '#3e2a38' }) + person(1634, 724, 100, { sil: '#4a3040' });
  return o;
}

/** The general store porch in the left foreground, with its onlookers. */
function store(): string {
  let o = '';
  // shaded porch interior and floor
  o += poly([-10, 110, 356, 322, 356, 660, -10, 660], { fill: WOOD.dark });
  o += poly([-10, 640, 350, 560, 350, 700, -10, 780], { fill: WOOD.shade, ...ol(3.5) }) + qlines([-10, 640, 350, 560, 350, 700, -10, 780], 5, { stroke: WOOD.dark, 'stroke-width': 2 });
  // onlookers
  o += person(322, 604, 172, { hat: '#4a2c2c', top: '#8a6a6c', vest: '#5a4048', beard: '#3a2420', face: true, skin: '#c98a5c' });
  o += person(280, 612, 206, { hat: '#3e2630', top: '#9a7a7c', vest: '#6a4a52', beard: '#3a2420', face: true, skin: '#c98a5c' });
  o += person(190, 650, 284, { hat: null, hair: '#6a3a2a', top: '#8a7aa0', skirt: '#6a5a80', face: true, skin: '#e0a47a', arms: 3 });
  o += person(116, 660, 340, { hat: '#b07048', top: '#a86a4a', vest: '#7a4638', beard: '#ece0d0', face: true, skin: '#d99a6c', arms: 4, hatWide: 1.1 });
  // railing and posts
  o += railing(-10, 446, 268, 540, 190, 30, 13, WOOD.lit, WOOD.side, 3.5);
  o += poly(band(-10, 440, 270, 534, 22, 16), { fill: WOOD.lit, ...ol(3.5) });
  o += bracedPost(246, 300, 566, 26, WOOD.lit, WOOD.side, 3.5, 30) + bracedPost(66, 190, 650, 44, WOOD.lit, WOOD.side, 4, 50);
  o += rect(36, 626, 62, 30, { fill: WOOD.lit, ...ol(4) });
  // upper wall, beam and sign
  const up = wall(-10, -10, 120, 304, 20, 300);
  o += poly(up, { fill: WOOD.side, ...ol(3.5) }) + qlines(up, 7, { stroke: WOOD.shade, 'stroke-width': 2 }, true);
  o += poly([-10, -10, 60, -10, 60, 60, -10, 52], { fill: WOOD.shade, ...ol(3) });
  o += poly([250, -10, 322, 30, 310, 52, 230, 8], { fill: WOOD.lit, ...ol(3.5) });
  o += poly(band(-10, 104, 356, 316, 40, 30), { fill: WOOD.lit, ...ol(4) }) + poly(band(-10, 134, 356, 340, 10, 8), { fill: WOOD.side });
  o += poly([172, 76, 352, 194, 342, 298, 176, 192], { fill: WOOD.deep, opacity: 0.7 });
  o += signBoard([160, 65, 345, 185, 335, 290, 165, 182], ['GENERAL', 'STORE'], { sw: 4, fit: 0.74, span: 0.86, inner: true });
  return o;
}

/** The saloon porch on the right, with its onlookers, lantern, barrel and crate. */
function saloon(): string {
  let o = '';
  o += poly([1640, 500, 2010, 350, 2010, 760, 1640, 742], { fill: WOOD.dark });
  o += poly([1740, 470, 1900, 410, 1900, 600, 1740, 620], { fill: WOOD.deep });
  // floor and steps
  o += poly([1640, 700, 2010, 680, 2010, 790, 1640, 760], { fill: WOOD.shade, ...ol(3) }) + qlines([1640, 700, 2010, 680, 2010, 790, 1640, 760], 5, { stroke: WOOD.dark, 'stroke-width': 1.6 });
  o += poly([1600, 728, 1690, 722, 1690, 764, 1600, 760], { fill: WOOD.side, ...ol(2.4) });
  // onlookers
  o += person(1690, 706, 150, { hat: '#3e2630', top: '#7a5a5c', vest: '#4a3038', beard: '#2e1c1c', face: true });
  o += person(1745, 700, 160, { hat: '#4a2c2c', top: '#8a6a5c', vest: '#5a3a3c', beard: '#2e1c1c', face: true });
  o += person(1975, 700, 262, { hat: '#5a3828', top: '#8a6a6c', vest: '#4a3038', beard: '#3a2420', face: true });
  o += person(1895, 700, 232, { hat: null, hair: '#5a3020', top: '#d9a07a', skirt: '#8a5a5c', face: true, skin: '#e0a47a' });
  o += person(1822, 700, 206, { hat: '#e0c08a', top: '#f1e4c8', vest: '#4a3a44', beard: '#3a2420', face: true, arms: 4, hatWide: 1.1 });
  // railing and posts
  o += railing(1650, 640, 2010, 558, 84, 120, 17, WOOD.lit, WOOD.side, 3);
  o += poly(band(1646, 634, 2010, 550, 14, 20), { fill: WOOD.lit, ...ol(3) });
  o += bracedPost(1652, 500, 724, 14, WOOD.lit, WOOD.side, 2.6, 18) + bracedPost(1770, 452, 706, 18, WOOD.lit, WOOD.side, 3, 26) + bracedPost(1936, 384, 700, 26, WOOD.lit, WOOD.side, 3.4, 38);
  // upper wall, beam and sign
  const up = wall(1706, 326, 470, 2010, 150, 350);
  o += poly(up, { fill: WOOD.side, ...ol(3.2) }) + qlines(up, 6, { stroke: WOOD.shade, 'stroke-width': 1.8 }, true);
  o += poly(band(1700, 318, 2010, 140, 16, 22), { fill: WOOD.lit, ...ol(3.2) });
  o += poly(band(1626, 484, 2010, 330, 28, 40), { fill: WOOD.lit, ...ol(3.4) }) + poly(band(1626, 506, 2010, 362, 8, 10), { fill: WOOD.side });
  o += poly([1770, 360, 1976, 252, 1980, 338, 1774, 430], { fill: WOOD.deep, opacity: 0.6 });
  o += signBoard([1762, 352, 1968, 243, 1972, 330, 1766, 422], ['SALOON'], { sw: 3.4, fit: 0.6, stars: true, inner: true, span: 0.62 });
  // lantern on its bracket
  o += path('M1724 384L1658 370M1724 410L1690 378', { fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' });
  o += lantern(1662, 372, 1.3, { glass: '#f6e0b0' });
  o += crate(1850, 774, 92, 52, '#c98a5a', '#8a5a4c', 2.6) + barrel(1956, 792, 118, 150, '#e0aa72', '#b07a52', '#5a3430', 3.4);
  return o;
}

/** Silas Kett, waiting down the street, and his long shadow. */
function outlaw(): string {
  let o = poly([1326, 772, 1424, 772, 1180, 850, 960, 930, 700, 1010, 640, 1040, 600, 1030, 640, 1000, 880, 916, 1120, 836], { fill: SHADOW });
  o += poly([1372, 800, 1330, 776, 1100, 880, 1160, 880], { fill: SHADOW }) + ellipse(630, 1030, 60, 16, { fill: SHADOW, transform: 'rotate(-18 630 1030)' });
  o += person(1372, 774, 238, {
    hat: '#3a2420', hatWide: 1.15, top: '#f1e4c8', vest: '#3e2a30', legs: '#4a2f38', boots: '#5a3424', bandana: RED, beard: '#2e1c1c', hair: '#2e1c1c',
    face: true, stance: 13, arms: 7, belt: '#7a4a2c', sw: 2.6,
  });
  return o;
}

/** The player, close to the camera with his back to us, hand by the holster. */
function player(): string {
  let o = '';
  // shadow thrown toward the camera's left
  o += poly([150, 1040, 262, 1000, 700, 930, 850, 1004, 600, 1012, 320, 1050, 0, 1110, 0, 1056], { fill: SHADOW });
  // legs
  o += poly([300, 700, 500, 790, 430, 880, 290, 990, 158, 950, 200, 850, 240, 760], { fill: LEG.lit, ...ol(5) });
  o += poly([300, 700, 420, 760, 330, 850, 250, 960, 158, 950, 200, 850, 240, 760], { fill: LEG.shade });
  o += poly([560, 520, 745, 560, 752, 700, 772, 820, 796, 930, 684, 950, 650, 820, 600, 700, 520, 780, 490, 700], { fill: LEG.lit, ...ol(5) });
  o += poly([560, 560, 640, 600, 690, 760, 720, 940, 684, 950, 650, 820, 600, 700, 520, 780, 490, 700], { fill: LEG.shade });
  o += path('M660 780C700 770 740 790 770 810M250 800C290 800 330 820 360 850', { fill: 'none', stroke: INK, 'stroke-width': 3 });
  // boots
  o += poly([166, 944, 268, 984, 258, 1036, 150, 1042, 152, 1000], { fill: '#a0552f', ...ol(5) }) + poly([166, 944, 200, 958, 190, 1040, 150, 1042, 152, 1000], { fill: '#6b3424' });
  o += poly([682, 940, 792, 926, 852, 984, 852, 1006, 686, 1012], { fill: '#a0552f', ...ol(5) }) + poly([686, 990, 852, 990, 852, 1006, 686, 1012], { fill: '#6b3424' });
  // holster and gun
  o += poly([618, 462, 700, 470, 720, 500, 640, 500], { fill: '#6b3424', ...ol(4) });
  o += path('M628 470C640 460 668 468 690 500L716 552L676 560L650 512C630 500 620 486 628 470Z', { fill: '#c9b8a8', ...ol(4) });
  o += poly([656, 540, 722, 544, 752, 682, 716, 696, 692, 640], { fill: '#8f4a2c', ...ol(4.5) }) + poly([700, 548, 722, 544, 752, 682, 730, 690], { fill: '#6b3424' });
  o += rect(712, 596, 28, 26, { fill: '#c9a06a', ...ol(3), transform: 'rotate(-10 726 609)' });
  // coat
  const coat = [440, 190, 560, 140, 690, 135, 716, 166, 704, 300, 644, 420, 616, 470, 602, 560, 560, 650, 524, 760, 490, 822, 380, 770, 250, 700, 90, 780, 25, 742, 180, 640, 300, 540, 346, 430, 350, 300, 384, 228];
  o += poly(coat, { fill: COAT.lit, ...ol(6) });
  let folds = '';
  for (const f of [
    [350, 300, 384, 228, 430, 270, 400, 300, 440, 330, 380, 380, 400, 420, 346, 430],
    [560, 400, 616, 380, 602, 560, 520, 640, 560, 540, 440, 610, 520, 500],
    [470, 520, 540, 480, 440, 640, 480, 660, 380, 770, 250, 700, 380, 640],
    [300, 590, 250, 660, 290, 650, 150, 730, 200, 660, 180, 640],
    [524, 760, 490, 822, 440, 798, 500, 700],
    [640, 180, 716, 166, 704, 300, 660, 330, 680, 250, 640, 260, 664, 220],
    [470, 200, 520, 180, 500, 230, 540, 250, 480, 280],
  ]) folds += `M${f.join(' ')}Z`;
  o += path(folds, { fill: COAT.dark });
  o += path('M440 190L384 228M560 140L690 135', { fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round' });
  // back belt
  o += poly([436, 328, 604, 340, 598, 384, 430, 372], { fill: COAT.lit, ...ol(5) }) + poly([436, 360, 600, 372, 598, 384, 430, 372], { fill: COAT.mid });
  o += circle(470, 350, 9, { fill: COAT.mid, ...ol(3.5) }) + circle(548, 346, 9, { fill: COAT.mid, ...ol(3.5) });
  // right arm and hand
  o += poly([700, 410, 746, 400, 768, 500, 760, 556, 740, 560, 738, 520, 720, 540, 700, 470], { fill: '#d9905c', ...ol(4.5) });
  o += path('M740 470L748 520M728 470L734 512', { fill: 'none', stroke: INK, 'stroke-width': 3 });
  o += poly([640, 200, 716, 166, 738, 280, 750, 396, 692, 428, 656, 330], { fill: COAT.lit, ...ol(5.5) });
  o += poly([690, 180, 716, 166, 738, 280, 750, 396, 724, 408, 712, 300], { fill: COAT.dark }) + poly([690, 396, 750, 372, 752, 398, 692, 428], { fill: COAT.mid, ...ol(4) });
  o += circle(662, 380, 8, { fill: COAT.mid, ...ol(3.5) });
  // collar, hair and hat
  o += poly([540, 150, 600, 120, 690, 126, 700, 156, 620, 150], { fill: COAT.mid, ...ol(5) });
  o += path('M540 110C540 150 570 160 620 150C660 156 700 150 700 110Z', { fill: '#2a1a14', ...ol(4) });
  o += path('M508 78C520 56 560 70 584 82C640 96 700 96 744 84C764 86 762 104 740 116C680 146 590 140 540 116C516 104 504 92 508 78Z', { fill: '#8b4a33', ...ol(5.5) });
  o += path('M530 104C590 132 680 136 744 110C700 142 600 140 540 116Z', { fill: '#5d2f22' });
  o += path('M580 84L592 36C610 20 630 30 642 24C664 20 684 30 690 44L702 90C660 104 620 100 580 84Z', { fill: '#8b4a33', ...ol(5.5) });
  o += path('M660 26C676 28 686 34 690 44L702 90C686 96 670 98 660 98Z', { fill: '#5d2f22' }) + path('M582 78C620 94 664 96 700 84', { fill: 'none', stroke: INK, 'stroke-width': 4 });
  return o;
}

/** The wanted man's name card. */
function wantedCard(): string {
  return paper(1515, 25, 460, 63, { seed: 5, inner: 4 })
    + text('Silas Kett', 1552, 72, 31, { maxWidth: 152 }) + circle(1725, 58, 3.4, { fill: INK })
    + text('Wanted $200', 1748, 72, 31, { maxWidth: 202 });
}

/** The draw bar: a marker track with the turquoise zone to hit. */
function drawBar(): string {
  return paper(360, 1037, 1280, 76, { seed: 11, inner: 4 }) + paper(870, 1000, 267, 55, { seed: 13 })
    + rect(876, 1040, 255, 24, { fill: PAPER })
    + star(905, 1028, 9) + text('DRAW', 1003, 1045, 32, { anchor: 'middle' }) + star(1100, 1028, 9)
    + line(710, 1052, 850, 1052, { stroke: INK, 'stroke-width': 1.6 }) + line(1155, 1052, 1290, 1052, { stroke: INK, 'stroke-width': 1.6 })
    + rect(415, 1070, 1170, 26, { fill: PAPER_LIGHT, stroke: INK, 'stroke-width': 2.6 })
    + rect(970, 1072, 87, 22, { fill: TURQUOISE_LIGHT });
}

export function render(): string {
  const st = ['#f2c088', '#c98a60', '#7a4a5c'] as const;
  return svgDoc([
    backdrop(),
    farTown(),
    stones(40, 380, 2000, 770, 900, 5, st[0], st[1], st[2], 0.9),
    stones(40, 0, 2000, 880, 1125, 8, st[0], st[1], st[2], 1.6),
    stones(7, 20, 2000, 830, 1080, 22, st[0], st[1], st[2], 4),
    outlaw(),
    saloon(),
    store(),
    player(),
    wantedCard(),
    drawBar(),
    rect(5, 5, 1990, 1121, { fill: 'none', stroke: RED, 'stroke-width': 3 }),
  ]);
}
