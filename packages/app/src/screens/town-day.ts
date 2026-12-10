// Town by day: riding up the main street of Dry Fork. Design: Same-art-direction-as-the-reference-exac2.png
import {
  EVENING, INK, circle, cloud, compass, line, paper, path, pine, poly, rect, riderBack, ridge, skyBands, star, svgDoc, text, tuft,
} from '@dustline/render';
import {
  band, barrel, bracedPost, castShadow, church, crate, dog, hitchRail, lantern, mesa, person, post, qlines, qpt, railing,
  signBoard, stones, sub, telegraphPole, trough, wagon, wall, waterTower, windowOn,
} from './town.ts';

const P = EVENING;
const RED = { lit: '#c8583e', side: '#a8463a', shade: '#74323a', dark: '#4a2632', trim: '#f1d3a0', trimShade: '#cf9c70' };
const BANK = { lit: '#efd6a8', side: '#d9b78c', shade: '#9a7a80', dark: '#5d4658' };
const TAN = { lit: '#e6b980', side: '#cf9862', shade: '#8f5f56', dark: '#4f3340', roof: '#c26a3c', roofShade: '#9a4c34' };
const CREAM = { lit: '#f3dcae', side: '#dcb98a', shade: '#c79a78', dark: '#57404c', trim: '#f7e6c2', trimShade: '#c9a078' };
const STREET = '#e8a05e', STREET_LIT = '#f0b272', STREET_SHADE = '#cf7f4a';
const WALK = '#edbd86', WALK_SHADE = '#a9684c';

const ol = (w: number) => ({ stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' }) as const;

/** Sky, clouds, the far ranges, the mesas and the street's bare ground. */
function backdrop(): string {
  let o = skyBands(P, [86, 206, 312, 382, 470, 700]);
  o += cloud(396, 196, 450, 82, P, 3) + cloud(950, 302, 860, 215, P, 5) + cloud(1225, 348, 215, 15, P, 8);
  o += ridge([520, 420, 560, 372, 592, 358, 640, 384, 700, 368, 762, 348, 830, 376, 900, 388, 1000, 404, 1080, 392, 1180, 404, 1320, 412, 1480, 400, 1600, 410, 1760, 396, 2000, 404], 640, P.distant[0]!);
  o += poly([562, 372, 592, 358, 618, 374, 600, 370, 588, 380], { fill: '#fbf3e2' }) + poly([648, 380, 700, 368, 728, 372, 700, 378], { fill: '#fbf3e2' })
    + poly([726, 362, 762, 348, 806, 370, 778, 364, 760, 376, 744, 364], { fill: '#fbf3e2' });
  o += ridge([520, 440, 640, 420, 760, 432, 900, 446, 1040, 430, 1180, 440, 1330, 428, 1500, 440, 1700, 428, 2000, 440], 640, P.distant[1]!);
  o += mesa([744, 440, 756, 412, 800, 408, 870, 410, 916, 414, 934, 446], 478, P, 3, { lit: '#f0906a', side: '#d0605a', shadow: '#8a5a8c' });
  o += mesa([1150, 458, 1168, 442, 1260, 438, 1380, 442, 1402, 462], 480, P, 5, { lit: '#ee8a6a', side: '#cf5e5a', shadow: '#8a5a8c' });
  o += mesa([1500, 470, 1560, 440, 1588, 402, 1594, 352, 1640, 348, 1652, 376, 1668, 372, 1678, 420, 1720, 450, 1760, 472], 500, P, 7, { lit: '#f08e62', side: '#d2604e', shadow: '#9b4a6a' });
  o += ridge([520, 486, 680, 462, 820, 476, 960, 492, 1100, 478, 1260, 492, 1420, 474, 1600, 490, 1800, 476, 2000, 486], 640, P.distant[2]!);
  o += ridge([520, 540, 700, 520, 860, 534, 1000, 548, 1150, 530, 1300, 546, 1500, 528, 1700, 540, 2000, 530], 640, P.distant[3]!);
  // the big mesa that stands behind the saloon
  o += mesa([150, 150, 172, 146, 236, 140, 300, 150, 352, 160, 366, 226, 402, 236, 456, 262, 470, 302, 492, 342, 540, 362, 586, 432, 620, 520], 640, P, 2, { lit: '#e4673c', side: '#b8433a', shadow: '#7a3350', stripe: '#c9503a', stroke: 2, talus: 0.12 });
  // street
  o += rect(0, 598, 2000, 540, { fill: STREET });
  o += poly([640, 598, 1300, 598, 1500, 700, 1700, 1131, 300, 1131, 560, 760], { fill: STREET_LIT, opacity: 0.45 });
  return o;
}

/** The end of the street: church, pines, the railway station, the water tower and the telegraph line. */
function farTown(): string {
  let o = '';
  o += rect(760, 592, 560, 8, { fill: '#b98a70' });
  o += pine(868, 602, 78, P) + pine(890, 604, 96, P) + pine(1010, 604, 92, P) + pine(1028, 604, 70, P);
  o += church(950, 606, 1);
  o += telegraphPole(1440, 560, 156);
  o += path('M1415 412C1300 470 1240 520 1180 560M1465 408C1560 440 1640 440 1720 420M1465 428C1560 458 1640 458 1720 440', { fill: 'none', stroke: '#4a3038', 'stroke-width': 1.2 });
  o += waterTower(1240, 608, 1.05, { tank: '#b9653f', shade: '#8a4636', roof: '#7a4a4c', leg: '#4a3038' });
  // station
  o += rect(1070, 568, 150, 42, { fill: '#8a5f5c' });
  o += poly([1062, 550, 1144, 514, 1228, 550], { fill: '#f1d3a0', ...ol(1.3) });
  o += poly([1040, 566, 1066, 548, 1226, 548, 1252, 566], { fill: TAN.roof, ...ol(1.3) }) + rect(1040, 566, 212, 6, { fill: TAN.roofShade });
  o += signBoard([1104, 536, 1204, 536, 1204, 566, 1104, 566], ['RAILWAY', 'STATION'], { sw: 1.3, fit: 0.72, face: 'slabLight', weight: 24 });
  for (let x = 1052; x <= 1244; x += 24) o += line(x, 572, x, 610, { stroke: '#f1d3a0', 'stroke-width': 2.4 });
  o += rect(1046, 596, 200, 3, { fill: '#f1d3a0' }) + rect(1040, 608, 262, 6, { fill: '#b9805c', ...ol(1) });
  o += path('M1040 622L1310 652M1040 630L1310 664', { fill: 'none', stroke: '#8a5a4a', 'stroke-width': 2 });
  for (let i = 0; i < 12; i++) o += line(1046 + i * 24, 618 + i * 2.7, 1046 + i * 24, 634 + i * 3.1, { stroke: '#8a5a4a', 'stroke-width': 2 });
  // far figures at the end of the street
  o += person(990, 642, 30, { sil: '#5a4658' }) + person(1010, 645, 30, { sil: '#6a5262' }) + person(1023, 645, 28, { sil: '#4f3e50' });
  return o;
}

/** The boardwalks on both sides, drawn under the buildings' posts. */
function boardwalks(): string {
  let o = '';
  const left = [-10, 832, 440, 770, 770, 690, 770, 700, 610, 764, -10, 968];
  o += poly([-10, 968, 610, 764, 770, 700, 770, 708, 610, 780, -10, 1004], { fill: WALK_SHADE, ...ol(2.5) });
  o += poly(left, { fill: WALK, ...ol(2.5) });
  o += poly([-10, 832, 440, 770, 600, 734, 600, 748, 430, 800, -10, 880], { fill: '#b9805c' });
  for (let i = 0; i < 9; i++) o += line(-10 + i * 70, 968 - i * 23 + (832 - 968) * 0, 40 + i * 56, 836 - i * 8, { stroke: '#a9684c', 'stroke-width': 1.6 });
  o += poly([1296, 712, 1560, 800, 2010, 958, 2010, 992, 1560, 820, 1296, 722], { fill: WALK_SHADE, ...ol(2.5) });
  o += poly([1296, 700, 1690, 786, 2010, 814, 2010, 958, 1560, 800, 1296, 712], { fill: WALK, ...ol(2.5) });
  o += poly([1296, 700, 1690, 786, 2010, 814, 2010, 850, 1680, 806, 1296, 706], { fill: '#b9805c' });
  for (let i = 0; i < 7; i++) o += line(1600 + i * 62, 814 + i * 22, 1650 + i * 56, 796 + i * 5, { stroke: '#a9684c', 'stroke-width': 1.6 });
  // steps up to the hotel
  o += poly([1580, 806, 1700, 850, 1700, 870, 1580, 822], { fill: WALK_SHADE, ...ol(2.5) }) + poly([1600, 800, 1716, 838, 1700, 850, 1580, 806], { fill: WALK, ...ol(2.5) });
  return o;
}

/** The left side of the street, far to near: a shop, the sheriff's office, the bank. */
function leftRow(): string {
  let o = '';
  // far shops
  const far = wall(716, 556, 694, 770, 566, 686);
  o += poly(far, { fill: '#c98a6a', ...ol(1.3) }) + poly(sub(far, 0.2, 0.5, 0.8, 1), { fill: TAN.dark });
  const shop = wall(666, 512, 706, 718, 526, 696);
  o += poly(shop, { fill: '#dc9c6a', ...ol(1.6) }) + qlines(shop, 12, { stroke: '#b0704c', 'stroke-width': 0.8 });
  o += poly(sub(shop, 0.28, 0.12, 0.9, 0.26), { fill: '#f1d3a0', ...ol(1.2) })
    + qlines(sub(shop, 0.34, 0.15, 0.84, 0.23), 6, { stroke: INK, 'stroke-width': 1.4 }, true);
  o += poly([664, 588, 718, 592, 736, 606, 668, 604], { fill: TAN.roof, ...ol(1.3) }) + poly(sub(shop, 0, 0.5, 1, 1), { fill: TAN.shade })
    + poly(sub(shop, 0.4, 0.56, 0.75, 1), { fill: TAN.dark });
  o += post(730, 606, 696, 5, '#f1d3a0', '#cf9c70', 1.2);

  // sheriff and jail
  const sh = wall(557, 405, 732, 666, 455, 712);
  o += poly([548, 420, 557, 405, 557, 732, 548, 736], { fill: TAN.shade, ...ol(1.8) });
  o += poly(sh, { fill: TAN.lit, ...ol(2) }) + qlines(sub(sh, 0, 0, 1, 0.5), 9, { stroke: TAN.side, 'stroke-width': 1 });
  o += poly(band(551, 398, 670, 452, 12, 10), { fill: TAN.side, ...ol(1.8) });
  const [sx, sy] = qpt(sh, 0.55, 0.12);
  o += star(sx, sy, 13, INK);
  o += signBoard([571, 464, 661, 492, 661, 556, 571, 548], ['SHERIFF', '& JAIL'], { sw: 1.8, fit: 0.7, inner: true });
  o += poly(sub(sh, 0, 0.53, 1, 1), { fill: TAN.shade });
  o += windowOn(wall(574, 610, 668, 600, 613, 666), { sw: 1.3 }) + poly(wall(618, 606, 722, 650, 608, 716), { fill: TAN.dark, ...ol(1.3) });
  o += poly([555, 560, 668, 566, 700, 590, 566, 590], { fill: TAN.roof, ...ol(1.8) }) + poly(band(566, 590, 700, 590, 7, 6), { fill: TAN.roofShade, ...ol(1.4) });
  o += post(580, 596, 730, 8, '#f1d3a0', '#cf9c70', 1.5) + post(640, 596, 720, 7, '#f1d3a0', '#cf9c70', 1.5) + post(692, 596, 712, 6, '#f1d3a0', '#cf9c70', 1.5);

  // Corvallis bank
  o += poly([362, 352, 396, 332, 396, 756, 362, 764], { fill: BANK.shade, ...ol(2.2) });
  const bk = wall(396, 332, 756, 548, 386, 736);
  o += poly(bk, { fill: BANK.lit, ...ol(2.4) });
  o += poly(band(388, 320, 554, 378, 18, 14), { fill: BANK.lit, ...ol(2.2) }) + poly(band(392, 338, 552, 392, 7, 6), { fill: BANK.side, ...ol(1.4) });
  o += signBoard([438, 398, 542, 432, 542, 506, 438, 497], ['CORVALLIS', 'BANK'], { sw: 1.6, fit: 0.78, sizes: [0.6, 1], fill: BANK.lit, stroke: BANK.side });
  o += poly(sub(bk, 0, 0.46, 1, 1), { fill: BANK.shade });
  o += poly(band(390, 516, 552, 524, 16, 13), { fill: BANK.lit, ...ol(2) });
  o += poly(wall(458, 560, 752, 492, 560, 746), { fill: BANK.dark, ...ol(1.6) });
  o += windowOn(wall(506, 580, 680, 530, 580, 676), { sw: 1.3, frame: BANK.lit, glass: BANK.dark });
  for (const [x, w] of [[410, 18], [448, 16], [500, 14], [538, 13]] as const) {
    o += post(x, 534, 752 - (x - 410) * 0.12, w, BANK.lit, BANK.side, 2);
    o += rect(x - w / 2 - 3, 530, w + 6, 8, { fill: BANK.lit, ...ol(1.6) });
  }
  return o;
}

/** The saloon in the left foreground. */
function saloon(): string {
  let o = '';
  // lower wall in the shade of the balcony
  const low = wall(-10, 500, 842, 352, 562, 774);
  o += poly([352, 250, 372, 262, 372, 770, 352, 774], { fill: RED.dark, ...ol(2.5) });
  o += poly(low, { fill: '#6a2f38', ...ol(3) }) + qlines(low, 11, { stroke: RED.dark, 'stroke-width': 1.6 });
  o += windowOn(wall(6, 582, 704, 62, 590, 696), { frame: RED.lit, glass: '#8a3f3c', bars: RED.lit, sw: 2.5 });
  o += poly(wall(104, 580, 800, 200, 592, 786), { fill: '#3a1e28' });
  o += poly(wall(222, 598, 730, 308, 604, 718), { fill: '#2c1820', ...ol(2.5) });
  o += poly([232, 640, 266, 636, 268, 716, 232, 720], { fill: RED.lit, ...ol(2.2) }) + poly([270, 636, 300, 642, 300, 712, 270, 716], { fill: RED.side, ...ol(2.2) });
  o += path('M238 652L262 650M238 664L262 662M238 676L262 674M238 688L262 686M275 650L295 652M275 662L295 664M275 674L295 676M275 686L295 688', { fill: 'none', stroke: RED.shade, 'stroke-width': 2 });
  // upper wall
  const up = wall(-10, 92, 474, 352, 250, 536);
  o += poly(up, { fill: RED.lit, ...ol(3) }) + qlines(up, 14, { stroke: RED.shade, 'stroke-width': 1.6 });
  o += poly(sub(up, 0.86, 0, 1, 1), { fill: RED.side, opacity: 0.8 });
  o += windowOn(sub(up, 0.49, 0.6, 0.62, 0.93), { frame: RED.side, glass: RED.dark, bars: RED.side, sw: 2.2 });
  o += windowOn(sub(up, 0.76, 0.63, 0.87, 0.93), { frame: RED.side, glass: RED.dark, bars: RED.side, sw: 2.2 });
  o += poly(band(-10, 74, 330, 228, 30, 24), { fill: RED.side, ...ol(3) }) + poly(band(-10, 62, 338, 222, 14, 11), { fill: RED.shade, ...ol(3) });
  o += poly([22, 108, 82, 132, 82, 176, 22, 150], { fill: RED.side, ...ol(3) }) + poly([14, 96, 90, 126, 90, 140, 14, 110], { fill: RED.shade, ...ol(3) });
  o += poly([296, 236, 318, 246, 318, 300, 296, 290], { fill: RED.side, ...ol(2.5) });
  // sign board
  const sq = [50, 240, 346, 344, 346, 410, 50, 332];
  o += poly([58, 250, 354, 352, 354, 418, 58, 342], { fill: RED.dark, opacity: 0.6 });
  o += signBoard(sq, ['SALOON'], { sw: 3.5, fit: 0.62, span: 0.68, inner: true });
  o += path('M72 281c7 -12 22 -4 15 6c-6 8 -18 0 -10 -7c10 -6 22 6 30 -2M312 372c8 -8 20 0 13 9c-6 7 -16 0 -9 -7c8 -5 16 6 22 0', { fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' });
  // balcony
  o += poly(band(-10, 472, 444, 550, 34, 26), { fill: RED.trim, ...ol(3) }) + poly(band(-10, 498, 444, 570, 9, 7), { fill: RED.trimShade });
  o += railing(-10, 386, 432, 486, 86, 64, 25, RED.trim, RED.trimShade, 2.6);
  for (const x of [72, 214, 330, 428]) {
    const y = 386 + ((x + 10) / 442) * 100, w = 26 - x * 0.02;
    o += post(x, y - 22, y + 88 - x * 0.05, w, RED.trim, RED.trimShade, 2.8) + rect(x - w / 2 - 3, y - 28, w + 6, 8, { fill: RED.trim, ...ol(2.5) });
  }
  // porch posts
  o += bracedPost(430, 574, 790, 13, RED.lit, RED.shade, 2.4, 20) + bracedPost(352, 562, 796, 16, RED.lit, RED.shade, 2.6, 26);
  o += bracedPost(212, 538, 812, 21, RED.lit, RED.shade, 3, 34);
  o += lantern(131, 520, 1.25, { lit: true, glass: '#f7b63c' });
  return o;
}

/** The right side of the street, far to near: shops, the telegraph office, the livery, the general store. */
function rightRow(): string {
  let o = '';
  const far = wall(1262, 566, 668, 1300, 558, 680);
  o += poly(far, { fill: '#c98a6a', ...ol(1.2) }) + poly([1246, 590, 1300, 582, 1300, 592, 1240, 600], { fill: TAN.roof, ...ol(1.2) });
  const fr = wall(1296, 548, 684, 1336, 538, 700);
  o += poly(fr, { fill: '#d99a6a', ...ol(1.5) }) + poly(sub(fr, 0, 0.42, 1, 1), { fill: TAN.shade });

  // telegraph office
  const tg = wall(1332, 492, 702, 1428, 470, 724);
  o += poly(tg, { fill: TAN.side, ...ol(2) }) + qlines(tg, 16, { stroke: '#b0784c', 'stroke-width': 0.9 });
  o += poly(band(1326, 486, 1432, 462, 10, 11), { fill: TAN.lit, ...ol(1.8) });
  o += signBoard([1338, 508, 1421, 490, 1421, 546, 1338, 558], ['TELEGRAPH'], { sw: 1.8, fit: 0.44, span: 0.88, inner: true });
  o += poly(sub(tg, 0, 0.46, 1, 1), { fill: TAN.shade });
  o += poly(wall(1380, 620, 712, 1412, 618, 720), { fill: TAN.dark, ...ol(1.3) }) + windowOn(wall(1344, 624, 676, 1368, 622, 678), { sw: 1.2 });
  o += poly([1290, 588, 1428, 566, 1428, 590, 1282, 604], { fill: TAN.roof, ...ol(1.8) }) + poly(band(1282, 604, 1428, 590, 6, 7), { fill: TAN.roofShade, ...ol(1.3) });
  o += post(1300, 610, 706, 6, '#f1d3a0', '#cf9c70', 1.5) + post(1344, 606, 714, 7, '#f1d3a0', '#cf9c70', 1.5) + post(1396, 600, 722, 8, '#f1d3a0', '#cf9c70', 1.5);

  // livery stable
  const lv = wall(1410, 556, 722, 1514, 540, 742);
  o += poly(lv, { fill: '#dc9e68', ...ol(2) }) + qlines(lv, 9, { stroke: '#b0704c', 'stroke-width': 1 }, true);
  o += poly([1400, 552, 1518, 528, 1518, 546, 1400, 568], { fill: TAN.roof, ...ol(2) });
  o += signBoard([1420, 574, 1506, 562, 1506, 602, 1420, 612], ['LIVERY'], { sw: 1.8, fit: 0.58, inner: true });
  o += poly(wall(1424, 624, 724, 1502, 618, 740), { fill: '#3e2630', ...ol(1.8) });
  o += poly([1466, 728, 1466, 680, 1458, 662, 1452, 652, 1456, 644, 1470, 642, 1486, 662, 1498, 700, 1500, 736], { fill: '#b9522d', ...ol(1.6) })
    + poly([1470, 642, 1486, 662, 1498, 700, 1486, 690, 1474, 664], { fill: '#7d3423' }) + circle(1462, 652, 1.5, { fill: INK });
  o += poly([1416, 724, 1442, 630, 1450, 632, 1426, 726], { fill: '#f1d3a0', ...ol(1.5) });

  // general store
  const gs = wall(1510, 476, 744, 1670, 448, 776);
  o += poly(gs, { fill: TAN.lit, ...ol(2.4) }) + qlines(gs, 20, { stroke: TAN.side, 'stroke-width': 1 });
  o += poly(band(1502, 468, 1676, 438, 12, 14), { fill: CREAM.lit, ...ol(2.2) });
  o += signBoard([1520, 490, 1658, 466, 1658, 576, 1520, 586], ['GENERAL', 'STORE'], { sw: 2.2, fit: 0.72, inner: true });
  o += poly(sub(gs, 0, 0.5, 1, 1), { fill: TAN.shade });
  o += poly(wall(1574, 640, 752, 1612, 638, 760), { fill: TAN.dark, ...ol(1.6) });
  o += windowOn(wall(1524, 644, 716, 1558, 642, 720), { sw: 1.5 }) + windowOn(wall(1626, 640, 728, 1660, 638, 732), { sw: 1.5 });
  o += poly([1478, 596, 1672, 576, 1672, 604, 1468, 620], { fill: TAN.roof, ...ol(2.2) }) + poly(band(1468, 620, 1672, 604, 8, 9), { fill: TAN.roofShade, ...ol(1.6) });
  o += bracedPost(1486, 628, 742, 8, '#f1d3a0', '#cf9c70', 1.7, 10) + bracedPost(1556, 622, 754, 9, '#f1d3a0', '#cf9c70', 1.8, 12)
    + bracedPost(1634, 616, 770, 10, '#f1d3a0', '#cf9c70', 2, 13);
  o += barrel(1588, 752, 34, 46, '#c98048', '#8a4c34', '#3a2420', 1.6) + barrel(1512, 730, 26, 34, '#c98048', '#8a4c34', '#3a2420', 1.4);
  o += path('M1528 724C1522 708 1538 700 1546 708C1552 716 1550 724 1548 726Z', { fill: '#f1dcb4', ...ol(1.4) });
  return o;
}

/** The hotel in the right foreground. */
function hotel(): string {
  let o = '';
  o += poly([1668, 400, 1692, 420, 1692, 792, 1668, 780], { fill: CREAM.dark, ...ol(2.5) });
  // ground floor
  const w1 = wall(1690, 578, 792, 2010, 556, 822);
  o += poly(w1, { fill: CREAM.shade, ...ol(3) }) + qlines(w1, 12, { stroke: '#a47a60', 'stroke-width': 1.4 });
  o += windowOn(wall(1768, 638, 714, 1802, 636, 716), { sw: 2.2, frame: CREAM.lit, glass: CREAM.dark, bars: CREAM.lit });
  o += windowOn(wall(1830, 612, 718, 1878, 608, 722), { sw: 2.4, frame: CREAM.lit, glass: CREAM.dark, bars: CREAM.lit });
  o += poly(wall(1926, 604, 806, 1994, 598, 816), { fill: '#3e2a36', ...ol(2.6) });
  // upper floor
  const w2 = wall(1690, 428, 550, 2010, 348, 524);
  o += poly(w2, { fill: '#dab288', ...ol(3) }) + qlines(w2, 9, { stroke: '#b88c68', 'stroke-width': 1.4 });
  o += windowOn(sub(w2, 0.25, 0.2, 0.35, 0.72), { sw: 2, frame: CREAM.lit, glass: CREAM.dark, bars: CREAM.lit });
  o += poly(sub(w2, 0.44, 0.16, 0.56, 1), { fill: '#3e2a36', ...ol(2.2) });
  o += windowOn(sub(w2, 0.72, 0.14, 0.84, 0.7), { sw: 2.4, frame: CREAM.lit, glass: CREAM.dark, bars: CREAM.lit });
  o += person(1862, 566, 158, { hat: null, hair: '#5a3020', top: '#f6ead2', skirt: '#8a5a6c', face: true, arms: 2 });
  // false front
  const ff = [1738, 298, 2010, 150, 2010, 332, 1738, 394];
  o += poly(ff, { fill: CREAM.lit, ...ol(3) }) + qlines(ff, 10, { stroke: CREAM.side, 'stroke-width': 1.4 });
  o += poly([1726, 300, 2010, 146, 2010, 122, 1726, 280], { fill: CREAM.trim, ...ol(3) }) + poly([1716, 284, 2010, 124, 2010, 108, 1716, 270], { fill: CREAM.side, ...ol(3) });
  o += poly([1838, 216, 1900, 182, 1900, 156, 1838, 190], { fill: CREAM.trim, ...ol(3) }) + poly([1830, 192, 1908, 150, 1908, 138, 1830, 180], { fill: CREAM.side, ...ol(3) });
  o += poly([1742, 300, 1760, 290, 1760, 388, 1742, 392], { fill: CREAM.trim, ...ol(2.5) });
  o += signBoard(sub(ff, 0.1, 0.2, 0.97, 0.86), ['HOTEL'], { fill: 'none', stroke: 'none', fit: 0.74, span: 0.68, dots: true });
  // balcony roof, floor and rails
  o += poly(band(1660, 400, 2010, 316, 30, 36), { fill: CREAM.trim, ...ol(3) }) + poly(band(1660, 424, 2010, 344, 7, 9), { fill: CREAM.trimShade });
  o += bracedPost(1692, 430, 552, 15, CREAM.trim, CREAM.trimShade, 2.6, 22) + bracedPost(1802, 404, 548, 18, CREAM.trim, CREAM.trimShade, 2.8, 26)
    + bracedPost(1958, 366, 534, 24, CREAM.trim, CREAM.trimShade, 3, 32);
  o += railing(1690, 492, 2010, 452, 58, 74, 19, CREAM.trim, CREAM.trimShade, 2.6);
  o += poly(band(1672, 548, 2010, 520, 32, 40), { fill: CREAM.trim, ...ol(3) }) + poly(band(1672, 572, 2010, 550, 8, 10), { fill: CREAM.trimShade });
  o += bracedPost(1692, 582, 784, 16, CREAM.trim, CREAM.trimShade, 2.6, 22) + bracedPost(1802, 580, 800, 20, CREAM.trim, CREAM.trimShade, 2.8, 26)
    + bracedPost(1962, 572, 834, 27, CREAM.trim, CREAM.trimShade, 3.2, 34);
  o += lantern(1906, 566, 1.2, { lit: true, glass: '#f7b63c' });
  o += barrel(1736, 778, 64, 84, '#c98048', '#8a4c34', '#3a2420', 2.6) + crate(1822, 792, 70, 50, '#dcae76', '#a8744c', 2.4);
  return o;
}

/** Townsfolk, the wagon and the dog. */
function streetLife(): string {
  let o = '';
  const sh = '#a85f4a';
  o += castShadow(952, 676, 22, sh) + person(952, 676, 52, { top: '#5a4a5a', legs: '#3e3040', hat: '#3e2a2a' });
  o += castShadow(972, 706, 30, sh) + person(972, 706, 72, { hat: '#f1dcb4', hatWide: 0.8, top: '#f1dcb4', skirt: '#8a5468' });
  o += castShadow(1110, 668, 20, sh) + person(1110, 668, 46, { top: '#e9dcc0', legs: '#6a4a40', hat: '#6b4030' });
  o += castShadow(1072, 718, 38, sh) + person(1072, 718, 92, { top: '#f1e4c8', vest: '#4a3a44', legs: '#4a3a44', hat: '#3e2a2a', stance: 2 });
  o += wagon(1224, 742, 0.95);
  o += person(1334, 694, 62, { top: '#f1e4c8', legs: '#5a4a5a', hat: '#6b4030' }) + person(1354, 698, 60, { top: '#7f9cc0', legs: '#4a3a44', hat: null, hair: '#3a2420' });
  o += person(520, 752, 128, { top: '#8f9cc0', vest: '#3e3040', legs: '#3e3040', hat: '#5a3828', badge: true, stance: 1.5, face: true });
  o += castShadow(1386, 772, 54, sh) + person(1386, 772, 132, { hat: '#f1dcb4', top: '#ead8b8', skirt: '#5c4a5c', face: true });
  o += castShadow(1646, 772, 50, sh) + person(1646, 772, 130, { hat: '#f1dcb4', top: '#f1e4c8', skirt: '#8e4c66', face: true });
  // two men on the saloon porch
  o += line(92, 742, 270, 736, { stroke: INK, 'stroke-width': 17, 'stroke-linecap': 'round' }) + line(92, 742, 270, 736, { stroke: '#d9a56c', 'stroke-width': 11, 'stroke-linecap': 'round' });
  o += post(104, 744, 850, 16, '#d9a56c', '#a8704c', 2.6) + post(256, 740, 826, 15, '#d9a56c', '#a8704c', 2.6);
  o += person(150, 846, 206, { hat: '#edd09a', top: '#f1e4c8', vest: '#8a5a3c', legs: '#6a4636', boots: '#4a2c22', face: true, beard: '#5a3828', arms: 4 });
  o += person(346, 874, 238, { hat: '#d9b078', top: '#8f9cc0', vest: '#4a4050', legs: '#4a4050', boots: '#2e1c16', face: true, beard: '#4a2c22', stance: 1.5, badge: true });
  o += poly([1320, 868, 1480, 862, 1500, 872, 1340, 878], { fill: sh, opacity: 0.6 }) + dog(1396, 868, 0.9);
  return o;
}

/** Hitching rails and water troughs nearest the camera, and the saloon's corner post. */
function foreground(): string {
  let o = '';
  o += bracedPost(70, 512, 892, 28, RED.lit, RED.shade, 3.4, 44);
  o += poly([150, 1040, 470, 1010, 520, 1030, 210, 1062], { fill: '#a85f4a', opacity: 0.6 });
  o += hitchRail(182, 834, 404, 800, 206, 86, '#dcaa6c', '#a8744c', 3.6);
  o += trough([206, 908, 336, 878, 432, 888, 300, 924], 86, '#e3b274', '#b07a4e', '#4aa3d8', '#b8e0f0', 3.6);
  o += poly([1700, 1040, 1960, 1040, 2010, 1062, 1760, 1066], { fill: '#a85f4a', opacity: 0.6 });
  o += trough([1708, 888, 1768, 872, 1940, 904, 1896, 928], 90, '#e3b274', '#b07a4e', '#4aa3d8', '#b8e0f0', 3.6);
  o += hitchRail(1926, 836, 1718, 796, 212, 84, '#dcaa6c', '#a8744c', 3.6);
  for (const [x, y, h, s] of [[40, 962, 26, 1], [128, 936, 22, 2], [438, 968, 24, 3], [1690, 962, 24, 4], [1960, 1092, 34, 5], [1886, 1046, 22, 6], [12, 1010, 26, 7]] as const) {
    o += tuft(x, y, h, '#b98a3c', s, 6);
  }
  return o;
}

/** The town's name plate in the top-left corner. */
function townPlaque(): string {
  return paper(25, 22, 387, 56, { seed: 3, inner: 4 })
    + star(57, 50, 9) + text('DRY FORK', 76, 64, 31, { maxWidth: 176 })
    + circle(267, 50, 2.6, { fill: INK })
    + text('pop. 84', 282, 60, 18, { face: 'italicBold', maxWidth: 84 }) + star(387, 50, 9);
}

export function render(): string {
  return svgDoc([
    backdrop(),
    farTown(),
    stones(34, 760, 1300, 640, 760, 11, '#f2c690', '#c98a60', '#b0603c', 0.5),
    boardwalks(),
    leftRow(),
    rightRow(),
    saloon(),
    hotel(),
    stones(64, 420, 1700, 760, 1125, 7, '#f2c690', '#c98a60', '#b0603c'),
    poly([0, 1040, 150, 1010, 420, 1131, 0, 1131], { fill: STREET_SHADE, opacity: 0.35 }),
    streetLife(),
    riderBack(790, 1120, 1),
    foreground(),
    stones(9, 0, 2000, 1040, 1128, 23, '#f2c690', '#c98a60', '#b0603c', 2.2),
    townPlaque(),
    compass(),
  ]);
}
