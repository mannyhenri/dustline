// Duel: the stand-off in the street at sundown. Design: Same-art-direction-as-the-reference-exac4.png
import {
  EVENING, INK, PAPER, PAPER_LIGHT, RED, TURQUOISE_LIGHT, circle, dSmooth, ellipse, g, line, n, paper, path, poly, rect, ridge, skyBands, star, svgDoc, text,
} from '@dustline/render';
import { band, bracedPost, post, qlines, signBoard, stones, sub, wall } from './town.ts';

const P = EVENING;
const GROUND = '#f39a60', GROUND_LIT = '#fdbd74', SHADOW = '#5e3c46';
const DARK = '#2a1b17';
const WOOD = { lit: '#fcbd78', side: '#e39a5e', shade: '#a8644a', dark: '#553229', deep: '#3e2724' };
const COAT = { lit: '#cc773a', mid: '#ae652f', dark: '#2e1c18' };
const LEG = { lit: '#6c413f', shade: '#2a1b17' };

const ol = (w: number) => ({ stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' }) as const;
/** A straight-edged shape; `w` is its outline width (0 for none). */
const sh = (p: number[], fill: string, w = 0) => poly(p, w ? { fill, ...ol(w) } : { fill });
/** A smooth closed shape through the points. */
const cv = (p: number[], fill: string, w = 0) => path(dSmooth(p, true), w ? { fill, ...ol(w) } : { fill });
/** An open ink line. */
const ln = (d: string, w: number, stroke: string = INK) =>
  path(d, { fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

/** One heap of evening cloud: billows bulging between the points along its top, a flat base, and the
 * purple underside laid over its lower edge. */
function heap(top: number[], base: number[], under: number[][]): string {
  let d = `M${n(top[0]!)} ${n(top[1]!)}`;
  for (let i = 2; i < top.length; i += 2) {
    const x0 = top[i - 2]!, y0 = top[i - 1]!, x1 = top[i]!, y1 = top[i + 1]!;
    d += `Q${n((x0 + x1) / 2 + (y1 - y0) * 0.3)} ${n((y0 + y1) / 2 - (x1 - x0) * 0.3)} ${n(x1)} ${n(y1)}`;
  }
  for (let i = 0; i < base.length; i += 2) d += `L${n(base[i]!)} ${n(base[i + 1]!)}`;
  return path(d + 'Z', { fill: '#fbdcae' }) + under.map((u) => path(dSmooth(u, true), { fill: '#8c7084' })).join('');
}

/** Sky, setting sun, far ranges and the open ground. */
function backdrop(): string {
  let o = skyBands({ ...P, sky: ['#d25a36', '#ee6f39', '#fc9345', '#fdb852', '#fdcd67', '#fdcd67'] }, [110, 225, 326, 395, 480, 760]);
  o += circle(1262, 483, 67, { fill: '#feedb1' });
  o += clouds();
  // the far blue range with snow on its peak
  o += ridge([700, 474, 755, 459, 830, 445, 880, 436, 916, 428, 950, 440, 974, 449, 1029, 469, 1084, 457, 1130, 470, 1180, 484, 1242, 507, 1358, 512, 1420, 520, 2000, 520], 760, '#9ea2c5');
  o += sh([772, 458, 830, 444, 880, 434, 916, 428, 938, 438, 918, 436, 902, 448, 884, 440, 858, 452, 842, 448, 800, 462], '#f6efe6');
  o += sh([1180, 484, 1396, 484, 1352, 508, 1250, 507, 1212, 497], '#fd9e52');
  // the long mesa on the left
  o += sh([740, 520, 769, 511, 796, 503, 900, 500, 1000, 499, 1063, 498, 1072, 512, 1084, 530, 1110, 552, 1000, 556, 860, 548, 740, 542], '#f78882');
  o += sh([769, 511, 796, 503, 1063, 498, 1066, 504, 800, 509], '#fba48e');
  let clefts = '';
  for (const [x, w, d] of [[812, 9, 30], [846, 7, 36], [884, 10, 32], [925, 7, 38], [962, 9, 34], [1004, 7, 40], [1040, 9, 30]] as const) {
    clefts += `M${x} ${510 - (x - 800) * 0.02}l${w} 0l${-w * 0.3} ${d}l${-w * 0.9} ${-d * 0.2}Z`;
  }
  o += path(clefts, { fill: '#de6c72' });
  o += sh([700, 538, 800, 532, 900, 540, 1000, 546, 1110, 550, 1200, 566, 1330, 590, 1100, 580, 900, 566, 700, 566], '#b99bb0');
  o += sh([900, 546, 1060, 552, 1200, 572, 1330, 592, 1180, 584, 1040, 568, 930, 558], '#f58c7c');
  // the tall mesa on the right
  o += sh([1300, 536, 1331, 527, 1376, 507, 1396, 483, 1400, 457, 1417, 455, 1422, 464, 1444, 445, 1475, 445, 1496, 428, 1554, 429, 1564, 452, 1588, 457, 1592, 476, 1598, 449, 1616, 447, 1626, 490, 1660, 510, 1720, 530, 1720, 548, 1300, 548], '#fc907b');
  o += sh([1496, 428, 1554, 429, 1558, 437, 1500, 436], '#fdb096') + sh([1444, 445, 1475, 445, 1478, 452, 1446, 452], '#fdb096');
  o += path('M1400 457l12 0l-2 34l-12 12ZM1430 458l10 -8l2 46l-10 8ZM1478 448l12 -10l-2 52l-12 6ZM1516 436l10 0l2 58l-12 -4ZM1548 432l10 4l4 54l-10 2ZM1588 458l6 14l2 24l-10 -6ZM1606 450l8 0l6 40l-10 2Z', { fill: '#e2687a' });
  o += sh([1300, 536, 1376, 512, 1440, 500, 1520, 496, 1600, 498, 1660, 510, 1740, 534, 1740, 560, 1300, 560], '#f69b82');
  o += sh([1330, 530, 1420, 516, 1500, 520, 1600, 514, 1700, 532, 1620, 528, 1520, 532, 1420, 530], '#fbb294');
  // layered purple hills, each lower and darker
  o += ridge([700, 566, 860, 556, 1000, 566, 1120, 578, 1260, 566, 1330, 540, 1420, 530, 1560, 528, 1700, 534, 2000, 530], 760, '#948eb1');
  o += sh([1100, 596, 1260, 586, 1420, 592, 1540, 604, 1380, 606, 1240, 600], '#b3a3c0');
  o += ridge([700, 600, 900, 596, 1040, 610, 1200, 626, 1400, 616, 1560, 606, 1700, 612, 2000, 604], 760, '#8580ab');
  // the low mesa in the middle distance
  o += sh([1040, 662, 1070, 652, 1139, 635, 1230, 634, 1317, 637, 1358, 651, 1420, 664, 1440, 676, 1040, 676], '#fa957b');
  o += sh([1139, 635, 1317, 637, 1322, 643, 1142, 642], '#fdb096');
  o += path('M1150 642l10 0l-4 22l-10 4ZM1196 641l8 0l2 24l-12 2ZM1240 641l10 0l-2 24l-10 0ZM1286 642l8 0l6 22l-12 2Z', { fill: '#e2687a' });
  o += ridge([700, 664, 880, 660, 1040, 668, 1200, 676, 1360, 672, 1500, 664, 1700, 672, 2000, 664], 760, '#7d78a6');
  o += sh([1010, 692, 1160, 684, 1330, 688, 1480, 698, 1300, 702, 1120, 700], '#ec9c86');
  o += ridge([700, 704, 900, 700, 1100, 708, 1300, 712, 1500, 706, 1700, 712, 2000, 706], 760, '#8f7fa6');
  // a line of far trees on the horizon
  let trees = '';
  for (let i = 0; i < 14; i++) {
    const x = 1196 + i * 10, r = 5 + ((i * 7) % 4);
    trees += `M${x - r} 727Q${x - r} ${727 - r * 1.7} ${x} ${727 - r * 1.9}Q${x + r} ${727 - r * 1.7} ${x + r} 727Z`;
  }
  o += path(trees, { fill: '#6f5a69' });
  // open ground
  o += rect(0, 726, 2000, 410, { fill: GROUND });
  o += sh([380, 726, 2000, 726, 2000, 792, 1500, 800, 1100, 790, 700, 800, 380, 780], GROUND_LIT);
  o += path('M1040 812L1500 806L1520 812L1100 818ZM760 846L1180 840L1150 848L800 852ZM1420 850L1900 842L1880 850L1460 856ZM500 900L760 894L740 902ZM1200 930L1700 920L1680 930L1260 936ZM1500 1000L2000 990L2000 998L1540 1006Z', { fill: '#f8a868', opacity: 0.8 });
  o += path('M1100 760L1640 756L1600 764L1140 766ZM520 770L860 764L820 772Z', { fill: '#e99a5e', opacity: 0.7 });
  return o;
}

/** The evening clouds, each drawn where the design has it. */
function clouds(): string {
  // the long bank across the middle of the sky: faceted cream puffs over a ragged purple underside
  const bottom = [1935, 242, 1840, 241, 1700, 246, 1600, 252, 1590, 262, 1500, 262, 1400, 266, 1350, 268, 1330, 273, 1350, 281, 1300, 282, 1150, 282, 1050, 283,
    1110, 290, 1000, 292, 752, 292];
  let o = sh([750, 290, 780, 280, 800, 272, 830, 270, 840, 260, 838, 252, 848, 245, 866, 244, 870, 238, 866, 232, 885, 218, 905, 217, 915, 213, 925, 203, 960, 200,
    975, 193, 1000, 177, 1030, 176, 1055, 186, 1060, 192, 1085, 197, 1095, 208, 1112, 199, 1105, 182, 1120, 160, 1150, 142, 1170, 138, 1200, 135, 1225, 139, 1240, 128,
    1250, 117, 1275, 106, 1285, 97, 1320, 88, 1345, 87, 1385, 99, 1405, 115, 1410, 125, 1450, 126, 1470, 148, 1497, 180, 1520, 160, 1550, 150, 1580, 148, 1620, 155,
    1650, 170, 1665, 190, 1685, 197, 1720, 185, 1760, 185, 1800, 195, 1820, 215, 1850, 222, 1890, 224, 1935, 236, ...bottom], '#fbdcae');
  o += sh([752, 292, 800, 288, 870, 284, 940, 280, 900, 276, 868, 270, 890, 266, 940, 262, 1000, 263, 1060, 261, 1088, 262, 1078, 258, 1040, 256, 1010, 250, 1020, 246,
    1070, 240, 1100, 237, 1170, 237, 1182, 244, 1240, 244, 1272, 243, 1278, 238, 1235, 230, 1250, 225, 1300, 220, 1380, 218, 1390, 224, 1460, 226, 1500, 225, 1520, 214,
    1545, 202, 1600, 197, 1630, 202, 1650, 210, 1670, 222, 1700, 226, 1730, 222, 1760, 222, 1800, 228, 1850, 232, 1900, 236, ...bottom], '#8c7084');
  o += sh([1365, 182, 1385, 170, 1395, 160, 1420, 155, 1440, 152, 1460, 157, 1478, 175, 1470, 180, 1450, 183, 1430, 190, 1410, 190, 1400, 186], '#8c7084');
  o += sh([1576, 184, 1584, 186, 1590, 196, 1580, 194], '#8c7084');
  return o
  // the small cloud below it
    + heap([947, 369, 1025, 352, 1090, 336, 1142, 330, 1194, 340, 1259, 349, 1350, 366], [1350, 370, 947, 372],
      [[1012, 368, 1150, 360, 1300, 362, 1352, 368, 1250, 374, 1080, 374]]);
}

/** A tiny standing figure far down the street. */
function farMan(x: number, y: number, h: number, body: string, hat: string): string {
  const k = h / 100;
  const q = (px: number, py: number) => `${n(x + px * k)} ${n(y + py * k)}`;
  return path(`M${q(-9, 0)}L${q(-7, -48)}L${q(-12, -52)}L${q(-11, -78)}L${q(-4, -84)}L${q(5, -84)}L${q(11, -78)}L${q(12, -50)}L${q(8, -48)}L${q(9, 0)}L${q(2, 0)}L${q(0, -44)}L${q(-3, 0)}Z`, { fill: body })
    + ellipse(x, y - 91 * k, 6 * k, 7 * k, { fill: body })
    + path(`M${q(-13, -95)}L${q(13, -95)}L${q(7, -98)}L${q(6, -106)}L${q(-6, -106)}L${q(-7, -98)}Z`, { fill: hat });
}

/** Hazy buildings down the street and the water tower. */
function farTown(): string {
  const lit = '#f9ad6b', mid = '#e99463', shade = '#705d6b', dark = '#54444f', roof = '#fbc084';
  let o = '';
  // the dark building at the far left
  o += sh([738, 565, 810, 579, 810, 748, 738, 748], '#715766', 1.6);
  // side wall of the tall false-fronted store
  o += sh([823, 553, 866, 570, 866, 748, 823, 748], mid, 1.6) + sh([812, 578, 823, 574, 823, 748, 812, 748], '#b97f66', 1.4);
  o += path('M834 562L834 640M846 566L846 644M856 570L856 648', { fill: 'none', stroke: '#c0764c', 'stroke-width': 1.2 });
  o += sh([836, 544, 850, 544, 850, 562, 836, 558], shade, 1.2) + sh([812, 562, 826, 562, 826, 578, 812, 578], shade, 1.2);
  // its tall front
  o += sh([865, 527, 926, 545, 926, 748, 865, 748], lit, 2) + sh([905, 539, 926, 545, 926, 748, 905, 748], mid);
  o += sh([858, 520, 930, 540, 930, 552, 858, 531], roof, 1.8);
  o += path('M878 536L878 640M891 540L891 642M905 544L905 644M916 547L916 646', { fill: 'none', stroke: '#cf8450', 'stroke-width': 1.1 });
  o += sh([888, 584, 902, 587, 902, 622, 888, 620], '#fbd9a4', 1.2) + sh([891, 588, 899, 590, 899, 618, 891, 617], dark);
  // the building in shade beside it, with its lit end wall
  o += sh([923, 617, 1002, 617, 1002, 748, 923, 748], shade, 1.6) + sh([1002, 627, 1016, 618, 1029, 647, 1029, 748, 1002, 748], lit, 1.6);
  o += sh([948, 601, 966, 601, 966, 618, 948, 618], shade, 1.2) + sh([1010, 604, 1021, 604, 1021, 632, 1010, 624], shade, 1.2);
  o += rect(1010, 656, 9, 20, { fill: dark }) + rect(1010, 700, 9, 26, { fill: dark });
  // the small house
  o += sh([1029, 675, 1057, 663, 1057, 748, 1029, 748], shade, 1.4) + sh([1057, 663, 1094, 682, 1092, 748, 1057, 748], lit, 1.4);
  o += sh([1024, 678, 1057, 660, 1098, 682, 1094, 686, 1057, 668, 1028, 682], roof, 1.2);
  o += rect(1068, 706, 6, 22, { fill: dark }) + rect(1079, 706, 6, 22, { fill: dark });
  // porch shade and awnings
  o += sh([741, 640, 846, 660, 846, 748, 741, 748], '#6e5e6e', 0) + sh([846, 660, 987, 682, 987, 748, 846, 748], '#5e4e5a', 0);
  o += sh([741, 608, 827, 624, 846, 650, 846, 660, 741, 640], mid, 1.6);
  o += sh([827, 625, 923, 644, 987, 676, 987, 683, 880, 663, 846, 652], lit, 1.6) + sh([880, 663, 987, 683, 987, 688, 880, 668], '#c97a52');
  for (const [x, y] of [[782, 648], [827, 656], [880, 666], [913, 672], [943, 678], [974, 684]] as const) o += post(x, y, 748, 5, lit, mid, 1.1);
  for (const [x, y] of [[782, 648], [827, 656], [880, 666], [913, 672], [943, 678], [974, 684]] as const) o += ln(`M${x - 1} ${y + 14}L${x + 9} ${y + 1}`, 4.2) + ln(`M${x - 1} ${y + 14}L${x + 9} ${y + 1}`, 2.2, lit);
  o += path('M746 716L846 720M746 732L846 734M884 722L984 726M884 736L984 738', { fill: 'none', stroke: INK, 'stroke-width': 4 })
    + path('M746 716L846 720M746 732L846 734M884 722L984 726M884 736L984 738', { fill: 'none', stroke: lit, 'stroke-width': 2.4 });
  for (let x = 890; x < 980; x += 9) o += line(x, 724, x, 746, { stroke: lit, 'stroke-width': 1.6 });
  o += farMan(857, 752, 72, '#6e5464', '#c99064') + farMan(930, 748, 52, '#5a4250', '#4a3440');
  // street fences
  const fence = (x0: number, x1: number, y: number, h: number, posts: number[]) => {
    let f = '';
    for (const t of [0.3, 0.62]) f += rect(x0, y - h * (1 - t) - 2, x1 - x0, 4.5, { fill: lit, ...ol(1) });
    for (const x of posts) f += rect(x - 3, y - h, 6.5, h, { fill: lit, ...ol(1) }) + rect(x + 0.5, y - h + 1, 2.5, h - 2, { fill: mid });
    return f;
  };
  o += fence(1034, 1188, 748, 34, [1036, 1076, 1114, 1150, 1184]);
  o += fence(1190, 1320, 742, 16, [1212, 1250, 1290]);
  // right group: the barn, a shed and the water tower
  o += sh([1568, 630, 1643, 588, 1643, 748, 1568, 748], mid, 1.6);
  o += path('M1582 626L1582 746M1596 618L1596 746M1610 610L1610 746M1624 602L1624 746', { fill: 'none', stroke: '#c0764c', 'stroke-width': 1.1 });
  o += sh([1562, 628, 1646, 580, 1648, 590, 1564, 638], '#fbd9a4', 1.4);
  o += sh([1458, 684, 1489, 671, 1489, 746, 1458, 746], mid, 1.2) + sh([1452, 684, 1489, 668, 1493, 673, 1456, 689], roof, 1.1);
  o += tower();
  o += fence(1480, 1580, 746, 42, [1484, 1512, 1540, 1568]);
  o += sh([1605, 724, 1660, 722, 1660, 764, 1605, 764], WOOD.side, 2) + sh([1605, 724, 1660, 722, 1660, 730, 1605, 732], WOOD.lit, 1.6);
  o += farMan(1598, 758, 100, '#4a3340', '#3a2630') + farMan(1618, 726, 68, '#7a5a5c', '#4a3440') + farMan(1637, 726, 100, '#4a3340', '#3a2630');
  return o;
}

/** The water tower beyond the saloon: plank tank, conical roof, braced legs. */
function tower(): string {
  const leg = '#5a3c48';
  let o = '';
  o += ln('M1499 600L1484 744M1571 600L1586 744M1535 600L1535 744M1494 640L1576 640M1489 690L1581 690M1498 602L1576 640M1572 602L1494 640M1494 640L1581 690M1576 640L1489 690M1489 690L1586 744M1581 690L1484 744', 3.6, leg);
  o += sh([1490, 592, 1580, 592, 1580, 601, 1490, 601], '#b0705c', 1.4);
  o += sh([1499, 541, 1571, 541, 1571, 593, 1499, 593], '#7b6371', 1.6) + sh([1500, 542, 1516, 542, 1516, 592, 1500, 592], '#c9907a');
  o += path('M1511 542L1511 592M1523 542L1523 592M1535 542L1535 592M1548 542L1548 592M1560 542L1560 592', { fill: 'none', stroke: '#54444f', 'stroke-width': 1 });
  o += path('M1499 556L1571 556M1499 578L1571 578', { fill: 'none', stroke: leg, 'stroke-width': 1.8 });
  o += sh([1493, 542, 1533, 519, 1577, 542], '#f2b488', 1.6) + sh([1533, 519, 1577, 542, 1550, 542], '#b0707a');
  return o;
}

interface Bust {
  skin?: string; skinShade?: string; shirt: string; shirtShade?: string; vest?: string;
  /** Hat colour, or none for a bare head. */
  hat?: string; hatShade?: string; brim?: number; hair?: string;
  beard?: string; moustache?: string;
  /** -1 looks left, 1 looks right. */
  turn?: number;
  pose?: 'lean' | 'cross' | 'stand';
  /** A woman: hair in a bun, a fitted bodice in this colour over the blouse. */
  bodice?: string;
  lean?: number;
  sw?: number;
}

/** A spectator from the waist up, in the pose that the design gives them. `x,y` is the middle of the face;
 * `s` is canvas pixels per unit, the face being about 20 units tall. */
function bust(x: number, y: number, s: number, b: Bust, part: 'all' | 'body' | 'arms' = 'all'): string {
  const skin = b.skin ?? '#e0a274', skinShade = b.skinShade ?? '#b9744e';
  const t = b.turn ?? 0, w = (b.sw ?? 2.4) / s;
  const o1 = { stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
  const thin = { fill: 'none', stroke: INK, 'stroke-width': w * 0.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
  const shade = b.shirtShade ?? b.shirt;
  const p: string[] = [];
  const pose = b.pose ?? 'lean';
  // arms: the leaning ones rest on the porch rail, so they are drawn as their own part, over it
  let arms = '';
  if (pose === 'lean') {
    arms = path('M-20 19C-27 24 -30 36 -30 46C-30 52 -27 56 -22 57L0 58L1 50L-19 46L-15 26Z', { fill: b.shirt, ...o1 })
      + path('M-30 46C-30 52 -27 56 -22 57L0 58L0.5 54L-22 52Z', { fill: shade })
      + path('M20 19C27 24 30 36 30 46C30 52 27 56 22 57L4 56L3 48L19 46L15 26Z', { fill: b.shirt, ...o1 })
      + path('M-3 50C2 47 9 49 9 54C8 59 1 60 -3 57Z', { fill: skin, ...o1 }) + path('M0 52L6 53M0 55L6 56', thin);
    if (b.bodice) arms = g({ transform: 'scale(0.84 1)' }, arms);
  } else if (pose === 'cross') {
    arms = path('M-17 24C-23 32 -23 44 -19 52L12 55L16 46L-10 41Z', { fill: b.shirt, ...o1 })
      + path('M17 24C23 32 23 44 19 50L-12 48L-16 40L10 39Z', { fill: b.shirt, ...o1 })
      + path('M-16 40C-21 39 -23 45 -19 48L-12 48Z', { fill: skin, ...o1 }) + path('M12 55C18 56 20 50 16 46Z', { fill: skin, ...o1 });
  } else {
    arms = path('M-21 25C-25 40 -25 60 -24 78L-17 78L-16 40Z', { fill: shade, ...o1 }) + path('M21 25C25 40 25 60 24 78L17 78L16 40Z', { fill: b.shirt, ...o1 });
  }
  const place = { transform: `translate(${n(x)} ${n(y)}) rotate(${n(b.lean ?? 0)}) scale(${n(s)})` };
  if (part === 'arms') return pose === 'lean' ? g(place, arms) : '';
  // torso
  if (b.bodice) {
    p.push(path('M-6 13C-12 15 -16 18 -17 25L-14 48L-16 78L16 78L14 48L17 25C16 18 12 15 6 13Z', { fill: b.shirt, ...o1 }));
    p.push(path('M-10 20C-8 30 -5 33 0 34C5 33 8 30 10 20L13 30L12 50L14 78L-14 78L-12 50L-13 30Z', { fill: b.bodice, ...o1 }));
    p.push(path('M-4 13L0 22L4 13', thin));
  } else {
    p.push(path('M-7 13C-15 14 -20 17 -21 25L-22 78L22 78L21 25C20 17 15 14 7 13Z', { fill: b.shirt, ...o1 }));
    p.push(path(t >= 0 ? 'M-21 25C-20 17 -15 14 -9 13L-12 78L-22 78Z' : 'M21 25C20 17 15 14 9 13L12 78L22 78Z', { fill: shade }));
    if (b.vest) {
      p.push(path('M-7 13L-2 26L-2 78L-17 78L-16 22C-14 17 -11 14 -7 13Z', { fill: b.vest, ...o1 }));
      p.push(path('M7 13L2 26L2 78L17 78L16 22C14 17 11 14 7 13Z', { fill: b.vest, ...o1 }));
    } else {
      p.push(path('M0 22L0 78M-5 13L0 22L5 13', thin));
    }
  }
  if (part === 'all' || pose !== 'lean') p.push(arms);
  // neck and head
  p.push(path('M-4.5 6L-5 15L0 19L5 15L4.5 6Z', { fill: skinShade, ...o1 }));
  if (b.bodice && b.hair) p.push(cv([-t * 9 - 5, -6, -t * 13, -2, -t * 14, 5, -t * 9, 8, -t * 6, 2], b.hair, w));
  p.push(path(`M${-8.5 + t} -3C${-9 + t} 6 ${-5 + t * 2} 11 ${t * 2} 12C${5 + t * 2} 11 ${9 + t} 6 ${8.5 + t} -3C${8 + t} -11 ${-8 + t} -11 ${-8.5 + t} -3Z`, { fill: skin, ...o1 }));
  // the shaded side of the face, away from the sun
  p.push(path(t >= 0 ? `M${-8 + t} -3C${-8.5 + t} 5 ${-5 + t * 2} 10 ${t * 2 - 1} 11.5C${-4 + t} 7 ${-5 + t} 2 ${-5 + t} -5Z`
    : `M${8 + t} -3C${8.5 + t} 5 ${5 + t * 2} 10 ${t * 2 + 1} 11.5C${4 + t} 7 ${5 + t} 2 ${5 + t} -5Z`, { fill: skinShade }));
  const fx = t * 3;
  p.push(path(`M${fx - 5.4} -2.6L${fx - 1.6} -2M${fx + 1.6} -2L${fx + 5.4} -2.6`, { ...thin, 'stroke-width': w * 1.1 }));
  p.push(circle(fx - 3.4, -0.4, 0.9, { fill: INK }) + circle(fx + 3.4, -0.4, 0.9, { fill: INK }));
  p.push(path(`M${fx + t * 0.6} 0L${fx + t * 2.2} 4L${fx} 4.6`, thin));
  if (b.beard) {
    p.push(path(`M${-8 + t} 1C${-8 + t} 9 ${-4 + t * 2} 15 ${t * 2} 16C${4 + t * 2} 15 ${8 + t} 9 ${8 + t} 1C${5 + t} 4 ${3 + fx} 5 ${fx} 5C${-3 + fx} 5 ${-5 + t} 4 ${-8 + t} 1Z`, { fill: b.beard, ...o1 }));
    p.push(path(`M${fx - 2.4} 8.2L${fx + 2.4} 8.2`, thin));
  } else {
    p.push(path(`M${fx - 2} 8L${fx + 2} 8`, thin));
  }
  if (b.moustache) p.push(path(`M${fx - 5.5} 7.4C${fx - 3} 4.4 ${fx - 1} 4.6 ${fx} 5.6C${fx + 1} 4.6 ${fx + 3} 4.4 ${fx + 5.5} 7.4C${fx + 3} 6.8 ${fx + 1} 7 ${fx} 6.8C${fx - 1} 7 ${fx - 3} 6.8 ${fx - 5.5} 7.4Z`, { fill: b.moustache, stroke: b.moustache, 'stroke-width': w * 0.8, 'stroke-linejoin': 'round' }));
  // hair and hat
  if (b.hat) {
    const bw = 21 * (b.brim ?? 1), hs = b.hatShade ?? b.hat;
    if (b.hair) p.push(path(`M${-9 + t} -3L${-9.5 + t} 3L${-7 + t} 1L${-7 + t} -5ZM${9 + t} -3L${9.5 + t} 3L${7 + t} 1L${7 + t} -5Z`, { fill: b.hair }));
    p.push(path(`M${-bw} -6C${-bw * 0.6} -10 ${-bw * 0.3} -10.5 0 -10.5C${bw * 0.3} -10.5 ${bw * 0.6} -10 ${bw} -6C${bw * 0.6} -2.6 ${bw * 0.3} -3.4 0 -3.6C${-bw * 0.3} -3.4 ${-bw * 0.6} -2.6 ${-bw} -6Z`, { fill: b.hat, ...o1 }));
    p.push(path(`M${-bw * 0.9} -5.6C${-bw * 0.5} -3.2 ${bw * 0.5} -3.2 ${bw * 0.9} -5.6C${bw * 0.5} -5.4 ${-bw * 0.5} -5.4 ${-bw * 0.9} -5.6Z`, { fill: hs }));
    p.push(path('M-10 -8.5C-11.5 -17 -9.5 -23 -4.5 -22C-1.5 -20.4 1.5 -20.4 4.5 -22C9.5 -23 11.5 -17 10 -8.5C4 -6.8 -4 -6.8 -10 -8.5Z', { fill: b.hat, ...o1 }));
    p.push(path(t >= 0 ? 'M-10 -8.5C-11.5 -17 -9.5 -23 -4.5 -22C-7 -17 -6.4 -12 -5 -7.6Z' : 'M10 -8.5C11.5 -17 9.5 -23 4.5 -22C7 -17 6.4 -12 5 -7.6Z', { fill: hs }));
    p.push(path('M-10 -10.6C-4 -8.8 4 -8.8 10 -10.6', thin));
  } else if (b.hair) {
    p.push(path(`M${-9 + t} -1C${-11 + t} -12 ${-4 + t} -15 ${t} -14.6C${6 + t} -15 ${11 + t} -11 ${9 + t} -1C${7 + t} -6 ${3 + fx} -9.4 ${fx - 2} -8.4C${-5 + t} -8 ${-7.6 + t} -5 ${-9 + t} -1Z`, { fill: b.hair, ...o1 }));
  }
  return g(place, ...p);
}

/** The old man leaning out over the store rail; `arms` gives the part that lies over the rail. */
function oldMan(arms: boolean): string {
  const shirt = '#b0704a', shade = '#8a5238', skin = '#d99468', w = 3;
  if (arms) {
    return path('M74 374C66 384 62 410 64 436C64 446 68 452 76 456L122 480L132 458L92 436C92 420 94 400 96 384Z', { fill: shirt, ...ol(w) })
      + path('M64 436C64 446 68 452 76 456L122 480L126 472L80 448Z', { fill: shade })
      + ln('M92 436C88 432 84 430 80 430', 2)
      + cv([128, 456, 140, 452, 150, 460, 152, 474, 144, 486, 130, 482, 124, 470], skin, w)
      + ln('M134 462L146 466M132 470L146 474M134 478L144 481', 1.8);
  }
  let o = cv([14, 392, 30, 380, 46, 384, 50, 410, 44, 450, 14, 452], shade, w);
  o += path('M96 368C84 368 74 372 70 384C64 404 64 430 68 456L140 470L138 400C134 392 128 386 120 384Z', { fill: shirt, ...ol(w) });
  o += path('M84 370C74 374 70 384 66 410L68 456L84 458C80 430 80 400 90 376Z', { fill: shade });
  o += sh([110, 384, 124, 396, 122, 442, 108, 436], '#3e2624', 2.4) + sh([96, 368, 112, 372, 120, 386, 104, 384], '#c98458', 2.4);
  // head in three-quarter view, looking down the street
  o += sh([110, 350, 142, 352, 144, 360, 149, 368, 145, 371, 144, 380, 134, 384, 116, 384, 110, 370], skin, w);
  o += sh([134, 362, 144, 360, 149, 368, 145, 371, 140, 368], '#b87050');
  o += sh([98, 350, 113, 349, 114, 368, 106, 372, 99, 362], '#e6dccf', 2.4) + ln('M102 356L108 364M104 352L110 358', 1.2, '#9a8c80');
  o += sh([108, 360, 114, 364, 118, 372, 126, 376, 133, 375, 146, 377, 145, 384, 140, 392, 134, 394, 130, 398, 126, 394, 120, 393, 114, 386, 110, 378], '#e6d8c4', 2.2);
  o += path('M128 376C134 373 141 373 146 377C141 378 136 378 128 379Z', { fill: '#cfc0aa', ...ol(1.4) });
  o += ln('M120 384L124 392M128 384L130 394M136 383L136 393M141 382L140 390', 1.2, '#9a8c80');
  o += ln('M126 357L140 358', 2.6) + ln('M130 362L139 362', 1.4) + circle(135, 362, 1.6, { fill: INK }) + ln('M118 360L122 372', 1.2, '#b87050');
  o += path('M83 344C92 338 104 336 108 339L143 344C152 346 160 350 163 355C158 360 146 360 132 359C116 358 100 357 96 355C88 352 84 348 83 344Z', { fill: '#a8623c', ...ol(w) });
  o += path('M90 350C110 354 140 356 160 355C150 360 132 359 96 355Z', { fill: '#6a3826' });
  o += path('M106 340C106 332 107 328 110 325C116 321 122 325 126 323C134 321 140 324 142 329C144 334 144 340 143 345C130 347 116 345 106 340Z', { fill: '#a8623c', ...ol(w) });
  o += path('M134 323C140 324 142 329 143 345L136 346C138 338 138 330 134 323Z', { fill: '#6a3826' }) + ln('M107 336C118 341 132 342 143 341', 2);
  return o;
}

/** The woman beside him, hands on the rail. */
function storeWoman(arms: boolean): string {
  const blouse = '#f3d3a4', skin = '#f0b488', w = 2.6;
  if (arms) {
    return path('M162 428C154 440 148 458 150 470C152 476 158 478 164 480L198 504L206 494L172 466L176 440Z', { fill: blouse, ...ol(w) })
      + path('M150 470C152 476 158 478 164 480L198 504L201 500L166 474Z', { fill: '#d9a878' })
      + path('M210 430C216 440 216 460 214 476L210 494L202 492L204 470L204 440Z', { fill: blouse, ...ol(w) })
      + cv([196, 494, 206, 492, 214, 498, 212, 508, 200, 508], skin, w) + ln('M202 498L210 500M202 503L210 504', 1.6);
  }
  let o = sh([150, 500, 178, 508, 178, 580, 146, 590], '#5a4a74');
  o += circle(174, 391, 7, { fill: '#7a4630', ...ol(w) }) + sh([194, 408, 204, 410, 205, 426, 193, 426], '#cf8a64', 2);
  o += path('M186 420C174 420 164 424 160 432C154 446 150 460 150 470L164 478L172 480L210 488L214 440C216 432 214 426 208 422L199 430Z', { fill: blouse, ...ol(w) });
  o += path('M170 422L176 420L180 436L190 442L200 440L206 426L212 428L211 484L172 478Z', { fill: '#6a5a84', ...ol(2.2) }) + ln('M192 444L193 480', 1.4);
  o += path('M188 386C190 380 198 377 206 379C212 382 214 390 213 398C212 406 206 414 200 414C194 413 189 406 188 398Z', { fill: skin, ...ol(w) });
  o += path('M188 388C189 398 192 408 198 413C194 412 189 406 188 398Z', { fill: '#cf8a64' });
  o += path('M182 384C182 372 192 366 202 367C212 368 218 376 216 386C212 380 204 376 196 378C190 380 188 388 186 398C182 396 181 390 182 384Z', { fill: '#7a4630', ...ol(w) });
  o += ln('M197 390L202 390M207 391L211 391', 2) + circle(200, 394, 1.3, { fill: INK }) + circle(209, 395, 1.3, { fill: INK })
    + ln('M206 396L208 402L205 403M201 408L207 408', 1.5);
  return o;
}

/** A post leaning with the low camera: top and bottom middles and widths. */
function leanPost(x0: number, y0: number, w0: number, x1: number, y1: number, w1: number, sw: number): string {
  return sh([x0 - w0 / 2, y0, x0 + w0 / 2, y0, x1 + w1 / 2, y1, x1 - w1 / 2, y1], WOOD.lit, sw)
    + sh([x0 + w0 * 0.12, y0 + sw / 2, x0 + w0 / 2 - sw / 2, y0 + sw / 2, x1 + w1 / 2 - sw / 2, y1 - sw / 2, x1 + w1 * 0.12, y1 - sw / 2], WOOD.side);
}

/** The general store porch in the left foreground, with its onlookers. */
function store(): string {
  let o = '';
  // shaded porch interior
  o += sh([-10, 100, 356, 322, 356, 600, 230, 640, -10, 660], WOOD.deep);
  o += sh([-10, 150, 330, 350, 300, 420, 120, 330, -10, 300], WOOD.dark);
  // late light through the far end of the porch
  o += sh([262, 392, 350, 392, 350, 470, 300, 500, 262, 520], '#fba04e') + sh([262, 392, 350, 392, 350, 418, 262, 418], '#fdbd5c');
  // onlookers, far to near; those leaning on the rail get their arms after it is drawn
  const folk: [number, number, number, Bust][] = [
    [319, 456, 1.5, { hat: '#4a2a26', hatShade: '#2e1a18', shirt: '#7a5560', shirtShade: '#5a3c48', moustache: '#2e1c1a', skin: '#c9855a', skinShade: '#9a5c40', turn: 0.6, pose: 'stand', brim: 1.1, hair: '#2e1c1a', sw: 2.2 }],
    [280, 438, 1.7, { hat: '#4a2a26', hatShade: '#2e1a18', shirt: '#8a6672', shirtShade: '#6a4a58', moustache: '#2e1c1a', skin: '#cf8c5e', skinShade: '#9a5c40', turn: 0.5, pose: 'stand', brim: 1.15, hair: '#2e1c1a', sw: 2.4 }],
  ];
  for (const [x, y, k, b] of folk) o += bust(x, y, k, b, 'body');
  o += storeWoman(false) + oldMan(false);
  // railing: balusters, then the top rail
  for (const [x, wd, y0, y1] of [[12, 22, 462, 640], [86, 18, 482, 628], [118, 16, 490, 618], [150, 15, 498, 608], [180, 14, 506, 598], [206, 12, 514, 588], [224, 10, 520, 580]] as const) {
    o += sh([x - wd / 2, y0, x + wd / 2, y0 + 3, x + wd / 2 - 3, y1, x - wd / 2 - 3, y1 + 3], WOOD.lit, 3)
      + sh([x + wd * 0.1, y0 + 3, x + wd / 2 - 1.5, y0 + 4, x + wd / 2 - 4.5, y1 - 1, x + wd * 0.1 - 3, y1], WOOD.side);
  }
  o += sh([-10, 446, 68, 466, 232, 513, 232, 534, 68, 489, -10, 469], WOOD.lit, 3.5) + sh([-10, 461, 68, 481, 232, 527, 232, 534, 68, 489, -10, 469], WOOD.side);
  o += sh([250, 521, 296, 534, 296, 546, 250, 533], WOOD.lit, 3);
  o += storeWoman(true) + oldMan(true);
  o += sh([20, 632, 120, 610, 232, 566, 232, 578, 120, 624, 20, 648], WOOD.side, 3);
  // posts with their caps and braces
  o += ln('M222 290L243 334M290 304L262 340', 13) + ln('M222 290L243 334M290 304L262 340', 7, WOOD.side);
  o += leanPost(252, 300, 19, 239, 562, 17, 3.2) + sh([240, 344, 265, 350, 264, 360, 239, 354], WOOD.lit, 2.8);
  o += ln('M30 170L60 222M122 196L88 236', 20) + ln('M30 170L60 222M122 196L88 236', 12, WOOD.side);
  o += leanPost(74, 190, 25, 43, 636, 28, 4) + sh([56, 240, 92, 248, 91, 262, 55, 254], WOOD.lit, 3.4);
  o += sh([18, 626, 62, 626, 62, 648, 18, 648], WOOD.lit, 4);
  o += sh([-10, 644, 96, 640, 96, 656, -10, 660], WOOD.lit, 3.5) + sh([-10, 660, 96, 656, 110, 690, -10, 700], WOOD.shade, 3);
  // upper storey: plank wall, little balcony, roof edge
  o += sh([-10, -10, 150, -10, 300, 46, 300, 290, -10, 104], WOOD.lit, 3.5);
  o += sh([150, -10, 300, 46, 300, 290, 150, 200], WOOD.side);
  o += path('M24 -10L24 118M52 -10L52 134M84 -10L84 152M112 -10L112 168M140 -10L140 186M172 0L172 204M204 12L204 222M236 24L236 240M268 36L268 258', { fill: 'none', stroke: WOOD.dark, 'stroke-width': 3 });
  o += sh([94, -10, 101, -10, 101, 128, 94, 124], WOOD.deep) + sh([140, 56, 160, 64, 160, 172, 140, 164], WOOD.deep);
  // the upstairs window, mostly hidden behind the sign
  o += sh([166, 18, 296, 66, 296, 150, 166, 102], WOOD.shade, 2.4) + sh([166, 18, 296, 66, 296, 76, 166, 28], WOOD.deep);
  o += sh([166, 40, 296, 88, 296, 98, 166, 50], WOOD.lit, 2.4) + sh([226, 40, 236, 44, 236, 128, 226, 124], WOOD.lit, 2.4);
  o += sh([196, 30, 202, 32, 202, 112, 196, 110], WOOD.side) + sh([262, 54, 268, 56, 268, 136, 262, 134], WOOD.side);
  o += sh([-10, 14, 96, 50, 96, 104, -10, 62], WOOD.deep, 3);
  for (const x of [8, 34, 60, 84]) o += sh([x - 6, 10 + x * 0.34, x + 6, 14 + x * 0.34, x + 6, 62 + x * 0.42, x - 6, 58 + x * 0.42], WOOD.lit, 2.6);
  o += sh([-10, 6, 100, 44, 100, 58, -10, 20], WOOD.lit, 3) + sh([-10, 58, 142, 138, 142, 156, -10, 78], WOOD.lit, 3.2) + sh([-10, 70, 142, 150, 142, 156, -10, 78], WOOD.side);
  o += sh([288, 56, 300, 60, 300, 160, 288, 152], WOOD.lit, 3);
  o += sh([150, -10, 216, -10, 318, 46, 316, 62, 284, 50, 150, -2], WOOD.lit, 3.5) + sh([150, -6, 284, 44, 316, 56, 316, 62, 284, 50, 150, -2], WOOD.side);
  // the porch beam
  o += sh(band(-10, 112, 356, 320, 36, 27), WOOD.lit, 4) + sh(band(-10, 138, 356, 340, 10, 7), WOOD.side);
  // sign board hung on the front
  o += sh([176, 78, 350, 202, 342, 302, 170, 194], WOOD.deep);
  o += signBoard([167, 64, 343, 190, 336, 296, 161, 184], ['GENERAL', 'STORE'], { sw: 4.5, fit: 0.74, span: 0.84, inner: true, fill: '#fbd9a4' });
  return o;
}

/** The big barrel at the right edge of the screen. */
function bigBarrel(): string {
  let o = path('M1900 660C1886 700 1886 750 1902 790L2010 794L2010 648L1908 648Z', { fill: '#f6bd82', ...ol(4) });
  o += path('M1958 652C1952 700 1952 750 1960 792L2010 794L2010 648Z', { fill: '#b0683e' });
  o += path('M1930 650C1920 700 1920 750 1932 791M1958 650C1950 700 1950 750 1960 792M1986 650C1982 700 1982 750 1988 793', { fill: 'none', stroke: '#8a4c38', 'stroke-width': 2.4 });
  o += path('M1894 676Q1950 684 2010 680L2010 694Q1950 698 1890 690ZM1888 744Q1950 752 2010 748L2010 762Q1950 766 1892 758Z', { fill: '#c98a58', ...ol(2.6) });
  o += path('M1904 650Q1950 640 2010 642L2010 656Q1950 658 1904 660Z', { fill: '#fbd9a4', ...ol(3.4) });
  return o;
}

/** The lantern on its iron bracket at the saloon's corner. */
function saloonLantern(): string {
  let o = ln('M1724 372L1652 368M1724 408L1694 372', 5.5) + circle(1652, 366, 5, { fill: INK });
  o += ln('M1664 370L1664 384', 3);
  o += path('M1664 378C1656 380 1650 388 1647 396L1681 396C1678 388 1672 380 1664 378Z', { fill: DARK, ...ol(2.4) });
  o += sh([1644, 396, 1684, 396, 1684, 403, 1644, 403], DARK, 2.4);
  o += sh([1648, 403, 1680, 403, 1677, 438, 1651, 438], '#fbe2a0', 3.2) + sh([1654, 416, 1674, 416, 1672, 436, 1656, 436], '#fdf3c8');
  o += ln('M1664 403L1664 438', 2.4);
  o += sh([1647, 438, 1681, 438, 1678, 446, 1650, 446], DARK, 2.4) + sh([1657, 446, 1671, 446, 1669, 451, 1659, 451], DARK, 2);
  return o;
}

/** The saloon porch on the right, with its onlookers, lantern, barrel and crate. */
function saloon(): string {
  let o = '';
  o += sh([1636, 500, 2010, 336, 2010, 770, 1636, 742], WOOD.deep);
  o += sh([1780, 470, 2010, 380, 2010, 520, 1780, 560], WOOD.dark);
  // the far end of the porch is open: the hills show through
  o += sh([1657, 514, 1762, 470, 1762, 584, 1657, 606], '#948eb1') + sh([1657, 548, 1762, 520, 1762, 532, 1657, 558], '#f58c7c')
    + sh([1657, 572, 1762, 552, 1762, 584, 1657, 606], '#7d78a6') + sh([1724, 486, 1736, 481, 1736, 590, 1724, 592], WOOD.shade, 1.6);
  // onlookers, far to near; those leaning on the rail get their arms after it is drawn
  const dk = '#2e1c1a';
  const folk: [number, number, number, Bust][] = [
    [1712, 575, 0.85, { hat: '#3a2428', shirt: '#5a3c44', skin: '#b9774e', skinShade: '#8a5038', turn: -0.5, pose: 'stand', sw: 1.6 }],
    [1743, 563, 1.3, { hat: '#4a2c2a', hatShade: '#2e1c1c', shirt: '#8a6658', shirtShade: '#6a4a44', vest: '#b08a6a', moustache: dk, hair: dk, skin: '#c98558', skinShade: '#96583e', turn: -0.6, pose: 'lean', sw: 2 }],
    [1691, 576, 1.25, { hat: '#3e2428', hatShade: '#2a181c', shirt: '#6a4850', shirtShade: '#4a3038', vest: '#3e2830', moustache: dk, hair: dk, skin: '#c07c52', skinShade: '#8a5038', turn: -0.6, pose: 'lean', sw: 2 }],
    [1987, 452, 1.2, { hat: '#8a5a40', hatShade: '#5a3428', shirt: '#6a4850', skin: '#c98558', skinShade: '#96583e', turn: -0.6, pose: 'stand', sw: 2 }],
    [1971, 496, 1.5, { hat: '#5a3430', hatShade: '#3a2020', shirt: '#7a5048', shirtShade: '#5a3838', vest: '#4a2c30', moustache: dk, hair: dk, skin: '#c98558', skinShade: '#96583e', turn: -0.7, pose: 'lean', sw: 2.4 }],
    [1891, 493, 1.55, { shirt: '#c98a6a', shirtShade: '#a86a54', hair: '#7a4630', bodice: '#b97a5e', skin: '#f0b086', skinShade: '#cf8a62', turn: -0.7, pose: 'cross', sw: 2.4 }],
    [1815, 528, 1.5, { hat: '#e9b878', hatShade: '#b97a4c', shirt: '#f3d3a4', shirtShade: '#d9a878', vest: '#4a2e34', moustache: '#3a221c', hair: '#3a221c', skin: '#e3a070', skinShade: '#b9704a', turn: -0.7, pose: 'lean', brim: 1.1, sw: 2.6 }],
  ];
  for (const [x, y, k, b] of folk) o += bust(x, y, k, b, 'body');
  // floor edge, base boards, step and crate
  o += sh([1640, 712, 1905, 690, 2010, 690, 2010, 770, 1640, 764], WOOD.side, 3);
  o += sh([1640, 712, 1905, 690, 1905, 700, 1640, 722], WOOD.lit, 2.4);
  o += path('M1700 716L1700 764M1764 711L1764 764M1830 706L1830 764M1640 742L1905 730', { fill: 'none', stroke: WOOD.shade, 'stroke-width': 2 });
  o += sh([1805, 722, 1864, 716, 1864, 768, 1805, 768], '#8a5040', 2.8) + sh([1805, 722, 1864, 716, 1864, 726, 1805, 732], '#b06a4c', 2.2)
    + path('M1805 746L1864 742M1834 730L1834 768', { fill: 'none', stroke: INK, 'stroke-width': 1.8 });
  // railing
  for (let i = 0; i < 14; i++) {
    const x = 1672 + i * 17.6 + (i > 5 ? 6 : 0);
    if (Math.abs(x - 1768) < 10) continue;
    const y0 = 640 - (x - 1658) * 0.228, y1 = 703 - (x - 1658) * 0.083, bw = 6.5 + i * 0.25;
    o += sh([x - bw / 2, y0, x + bw / 2, y0, x + bw / 2, y1, x - bw / 2, y1], i % 3 === 1 ? WOOD.side : WOOD.lit, 2.2);
  }
  o += sh([1658, 699, 1912, 678, 1912, 688, 1658, 709], WOOD.lit, 2.6);
  o += sh([1656, 636, 2010, 556, 2010, 574, 1656, 650], WOOD.lit, 3) + sh([1656, 645, 2010, 568, 2010, 574, 1656, 650], WOOD.side);
  for (const [x, y, k, b] of folk) o += bust(x, y, k, b, 'arms');
  // posts
  o += bracedPost(1651, 498, 714, 12, WOOD.lit, WOOD.side, 2.4, 14) + bracedPost(1768, 450, 704, 16, WOOD.lit, WOOD.side, 2.8, 22)
    + bracedPost(1926, 386, 700, 25, WOOD.lit, WOOD.side, 3.4, 34);
  // upper wall, cornice, porch roof and sign
  const up = wall(1717, 330, 449, 2010, 148, 330);
  o += sh(up, '#b57a56', 3.2) + qlines(up, 9, { stroke: '#7a4a38', 'stroke-width': 2 }, true);
  o += sh(sub(up, 0, 0, 0.06, 1), '#8a5a44');
  o += sh([1703, 316, 2010, 126, 2010, 146, 1703, 334], WOOD.lit, 3.4) + sh([1708, 334, 2010, 148, 2010, 158, 1708, 344], WOOD.shade);
  o += sh(band(1624, 486, 2010, 318, 16, 34), WOOD.lit, 3.4) + sh(band(1624, 497, 2010, 342, 5, 10), WOOD.side);
  o += sh([1640, 504, 2010, 354, 2010, 372, 1640, 512], WOOD.shade, 2.4);
  o += sh([1766, 362, 1976, 250, 1980, 338, 1770, 436], WOOD.deep);
  o += signBoard([1759, 354, 1969, 242, 1973, 330, 1763, 428], ['SALOON'], { sw: 3.6, fit: 0.6, stars: true, inner: true, span: 0.6, fill: '#fbd9a4' });
  o += saloonLantern();
  o += bigBarrel();
  return o;
}

/** Silas Kett, waiting down the street, and his long shadow. */
function outlaw(): string {
  // his shadow runs toward the camera, the two legs merging into one long band
  let o = sh([1316, 776, 1250, 795, 1200, 808, 1120, 826, 1040, 832, 985, 845, 940, 855, 880, 862, 800, 880, 640, 915, 500, 942, 380, 972, 270, 1000, 262, 1030,
    360, 1005, 402, 994, 499, 975, 570, 975, 654, 959, 790, 935, 790, 925, 840, 912, 920, 900, 1000, 888, 1060, 884, 1102, 877, 1064, 876, 1180, 845, 1260, 815, 1350, 776], SHADOW);
  o += sh([1400, 776, 1300, 818, 1200, 845, 1100, 885, 1000, 908, 960, 912, 930, 935, 900, 945, 840, 960, 780, 996, 612, 1030, 560, 1060, 760, 1060, 830, 1020, 900, 1000, 960, 980,
    1000, 965, 1100, 935, 1190, 905, 1270, 880, 1290, 860, 1330, 850, 1400, 815, 1440, 776], SHADOW);
  const pants = '#5e3b33', pantsDk = '#3a241f', vest = '#4f322d', shirt = '#f9bf87', shirtDk = '#d29c71', skin = '#f99f6a', skinDk = '#b87959';
  // legs splayed wide from the hips, knees bent a little, in tall dark boots
  o += sh([1347, 652, 1372, 654, 1371, 674, 1360, 694, 1349, 726, 1327, 731, 1330, 712, 1337, 690], pants, 2.4);
  o += sh([1397, 652, 1372, 654, 1374, 674, 1388, 694, 1400, 729, 1421, 731, 1414, 712, 1406, 689], pants, 2.4);
  o += sh([1333, 702, 1346, 704, 1352, 712, 1349, 726, 1338, 728, 1330, 716], pantsDk) + sh([1406, 700, 1412, 712, 1418, 724, 1406, 726, 1402, 712], pantsDk);
  o += sh([1371, 674, 1376, 674, 1374, 682], pantsDk) + ln('M1350 662L1344 690M1394 662L1400 690', 1.4, pantsDk);
  o += sh([1327, 728, 1349, 726, 1348, 760, 1340, 762, 1327, 760], '#402821', 2.4) + sh([1400, 729, 1421, 730, 1421, 761, 1410, 762, 1401, 758], '#402821', 2.4);
  o += sh([1327, 758, 1342, 758, 1341, 772, 1312, 774, 1314, 766], '#6b3b2d', 2.2) + sh([1401, 757, 1421, 758, 1434, 766, 1435, 774, 1411, 773], '#6b3b2d', 2.2);
  o += sh([1312, 772, 1341, 771, 1341, 775, 1312, 775], '#2a1b17') + sh([1411, 771, 1435, 772, 1435, 775, 1411, 775], '#2a1b17');
  // shirt sleeves to the elbows, rolled cuffs, then bare forearms and hands held out from the holsters
  o += sh([1340, 584, 1348, 588, 1346, 628, 1341, 638, 1324, 636, 1328, 608], shirt, 2.4) + sh([1401, 583, 1396, 588, 1398, 628, 1402, 638, 1420, 636, 1414, 608], shirt, 2.4);
  o += sh([1342, 598, 1346, 600, 1344, 626, 1338, 628], shirtDk) + sh([1405, 590, 1410, 600, 1416, 632, 1406, 632], shirtDk);
  o += sh([1324, 628, 1345, 629, 1345, 639, 1325, 640, 1322, 634], '#fbd4a0', 2) + sh([1397, 628, 1420, 628, 1422, 634, 1420, 640, 1398, 639], '#fbd4a0', 2);
  o += sh([1326, 640, 1342, 640, 1338, 656, 1334, 666, 1335, 678, 1331, 683, 1324, 682, 1321, 672, 1323, 662], skin, 2);
  o += sh([1401, 640, 1419, 640, 1421, 662, 1422, 672, 1419, 682, 1412, 683, 1408, 678, 1409, 666, 1405, 656], skin, 2);
  o += ln('M1325 676L1327 682M1329 677L1331 683M1418 676L1416 682M1414 677L1412 683', 1.2) + sh([1336, 645, 1340, 642, 1336, 660], skinDk) + sh([1405, 645, 1402, 642, 1408, 660], skinDk);
  // vest over the shirt, its points showing the shirt beneath, red bandana knotted at the throat
  o += sh([1346, 584, 1360, 580, 1366, 590, 1378, 590, 1384, 580, 1397, 584, 1397, 643, 1384, 640, 1372, 632, 1360, 640, 1347, 643], vest, 2.4);
  o += sh([1360, 632, 1366, 630, 1372, 632, 1378, 630, 1384, 640, 1372, 636, 1360, 640], shirt) + sh([1346, 588, 1352, 586, 1352, 640, 1347, 642], '#2e1c1a');
  o += ln('M1372 596L1372 632', 1.2, '#2e1c1a') + circle(1368, 604, 1, { fill: '#a07050' }) + circle(1368, 614, 1, { fill: '#a07050' }) + circle(1368, 624, 1, { fill: '#a07050' });
  o += sh([1355, 576, 1384, 576, 1378, 592, 1366, 605, 1358, 592], '#b64942', 1.8) + sh([1360, 586, 1376, 586, 1366, 597], '#8e3430');
  // gun belt with its big buckle, the holsters hanging at both hips
  o += sh([1347, 642, 1397, 643, 1398, 654, 1347, 653], '#724026', 2) + sh([1362, 643, 1373, 643, 1373, 653, 1362, 653], '#e9c070', 1.6) + rect(1365, 646, 5, 4, { fill: '#724026' });
  o += sh([1337, 650, 1346, 649, 1346, 683, 1339, 686], '#885c3b', 1.8) + sh([1404, 652, 1395, 651, 1395, 683, 1402, 685], '#885c3b', 1.8);
  o += sh([1339, 646, 1346, 645, 1346, 652, 1339, 652], '#4d2f21') + sh([1396, 648, 1404, 648, 1404, 654, 1396, 654], '#4d2f21');
  // head, black beard and moustache, hat
  o += path('M1356 560C1356 572 1360 580 1368 581C1376 580 1381 572 1381 560Z', { fill: skin, ...ol(1.8) });
  o += path('M1356 568C1357 577 1361 584 1368 586C1375 584 1380 577 1381 568L1378 570C1376 574 1373 575 1368 575C1363 575 1360 574 1358 570Z', { fill: '#22150e' });
  o += path('M1361 572C1364 569 1372 569 1375 572L1373 574C1370 572 1366 572 1363 574Z', { fill: '#22150e' }) + ln('M1368 564L1367 569L1369 570', 1, '#b87959');
  o += path('M1354 559L1353 572L1358 566ZM1383 559L1384 572L1379 566Z', { fill: '#22150e' }) + ln('M1361 564L1365 564M1371 564L1375 564', 1.6);
  o += path('M1338 553C1344 548 1356 551 1368 551C1380 551 1390 547 1394 551C1392 558 1382 561 1366 561C1352 561 1342 560 1338 553Z', { fill: '#58362f', ...ol(1.8) });
  o += path('M1355 552C1354 542 1357 535 1362 536C1366 539 1370 539 1375 535C1380 535 1381 544 1379 552Z', { fill: '#58362f', ...ol(1.8) }) + ln('M1356 549L1379 549', 1.6, '#2e1c1a');
  return o;
}

/** The player, close to the camera with his back to us, hand poised over the holster. */
function player(): string {
  let o = '';
  const lit = COAT.lit, dk = COAT.dark, boot = '#964a2f', bootLit = '#a85d3a', hol = '#8e4229', cream = '#f0c890';
  const dark = (list: number[][]) => path(list.map((f) => `M${f.join(' ')}Z`).join(''), { fill: dk });
  // his shadow, thrown left along the ground from both boots
  o += sh([272, 1004, 250, 1040, 150, 1062, 0, 1110, 0, 1045, 120, 1025], SHADOW);

  // left boot and leg; the leg is mostly in the coat's shadow
  o += sh([226, 960, 253, 979, 263, 999, 261, 1031, 222, 1038, 226, 1019], DARK, 4);
  o += sh([169, 957, 226, 960, 226, 1019, 219, 1038, 155, 1038, 162, 999], boot, 5);
  o += sh([160, 1012, 222, 1010, 219, 1038, 155, 1038], bootLit, 3);
  o += sh([236, 760, 367, 787, 337, 851, 305, 886, 300, 910, 278, 925, 253, 962, 160, 952, 170, 905, 192, 871, 197, 841, 217, 816, 229, 771], DARK, 5);
  o += sh([236, 799, 298, 782, 300, 910, 278, 925, 253, 960, 164, 950, 172, 905, 194, 871, 199, 841, 219, 816], LEG.lit);
  o += dark([[211, 905, 251, 880, 270, 895, 280, 917, 243, 905], [199, 841, 216, 843, 201, 871], [258, 800, 296, 786, 297, 800]]);

  // right boot with its heel, then the leg with its creases
  o += sh([682, 950, 790, 930, 800, 958, 830, 969, 850, 989, 845, 1004, 801, 1011, 751, 1001, 749, 1014, 680, 1016, 682, 989], boot, 5);
  o += sh([751, 988, 801, 996, 847, 992, 845, 1004, 801, 1011, 751, 1001], DARK);
  o += sh([682, 991, 749, 986, 749, 1014, 680, 1016], bootLit, 3);
  o += sh([786, 940, 806, 962, 790, 954], DARK);
  o += sh([600, 440, 675, 434, 677, 457, 696, 486, 700, 520, 690, 560, 600, 566, 590, 540, 610, 480], DARK);
  o += sh([604, 522, 624, 528, 660, 545, 677, 600, 703, 664, 718, 688, 742, 699, 753, 784, 770, 827, 768, 854, 786, 902, 801, 958, 670, 960, 663, 923, 648, 904, 655, 862,
    639, 827, 626, 779, 631, 755, 611, 736, 611, 705, 624, 692, 622, 661, 637, 648, 589, 587, 594, 563], LEG.lit, 5);
  o += dark([
    [702, 702, 664, 713, 640, 735, 631, 755, 642, 752, 668, 728, 700, 712],
    [727, 755, 745, 772, 753, 784, 760, 800, 742, 790],
    [731, 819, 752, 832, 769, 852, 748, 842],
    [672, 814, 664, 836, 659, 858, 669, 840],
    [674, 902, 684, 876, 722, 865, 758, 878, 775, 892, 740, 886, 705, 888, 690, 895],
    [664, 935, 690, 930, 716, 918, 760, 916, 790, 930, 760, 925, 720, 928, 692, 942, 672, 956],
    [604, 522, 624, 528, 618, 560, 604, 580, 589, 587, 594, 563],
  ]);

  // gun belt, the revolver's grip, and the tooled holster with its buckled strap
  o += sh([627, 450, 648, 454, 642, 477, 619, 471], hol, 3);
  o += sh([621, 500, 662, 500, 675, 512, 683, 538, 659, 541, 636, 527, 621, 518], DARK);
  o += sh([668, 568, 683, 560, 718, 557, 729, 565, 741, 603, 747, 635, 752, 681, 748, 696, 741, 699, 718, 688, 703, 664, 677, 600, 659, 553], hol, 5);
  o += sh([718, 559, 728, 567, 739, 603, 745, 635, 750, 681, 746, 694, 741, 696, 737, 650, 728, 600], '#693324');
  o += ln('M680 566L719 677M712 672L749 682', 2.6) + ln('M690 566L728 676', 1.4, '#693324');
  o += sh([661, 547, 677, 543, 680, 559, 668, 568, 662, 559], cream, 3) + sh([666, 551, 674, 549, 675, 558, 669, 562], '#c37447');
  o += sh([678, 544, 715, 541, 718, 557, 683, 560], cream, 3) + sh([687, 546, 708, 545, 708, 549, 688, 550], DARK);
  o += path('M642 469C655 468 670 478 680 489C690 500 697 518 699 537L683 538C682 525 680 516 675 512C668 503 655 500 640 503Z', { fill: '#c37447', ...ol(4) });
  o += ln('M648 474C661 475 674 485 684 499', 3, '#f3d09a') + circle(687, 509, 1.6, { fill: INK }) + circle(691, 522, 1.6, { fill: INK });
  o += ellipse(639, 486, 8, 17, { fill: '#c37447', ...ol(4), transform: 'rotate(-8 639 486)' }) + ln('M634 474C630 482 631 494 636 500', 3, '#f3d09a');
  o += ln('M691 626L717 620', 2.2) + sh([738, 603, 744, 606, 745, 623, 741, 625], cream, 2.2);
  o += sh([716, 598, 738, 596, 742, 620, 722, 625], cream, 3.5) + sh([721, 603, 734, 602, 737, 617, 724, 619], hol, 2);

  // the duster: its dark lining and underside first, then the lit cloth
  o += sh([616, 420, 616, 458, 605, 535, 594, 563, 589, 587, 637, 648, 622, 661, 624, 692, 614, 696, 589, 658, 549, 664, 545, 690, 541, 740, 532, 766, 507, 785, 503, 822, 490, 828,
    440, 600, 560, 430], dk, 5);
  o += sh([23, 740, 35, 754, 60, 773, 90, 788, 94, 786, 110, 761, 136, 754, 158, 754, 174, 767, 191, 776, 218, 776, 229, 771, 234, 752, 300, 760, 367, 787, 368, 783, 402, 793,
    440, 803, 479, 822, 490, 828, 510, 700, 517, 566, 398, 643, 327, 730, 272, 705, 221, 700, 199, 689, 183, 686, 150, 689, 101, 700, 49, 724], dk, 6);
  const coat = [542, 150, 499, 169, 472, 179, 449, 189, 439, 222, 432, 224, 422, 238, 401, 251, 375, 291, 354, 310, 349, 319, 349, 401, 341, 408, 341, 420, 349, 430, 332, 452,
    302, 531, 249, 561, 202, 585, 150, 614, 101, 648, 68, 678, 44, 708, 23, 740, 28, 741, 49, 724, 101, 700, 150, 689, 183, 686, 199, 689, 221, 700, 272, 705, 327, 730,
    349, 702, 398, 643, 517, 566, 448, 646, 377, 764, 490, 824, 500, 821, 505, 758, 524, 689, 547, 643, 586, 547, 614, 458, 616, 420, 655, 417, 630, 343, 612, 310, 640, 250,
    700, 168, 696, 160, 672, 152, 652, 147, 640, 138, 620, 130, 600, 126, 560, 130];
  o += sh(coat, lit, 6);
  // fold shadows, each where the design has it
  o += dark([
    [420, 281, 430, 313, 384, 332, 396, 360, 365, 351, 352, 395, 349, 401, 349, 432, 434, 386, 434, 367, 446, 348, 440, 300, 439, 281],
    [450, 196, 453, 240, 449, 272, 439, 281, 441, 255, 446, 225],
    [466, 203, 458, 228, 449, 250, 455, 225],
    [496, 204, 476, 236, 451, 264, 470, 232],
    [546, 169, 520, 205, 500, 236, 478, 280, 461, 320, 458, 329, 465, 318, 483, 280, 504, 238, 524, 205],
    [590, 189, 575, 220, 568, 242, 553, 268, 560, 240, 570, 215],
    [551, 300, 588, 244, 606, 216, 611, 217, 595, 232, 589, 257, 597, 290, 600, 267, 610, 255, 612, 310, 627, 333, 630, 343, 654, 417, 640, 440, 617, 440, 613, 400, 597, 372,
      583, 366, 567, 372, 585, 328, 563, 314],
    [435, 381, 475, 367, 513, 363, 562, 371, 567, 372, 562, 379, 535, 376, 500, 372, 475, 375, 440, 390],
    [522, 376, 535, 376, 499, 432, 431, 503, 296, 564, 345, 515, 434, 460, 479, 436],
    [458, 381, 447, 398, 435, 410, 449, 392],
    [418, 427, 390, 462, 365, 493, 318, 522, 372, 488, 386, 478, 400, 455],
    [613, 400, 593, 438, 566, 490, 530, 542, 446, 590, 500, 514, 543, 478, 563, 438],
    [343, 595, 300, 628, 221, 698, 204, 685, 249, 643],
  ]);
  // collar seam
  o += ln('M542 151C552 146 562 143 572 142L592 142L616 147L652 148', 4) + ln('M556 160L568 151', 2.4);
  // the half-belt across the back, with its two studs, and the tab at its end
  o += sh([456, 332, 475, 322, 499, 315, 530, 312, 563, 314, 585, 328, 567, 371, 562, 371, 513, 363, 475, 367, 435, 381], lit, 5);
  o += sh([456, 332, 475, 322, 499, 315, 530, 312, 563, 314, 566, 319, 530, 318, 500, 321, 478, 328, 460, 338], dk);
  o += ellipse(471, 349, 9, 7, { fill: '#f0b888', ...ol(3.5) }) + ellipse(551, 343, 9, 8, { fill: '#f0b888', ...ol(3.5) });
  o += sh([593, 339, 607, 343, 606, 371, 583, 364], lit, 3);

  // the dark mouth of the cuff, the bare forearm and the hand held open over the gun
  o += sh([655, 417, 676, 395, 703, 390, 744, 399, 747, 404, 737, 417, 716, 406, 698, 411, 690, 425, 676, 432], dk);
  o += sh([699, 412, 742, 408, 752, 440, 766, 480, 768, 500, 762, 527, 753, 560, 745, 562, 741, 553, 748, 520, 752, 502, 744, 515, 733, 546, 727, 548, 724, 540, 735, 505, 738, 492,
    726, 516, 716, 526, 711, 519, 724, 497, 728, 486, 722, 470, 708, 440], '#f6ae7c', 4.5);
  o += ln('M738 492L742 478M752 502L756 486', 2.4);
  // right arm: the sleeve with its seams, strap and stud
  o += sh([606, 216, 612, 188, 632, 173, 658, 168, 690, 166, 700, 170, 710, 200, 704, 238, 701, 262, 711, 290, 714, 323, 724, 330, 729, 338, 734, 361, 744, 397, 747, 404,
    703, 390, 678, 394, 658, 412, 654, 417, 630, 343, 612, 310, 612, 257], lit, 5.5);
  o += dark([
    [606, 216, 610, 195, 620, 180, 636, 171, 658, 168, 680, 175, 660, 176, 640, 182, 628, 190, 616, 205],
    [616, 206, 627, 197, 639, 192, 629, 198],
    [688, 175, 697, 170, 710, 200, 704, 238, 698, 205],
    [648, 235, 668, 240, 672, 250, 698, 272, 692, 275, 668, 258, 655, 245],
    [683, 239, 703, 240, 701, 262, 696, 274, 690, 252],
    [654, 221, 666, 223, 676, 231, 664, 228],
    [671, 306, 690, 310, 714, 323, 696, 319],
    [679, 350, 701, 343, 728, 353, 722, 356, 701, 349, 682, 353],
  ]);
  o += ln('M654 361C648 345 646 322 656 314C668 308 690 312 711 323', 3.5);
  o += circle(662, 378, 6.5, { fill: '#f0b888', ...ol(3.2) });

  // hair, ear, neck and the hat
  o += sh([556, 112, 545, 128, 536, 138, 547, 138, 544, 148, 562, 131, 600, 127, 622, 131, 642, 139, 654, 147, 674, 153, 698, 162, 702, 137, 690, 110], DARK);
  o += sh([654, 142, 672, 144, 668, 149, 656, 146], '#c9785a') + sh([678, 116, 684, 115, 680, 130, 675, 142, 673, 132], '#e8956a');
  o += path('M508 80C510 70 518 64 540 58C552 57 564 60 582 66L688 71C700 69 725 71 740 76C752 80 758 90 760 100C760 108 756 114 750 118C744 124 738 127 730 130C720 134 710 136 700 137L688 138L560 116C548 113 538 110 530 106C520 100 514 96 512 90Z', { fill: DARK, ...ol(5.5) });
  o += path('M514 82C516 72 524 66 540 61C552 60 564 63 582 69L680 77C700 73 725 74 748 86C725 80 700 80 680 82C650 86 620 90 600 93C585 96 572 96 560 96C548 96 538 94 530 92C522 90 516 86 514 82Z', { fill: '#a0502f' });
  o += path('M580 75C584 58 589 42 594 29L610 24L632 27L652 23L662 24L684 41L688 71C660 77 620 79 580 75Z', { fill: '#96492d', ...ol(5.5) });
  o += sh([664, 38, 684, 42, 687, 71, 674, 72, 673, 58, 664, 46], DARK) + sh([611, 31, 620, 28, 632, 28, 620, 34], DARK);
  o += ln('M586 67C594 65 602 65 610 65C622 65 632 67 640 69C648 71 654 73 660 75', 2.6);
  return o;
}

/** A flat slab of rock lying in the street: lit top, a dark purple face toward us and its shadow puddle. */
function slab(x: number, y: number, w: number, h: number): string {
  const ow = w > 120 ? 2.6 : w > 60 ? 1.8 : 1.2;
  return sh([x - w * 0.06, y, x + w * 1.12, y - h * 0.06, x + w * 1.02, y + h * 0.16, x + w * 0.1, y + h * 0.14], SHADOW)
    + sh([x, y, x + w * 0.1, y - h * 0.45, x + w * 0.26, y - h * 0.86, x + w * 0.5, y - h, x + w * 0.74, y - h * 0.82, x + w * 0.9, y - h * 0.34, x + w, y], '#f9b47c', ow)
    + sh([x + w * 0.56, y - h * 0.62, x + w * 0.74, y - h * 0.82, x + w * 0.9, y - h * 0.34, x + w, y, x + w * 0.3, y, x + w * 0.42, y - h * 0.2, x + w * 0.5, y - h * 0.42], '#6a4450')
    + sh([x - w * 0.12, y, x - w * 0.04, y - h * 0.3, x + w * 0.06, y - h * 0.22, x + w * 0.1, y], '#6a4450');
}

/** Every rock the design shows in the street, placed by hand, nearest last. */
function streetRocks(): string {
  const list = [
    [800, 836, 80, 12], [1210, 820, 40, 8], [1820, 830, 50, 10], [1660, 850, 80, 18], [380, 845, 60, 10], [1500, 862, 50, 8], [470, 858, 50, 8],
    [150, 862, 40, 10], [60, 862, 100, 28], [330, 890, 60, 12], [1340, 903, 100, 20], [1720, 898, 170, 40], [440, 925, 110, 22], [1580, 925, 60, 10],
    [1630, 935, 50, 8], [1840, 940, 50, 8], [1470, 955, 180, 40], [500, 958, 50, 8], [1660, 960, 60, 12], [20, 962, 90, 12], [0, 995, 40, 8],
    [600, 1000, 60, 8], [1080, 1003, 60, 8], [1500, 1003, 30, 8], [1240, 1005, 90, 20], [1880, 1040, 60, 10], [1530, 1068, 60, 16],
    [1630, 1070, 240, 60], [1820, 1095, 100, 12], [100, 1105, 150, 20],
  ];
  return list.map(([x, y, w, h]) => slab(x!, y!, w!, h!)).join('');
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
    + rect(415, 1070, 1170, 26, { fill: PAPER, stroke: INK, 'stroke-width': 2.6 })
    + rect(970, 1072, 87, 22, { fill: TURQUOISE_LIGHT }) + line(1013, 1072, 1013, 1094, { stroke: '#2f9a90', 'stroke-width': 1.4 });
}

export function render(): string {
  const st = ['#f9b47c', '#b9705c', '#5e3c46'] as const;
  return svgDoc([
    backdrop(),
    farTown(),
    stones(40, 380, 2000, 770, 900, 5, st[0], st[1], st[2], 0.9),
    stones(26, 0, 2000, 880, 1125, 8, st[0], st[1], st[2], 0.7),
    streetRocks(),
    outlaw(),
    saloon(),
    store(),
    player(),
    wantedCard(),
    drawBar(),
    rect(5, 5, 1990, 1121, { fill: 'none', stroke: RED, 'stroke-width': 3 }),
  ]);
}
