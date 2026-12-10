// Town by night: lamplight on the main street. Design: Same-art-direction-as-the-reference-exac3.png
import {
  NIGHT, RIDER_EVENING, circle, compass, dSmooth, ellipse, n, horsePanel, line, logoPlaque, objectiveCard, path, poly, rect, riderBack,
  rng, skyBands, star, svgDoc,
} from '@dustline/render';
import type { SkyPalette } from '@dustline/render';
import { qlines, signBoard, sub } from './town.ts';

const NK = '#12142e';
const P: SkyPalette = { ...NIGHT, sky: ['#1a2361', '#1d2f7c', '#22419f', '#2e63d2', '#2d5fd4', '#2b57c4'] };
const AMBER = '#f4a839', AMBER_LIT = '#fcd357', AMBER_DEEP = '#d9862e';
const STREET = '#444c8b', WALK = '#52548f', WALK_SHADE = '#2c2f62';
const SIL = '#17151f';

const ol = (w: number) => ({ stroke: NK, 'stroke-width': w, 'stroke-linejoin': 'round' }) as const;

/** A closed smooth blob through the points. */
const blob = (p: number[], fill: string, a: Record<string, string | number> = {}) => path(dSmooth(p, true), { fill, ...a });

/** A far pine as a flat silhouette: three ragged tiers. `x,y` is the foot. */
function firSil(x: number, y: number, h: number, fill: string): string {
  const w = h * 0.2;
  const p = [x, y - h, x + w * 0.6, y - h * 0.68, x + w * 0.3, y - h * 0.68, x + w * 1.1, y - h * 0.4, x + w * 0.5, y - h * 0.4, x + w * 1.6, y - h * 0.1,
    x + w * 0.25, y - h * 0.1, x + w * 0.25, y, x - w * 0.25, y, x - w * 0.25, y - h * 0.1, x - w * 1.6, y - h * 0.1, x - w * 0.5, y - h * 0.4,
    x - w * 1.1, y - h * 0.4, x - w * 0.3, y - h * 0.68, x - w * 0.6, y - h * 0.68];
  return poly(p, { fill });
}

/** Sky, stars, moon, clouds and the far country. */
function backdrop(): string {
  let o = skyBands(P, [135, 258, 345, 402, 520, 700]);
  const sr = rng(7);
  for (let i = 0; i < 70; i++) o += circle(sr() * 2000, 8 + sr() * 215, 1.5 + sr() * 1.8, { fill: '#a7dafc' });
  o += circle(1368, 183, 89, { fill: '#a7dafc' });
  const C = '#4178d2', CS = '#3967bc';
  // left cloud
  o += poly([330, 201, 430, 186, 520, 196, 800, 196, 812, 201, 640, 205, 700, 211, 612, 213, 606, 219, 462, 219, 520, 207], { fill: CS });
  o += path('M352 197C400 190 420 186 432 180C440 170 470 172 482 170C486 156 500 150 512 150C520 138 560 130 584 140C600 142 606 156 604 166C620 160 640 168 644 172C670 166 700 172 712 182C740 184 780 192 806 199Z', { fill: C });
  // the cloud that crosses the foot of the moon
  o += poly([940, 272, 1010, 262, 1240, 262, 1250, 268, 1130, 272, 1236, 280, 1180, 284, 1100, 280], { fill: CS });
  o += path('M948 270C980 266 1000 262 1012 258C1020 246 1050 244 1064 244C1070 232 1090 226 1104 226C1130 220 1160 222 1176 224C1180 204 1206 196 1226 198C1240 188 1270 186 1286 196C1300 200 1310 212 1316 222C1326 224 1336 230 1340 236C1360 238 1384 240 1398 243L1280 246L1196 262L1120 268Z', { fill: C });
  // right cloud
  o += poly([1470, 268, 1560, 258, 1900, 266, 1912, 272, 1790, 276, 1700, 282, 1650, 274], { fill: CS });
  o += path('M1478 266C1510 262 1540 256 1552 250C1560 240 1580 240 1590 236C1592 222 1612 216 1630 218C1640 204 1670 194 1700 194C1722 194 1740 202 1746 212C1770 212 1800 218 1810 228C1830 232 1850 244 1862 256C1880 260 1896 264 1904 268Z', { fill: C });
  // small flat cloud
  o += path('M788 318C810 312 824 310 834 306C850 298 890 298 902 304C930 306 954 310 966 316C940 320 900 320 880 324C850 322 820 322 788 318Z', { fill: C });

  // far ranges against the bright band of sky
  o += poly([730, 410, 880, 406, 950, 396, 1010, 388, 1040, 392, 1090, 400, 1120, 396, 1160, 380, 1200, 368, 1216, 366, 1250, 370, 1290, 380, 1330, 390, 1400, 398, 1400, 420,
    1250, 414, 1150, 412, 1060, 424, 960, 432, 730, 440], { fill: '#2047b0' });
  o += rect(700, 420, 1300, 110, { fill: '#2d5fd4' });
  o += poly([1090, 456, 1150, 452, 1190, 448, 1216, 440, 1240, 438, 1262, 444, 1290, 450, 1320, 448, 1352, 456, 1400, 460, 1400, 492, 1250, 482, 1130, 470], { fill: '#224bbc' });
  // the tall butte on the right
  o += poly([1780, 412, 1812, 400, 1840, 388, 1858, 378, 1866, 366, 1872, 358, 1880, 355, 1884, 330, 1890, 328, 1893, 316, 1903, 313, 1960, 316, 1961, 326, 1976, 330, 1980, 362, 1990, 370, 1996, 364, 2000, 376, 2000, 470, 1780, 470], { fill: '#202c70' });
  o += poly([1800, 406, 1838, 392, 1860, 380, 1880, 378, 1912, 372, 1936, 372, 1958, 398, 1930, 400, 1920, 416, 1905, 424, 1820, 412], { fill: '#4a5cb4' });
  o += poly([1893, 317, 1914, 314, 1912, 374, 1895, 374, 1880, 378, 1868, 370, 1874, 358, 1881, 356, 1885, 331, 1891, 329], { fill: '#4a5cb4' });
  o += poly([1920, 314, 1931, 316, 1932, 345, 1936, 372, 1918, 374], { fill: '#4a5cb4' });
  o += path('M1896 330L1890 372M1905 352L1900 374M1870 396L1900 392L1876 404M1930 390L1940 400', { fill: 'none', stroke: '#202c70', 'stroke-width': 3 });
  // stepped ledges down its left flank and pines along its foot
  o += poly([1858, 378, 1866, 366, 1872, 358, 1872, 372, 1864, 380], { fill: '#202c70' }) + path('M1866 366L1874 366M1872 358L1880 358', { fill: 'none', stroke: '#202c70', 'stroke-width': 2 });
  for (const [x, y, h] of [[1820, 404, 20], [1828, 402, 14], [1836, 400, 24], [1844, 398, 18], [1852, 396, 22], [1930, 404, 22], [1942, 402, 16], [1990, 372, 18]] as const) o += firSil(x, y, h, '#202c70');

  // the big mesa on the left with pines along its rim
  const M1 = '#223684', M1L = '#3a59b6';
  o += poly([440, 356, 570, 358, 650, 360, 700, 366, 730, 378, 742, 400, 752, 418, 772, 442, 792, 456, 812, 468, 860, 500, 860, 640, 440, 640], { fill: M1 });
  o += poly([560, 358, 650, 360, 700, 366, 730, 378, 733, 384, 700, 374, 650, 369, 560, 366], { fill: '#2c459c' });
  o += poly([612, 371, 652, 373, 686, 428, 664, 422, 652, 408, 642, 414, 630, 410, 622, 392], { fill: M1L })
    + poly([664, 376, 696, 380, 706, 408, 716, 440, 700, 424, 690, 426, 680, 400], { fill: M1L })
    + poly([702, 380, 728, 384, 742, 414, 762, 446, 742, 440, 724, 432, 716, 404], { fill: M1L })
    + poly([756, 450, 774, 452, 782, 462, 764, 458], { fill: M1L });
  for (const [x, y, h] of [[548, 364, 40], [562, 364, 56], [588, 366, 76], [574, 366, 44], [606, 366, 46], [622, 366, 36], [636, 368, 50], [650, 368, 30], [662, 370, 28], [676, 372, 24], [690, 374, 18], [704, 376, 14]] as const) {
    o += firSil(x, y, h, '#152054');
  }
  // the second mesa, lower and farther right
  o += poly([760, 452, 1000, 450, 1008, 462, 1030, 490, 1052, 500, 1110, 506, 1230, 528, 960, 530, 760, 530], { fill: '#2242a2' });
  o += poly([800, 456, 992, 454, 1004, 468, 1022, 492, 960, 484, 900, 474, 840, 468], { fill: '#3056be' });
  o += poly([884, 456, 900, 456, 892, 470, 880, 472], { fill: '#2242a2' }) + poly([930, 456, 942, 456, 956, 482, 944, 480], { fill: '#2242a2' })
    + poly([972, 456, 984, 456, 1000, 488, 988, 486], { fill: '#2242a2' });
  for (let i = 0; i < 17; i++) o += firSil(798 + i * 12.5, 453 + (i % 2), [9, 15, 11, 17, 22, 14, 26, 16, 19, 13, 18, 12, 15, 10, 13, 9, 8][i]!, '#1e3a98');
  for (let i = 0; i < 8; i++) o += firSil(1020 + i * 11, 494 + i * 1.2, 9 + (i % 3) * 3, '#1e3a98');
  // low ground and the tree line behind the town
  o += poly([860, 532, 1000, 530, 1240, 530, 1400, 520, 1400, 640, 860, 640], { fill: '#2b57c4' });
  o += blob([960, 596, 1010, 578, 1060, 572, 1110, 580, 1140, 596, 1050, 604], '#3359bd');
  for (const [x, y, h] of [[968, 596, 30], [984, 598, 40], [1000, 598, 52], [1016, 598, 44], [1031, 598, 56], [1048, 600, 66], [1064, 600, 48], [1078, 600, 44], [1092, 600, 52], [1108, 602, 40], [1124, 602, 30],
    [1190, 604, 36], [1204, 604, 48], [1218, 604, 56], [1234, 604, 44], [1248, 604, 36], [1290, 610, 70], [1304, 612, 104], [1320, 612, 60]] as const) {
    o += firSil(x, y, h, '#1c327f');
  }
  // far-left pine and the street
  o += firSil(22, 290, 136, '#111737');
  o += rect(0, 640, 2000, 500, { fill: STREET });
  return o;
}

/** A hanging lantern: the glow, the chain, the cap, the lit glass and the foot. `x,y` is the hook, `k` the size. */
function hangLamp(x: number, y: number, k: number, sw: number, glow = true): string {
  const X = (v: number) => x + v * k, Y = (v: number) => y + v * k;
  const q = (p: number[]) => p.map((v, i) => (i % 2 ? Y(v) : X(v)));
  let o = glow ? circle(x, Y(105), 92 * k, { fill: '#e0a05a', opacity: 0.62 }) + circle(x, Y(105), 50 * k, { fill: '#f7c04a' }) : '';
  o += line(x, y, x, Y(20), { stroke: NK, 'stroke-width': 9 * k }) + ellipse(x, Y(28), 7 * k, 9 * k, { fill: 'none', stroke: NK, 'stroke-width': 5 * k });
  o += poly(q([0, 40, 11, 56, 34, 74, 31, 82, -31, 78, -34, 71, -11, 56]), { fill: '#2a2340', ...ol(sw) });
  o += poly(q([-29, 80, 29, 84, 21, 132, -20, 130]), { fill: '#fbd45a', ...ol(sw) }) + poly(q([-15, 90, 15, 92, 11, 126, -11, 125]), { fill: '#fde98a' });
  o += line(x, Y(82), x, Y(131), { stroke: NK, 'stroke-width': sw });
  o += poly(q([-25, 130, 26, 133, 19, 144, -15, 143]), { fill: '#2a2340', ...ol(sw) }) + rect(X(-11), Y(143), 26 * k, 6 * k, { fill: NK });
  return o;
}

/** A street lamp far down the street: post, arm, brace and a small glowing lantern. */
function farLamp(x: number, y0: number, y1: number, w: number, dir: number, reach: number, r: number): string {
  const lx = x + dir * reach * 0.72, sw = Math.max(0.9, w / 7);
  let o = circle(lx, y0 + r * 1.25, r, { fill: '#e0a05a', opacity: 0.62 }) + circle(lx, y0 + r * 1.25, r * 0.55, { fill: '#f7c04a' });
  o += poly([lx - r * 0.3, y0 + r * 0.8, lx + r * 0.3, y0 + r * 0.8, lx + r * 0.22, y0 + r * 1.62, lx - r * 0.22, y0 + r * 1.62], { fill: '#fde98a' });
  o += line(lx, y0 + w * 0.6, lx, y0 + r * 0.75, { stroke: NK, 'stroke-width': sw * 1.4 });
  o += poly([lx, y0 + r * 0.5, lx + r * 0.42, y0 + r * 0.86, lx - r * 0.42, y0 + r * 0.86], { fill: NK }) + rect(lx - r * 0.3, y0 + r * 1.6, r * 0.6, r * 0.16, { fill: NK });
  o += bar(x, y0 + reach * 0.75, x + dir * reach * 0.6, y0 + w * 0.9, w * 0.35, '#d9914e', sw * 0.7);
  o += rect(x - w / 2, y0, w, y1 - y0, { fill: '#594364', ...ol(sw) }) + rect(x + (dir > 0 ? w * 0.12 : -w * 0.42), y0 + w, w * 0.3, y1 - y0 - w * 1.5, { fill: '#d9864e' });
  o += rect(Math.min(x - dir * w * 0.9, x + dir * reach), y0 + w * 0.25, reach + w * 0.9, w * 0.75, { fill: '#5e486a', ...ol(sw) });
  o += rect(x - w * 0.8, y1 - w * 2.4, w * 1.6, w * 2.4, { fill: '#594364', ...ol(sw) });
  return o;
}

/** The far end of the street: buildings closing on the vanishing point, the water tower, the far lamps. */
function farStreet(): string {
  let o = '';
  const FAR = '#333877', FAR_LIT = '#5364b7', FAR_DARK = '#1c2459', t = 1;
  // water tower
  o += path('M1114 552L1097 652M1158 552L1175 652M1136 552L1136 652', { fill: 'none', stroke: '#242a5e', 'stroke-width': 4.2 });
  o += path('M1114 552L1168 606L1099 648M1158 552L1104 606L1173 648M1104 606L1168 606M1114 552L1158 552', { fill: 'none', stroke: '#242a5e', 'stroke-width': 2.6 });
  o += rect(1107, 536, 58, 5, { fill: '#333877', ...ol(1.4) }) + path('M1109 536L1109 522L1163 522L1163 536M1120 536L1120 522M1131 536L1131 522M1142 536L1142 522M1153 536L1153 522', { fill: 'none', stroke: NK, 'stroke-width': 1.4 });
  o += rect(1116, 495, 40, 41, { fill: '#4b4a87', ...ol(1.6) }) + rect(1131, 496, 24, 39, { fill: '#333877' }) + path('M1116 508L1156 508M1116 522L1156 522', { fill: 'none', stroke: NK, 'stroke-width': 1.2 });
  o += poly([1136, 477, 1161, 495, 1111, 495], { fill: '#3a4184', ...ol(1.6) }) + poly([1136, 477, 1161, 495, 1136, 495], { fill: '#2a2f6c' });
  // left row, nearest first drawn last
  o += poly([1026, 632, 1076, 632, 1076, 662, 1026, 662], { fill: '#53518e', ...ol(t) }) + poly([1022, 626, 1080, 626, 1080, 633, 1022, 633], { fill: FAR, ...ol(t) });
  o += rect(1038, 640, 5, 20, { fill: AMBER }) + rect(1047, 640, 5, 20, { fill: AMBER_LIT }) + rect(1062, 642, 4, 12, { fill: AMBER });
  o += poly([1076, 640, 1112, 636, 1112, 662, 1076, 662], { fill: FAR, ...ol(t) }) + rect(1086, 646, 4, 12, { fill: AMBER }) + rect(1096, 645, 4, 13, { fill: AMBER });
  o += poly([985, 606, 1030, 622, 1030, 664, 985, 672], { fill: FAR, ...ol(t) }) + poly([980, 600, 1034, 618, 1034, 625, 980, 608], { fill: FAR_LIT, ...ol(t) });
  o += poly([880, 560, 985, 590, 985, 676, 880, 700], { fill: FAR, ...ol(1.4) }) + poly([872, 552, 990, 586, 990, 596, 872, 564], { fill: '#4a4b8a', ...ol(1.4) });
  o += poly([935, 584, 968, 592, 968, 632, 935, 628], { fill: '#454a92', ...ol(1.2) }) + path('M946 594L946 624M957 597L957 626', { fill: 'none', stroke: FAR_DARK, 'stroke-width': 1.6 });
  // their porch roofs and posts
  o += poly([880, 600, 1030, 640, 1036, 646, 880, 618], { fill: FAR_LIT, ...ol(1.2) }) + poly([880, 618, 1036, 646, 1036, 650, 880, 626], { fill: FAR_DARK });
  o += poly([880, 626, 1030, 650, 1030, 664, 985, 672, 880, 700], { fill: '#2c2d57' });
  for (const [x, y0, y1, w] of [[1026, 648, 664, 2], [1008, 645, 668, 2.4], [977, 640, 674, 3], [924, 631, 686, 4]] as const) o += rect(x - w / 2, y0, w, y1 - y0, { fill: '#8a6a5a', ...ol(0.9) });
  o += rect(958, 636, 9, 26, { fill: AMBER_LIT, ...ol(1) }) + rect(985, 642, 7, 20, { fill: AMBER, ...ol(1) }) + rect(1000, 645, 5, 16, { fill: AMBER }) + rect(1014, 648, 4, 13, { fill: AMBER });
  o += man(947, 687, 30) + man(968, 682, 24);
  o += poly([880, 688, 1030, 662, 1030, 666, 880, 698], { fill: '#5c5c96', ...ol(0.9) });
  // right row
  o += poly([1150, 628, 1172, 622, 1172, 664, 1150, 662], { fill: FAR, ...ol(t) }) + rect(1153, 640, 4, 14, { fill: AMBER }) + rect(1161, 640, 4, 16, { fill: AMBER });
  o += path('M1168 668L1168 590L1176 590L1176 580L1188 574L1200 580L1200 590L1206 590L1206 668Z', { fill: FAR_LIT, ...ol(1.2) }) + rect(1182, 598, 7, 14, { fill: AMBER, ...ol(0.9) }) + path('M1176 590L1200 590', { fill: 'none', stroke: NK, 'stroke-width': 1 });
  o += poly([1206, 596, 1300, 566, 1300, 700, 1206, 670], { fill: '#303264', ...ol(1.4) }) + poly([1202, 590, 1300, 556, 1300, 568, 1202, 598], { fill: '#4a4b8a', ...ol(1.2) });
  o += poly([1150, 636, 1300, 596, 1300, 610, 1150, 642], { fill: '#847ca7', ...ol(1.2) }) + poly([1150, 642, 1300, 610, 1300, 616, 1150, 646], { fill: '#a37e42' });
  o += poly([1150, 646, 1300, 616, 1300, 700, 1206, 672, 1150, 664], { fill: '#2c2d57' });
  o += rect(1170, 644, 7, 20, { fill: AMBER, ...ol(1) }) + rect(1182, 642, 8, 23, { fill: AMBER_LIT, ...ol(1) }) + rect(1196, 640, 9, 26, { fill: AMBER, ...ol(1) });
  o += glowWindow(1230, 632, 1246, 668, 2, 2, 0, 1.1) + glowWindow(1254, 622, 1276, 668, 2, 2, 0, 1.3);
  for (const [x, y0, y1, w] of [[1160, 645, 665, 2], [1180, 641, 669, 2.4], [1208, 636, 674, 3], [1226, 632, 680, 3.4], [1248, 628, 686, 3.6]] as const) o += rect(x - w / 2, y0, w, y1 - y0, { fill: '#b8834a', ...ol(0.9) });
  o += path('M1208 664L1248 672M1208 656L1248 662', { fill: 'none', stroke: '#b8834a', 'stroke-width': 1.6 });
  o += poly([1150, 664, 1206, 672, 1300, 700, 1300, 706, 1206, 677, 1150, 667], { fill: '#8a6a5a', ...ol(0.9) });
  o += man(1268, 700, 54);
  // lamps, the far ones first
  o += circle(1101, 641, 5, { fill: '#e0a05a', opacity: 0.62 }) + circle(1101, 641, 2.6, { fill: '#f7c04a' }) + rect(1105, 636, 1.6, 26, { fill: NK });
  o += circle(1132, 620, 6, { fill: '#e0a05a', opacity: 0.62 }) + circle(1132, 620, 3.2, { fill: '#f7c04a' }) + rect(1146, 610, 2.4, 54, { fill: NK }) + rect(1132, 610, 16, 2.2, { fill: NK });
  o += farLamp(1044, 616, 662, 2.4, 1, 8, 5) + farLamp(1007, 596, 668, 4, 1, 18, 10.500) + farLamp(945, 545, 690, 6, 1, 30, 17);
  o += farLamp(1280, 521, 696, 8, -1, 34, 20);
  o += rect(1246, 672, 12, 40, { fill: '#594364', ...ol(1.6) }) + rect(1244, 668, 16, 8, { fill: '#d9864e', ...ol(1.4) });
  // the lamp beside the saloon
  o += farLamp(666, 486, 700, 11, 1, 50, 25);
  return o;
}

/** Lamplight lying on the street. */
function lightPools(): string {
  const A = '#f1a34e';
  let o = '';
  for (const p of [
    [1000, 672, 1062, 673, 1040, 679, 990, 678], [940, 690, 1075, 694, 980, 702, 900, 700], [880, 708, 1000, 708, 1055, 718, 960, 725, 884, 724],
    [1090, 667, 1172, 668, 1180, 673, 1100, 672], [1098, 680, 1205, 682, 1215, 690, 1125, 689], [1130, 700, 1260, 697, 1270, 707, 1150, 708],
    [1095, 720, 1180, 710, 1290, 706, 1300, 724, 1180, 727], [1120, 768, 1200, 758, 1300, 752, 1420, 754, 1440, 772, 1250, 776, 1150, 776],
    [1336, 782, 1450, 778, 1520, 780, 1552, 800, 1440, 803, 1350, 800], [1426, 802, 1590, 796, 1660, 826, 1500, 832],
    [480, 813, 615, 822, 560, 840, 425, 828], [540, 796, 700, 790, 720, 806, 600, 812],
  ]) o += poly(p, { fill: A });
  // scuffs in the dirt
  for (const [x, y, w] of [[1040, 760, 60], [900, 790, 80], [1210, 830, 70], [1330, 860, 60], [1260, 890, 50], [1150, 800, 40], [1090, 880, 70], [1230, 960, 60], [760, 850, 50], [560, 880, 60], [1500, 870, 70], [1620, 862, 40], [1380, 906, 50], [330, 900, 40], [1180, 1010, 60]] as const) {
    o += path(`M${x} ${y}C${x + w * 0.3} ${y - 6} ${x + w * 0.7} ${y - 5} ${x + w} ${y}C${x + w * 0.6} ${y + 3} ${x + w * 0.3} ${y + 3} ${x} ${y}Z`, { fill: '#39417e' });
  }
  return o;
}

/** A filled shape with the night outline. */
const shape = (p: number[], fill: string, sw = 2.4) => poly(p, { fill, ...ol(sw) });

/** A thick bar from one point to another, outlined: braces, rails and arms. */
function bar(x0: number, y0: number, x1: number, y1: number, w: number, fill: string, sw = 2): string {
  return line(x0, y0, x1, y1, { stroke: NK, 'stroke-width': w + sw * 2, 'stroke-linecap': 'butt' })
    + line(x0, y0, x1, y1, { stroke: fill, 'stroke-width': w, 'stroke-linecap': 'butt' });
}

/** A porch post with a brace reaching up to each side, and an optional heavier foot. */
function yPost(x: number, y0: number, y1: number, w: number, reach: number, c: { lit: string; shade: string }, sw = 2, foot = 0): string {
  const j = y0 + reach * 1.15;
  let o = bar(x, j, x - reach, y0 + 2, w * 0.62, c.shade, sw) + bar(x, j, x + reach, y0 + 2, w * 0.62, c.lit, sw);
  o += rect(x - w / 2, y0, w, y1 - y0, { fill: c.lit, ...ol(sw) }) + rect(x - w / 2 + sw / 2, y0 + sw / 2, w * 0.42, y1 - y0 - sw, { fill: c.shade });
  if (foot) o += rect(x - w * 0.72, y1 - foot, w * 1.44, foot, { fill: c.lit, ...ol(sw) }) + rect(x - w * 0.72 + sw / 2, y1 - foot + sw / 2, w * 0.6, foot - sw, { fill: c.shade });
  return o;
}

/** A window full of lamplight: frame, bright glass, a brighter heart and dark glazing bars. */
function glowWindow(x0: number, y0: number, x1: number, y1: number, cols: number, rows: number, skew = 0, sw = 2): string {
  const q = [x0, y0, x1, y0 + skew, x1, y1 + skew * 0.4, x0, y1];
  let o = poly(q, { fill: AMBER, ...ol(sw) }) + poly(sub(q, 0.16, 0.18, 0.84, 0.9), { fill: AMBER_LIT });
  o += qlines(q, cols, { stroke: '#4a2c34', 'stroke-width': sw * 1.3 }, true) + qlines(q, rows, { stroke: '#4a2c34', 'stroke-width': sw * 1.3 });
  return o + poly(q, { fill: 'none', ...ol(sw) });
}

/** A man in a hat as a flat silhouette, standing. `x,y` is the ground between his feet, `h` his height with the hat.
 * `pose` 0 arms down, 1 a hand on the hip, 2 thumbs in the belt. */
function man(x: number, y: number, h: number, pose = 0, flip = false, fill: string = SIL): string {
  const arm = pose === 1
    ? 'C-11 -80 -14 -78 -15 -73L-21 -62C-22 -60 -21 -58 -19 -57L-12 -55L-11 -58L-15 -61L-11 -68'
    : pose === 2 ? 'C-11 -80 -14 -78 -15 -73L-18 -60C-18 -57 -16 -55 -13 -54L-9 -54L-9 -57L-13 -59L-11 -68'
      : 'C-11 -80 -14 -78 -15 -73L-16.500 -52C-16.500 -48 -15 -46 -13.500 -46C-12 -46 -11.500 -48 -11.500 -51L-11 -68';
  const d = `M-4 -81${arm}L-9.500 -50L-11 -6L-15 -2.500L-15 0L-3 0L-2 -6L-0.800 -42L0.800 -42L3 -8L3.500 0L15 0L14.500 -2.500L10.500 -6L9.500 -50`
    + 'L10.500 -68L11.500 -51C11.500 -48 12.500 -46 14 -46C15.500 -46 16.500 -48 16.500 -52L15 -73C14 -78 11 -80 4 -81Z';
  const body = path(d, { fill }) + ellipse(0, -85.5, 5.2, 6.2, { fill }) + ellipse(0, -90.5, 12.5, 2.3, { fill })
    + path('M-6.500 -91C-6.500 -97 -5 -100 -1.500 -99.500L0 -98.600L1.500 -99.500C5 -100 6.500 -97 6.500 -91Z', { fill });
  const k = h / 100;
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n4((flip ? -k : k) * 1.02)} ${n4(k)})">${body}</g>`;
}
const n4 = (v: number) => String(Math.round(v * 10000) / 10000);

/** The saloon along the left side of the street. */
function saloon(): string {
  let o = '';
  const WALL = '#3b3e81', BOARD = '#2c2f68', TRIM = '#5c5a90', POST = { lit: '#8a7490', shade: '#5a4c78' };
  // the neighbouring building at the far left
  o += shape([-10, 268, 46, 268, 46, 700, -10, 700], '#14173a') + shape([-10, 243, 55, 243, 55, 268, -10, 268], '#4a4b8a');
  // ground shadow under the boardwalk, then the walk itself
  o += poly([-10, 900, 125, 866, 327, 812, 425, 784, 690, 700, 690, 716, 420, 800, 300, 842, 120, 900, -10, 940], { fill: '#22295c' });
  o += shape([-10, 742, 430, 705, 600, 668, 690, 656, 690, 690, 532, 737, 425, 760, 327, 786, 125, 836, -10, 878], WALK);
  o += shape([-10, 878, 125, 836, 327, 786, 425, 760, 532, 737, 690, 690, 690, 698, 532, 752, 425, 780, 327, 810, 125, 866, -10, 912], WALK_SHADE);
  for (const t of [0.2, 0.4, 0.6, 0.8]) {
    o += path(`M-10 ${n(742 + 136 * t)}L125 ${n(731 + 105 * t)}L327 ${n(714 + 72 * t)}L425 ${n(705.500 + 54.500 * t)}L532 ${n(683 + 54 * t)}L690 ${n(656 + 34 * t)}`, { fill: 'none', stroke: WALK_SHADE, 'stroke-width': 1.6 });
  }
  for (const [x, y, w, h] of [[20, 904, 30, 30], [128, 866, 26, 24], [236, 836, 22, 20], [330, 810, 20, 17], [430, 780, 16, 13], [536, 752, 13, 9]] as const) o += rect(x, y - 1, w, h, { fill: '#14163a' });
  // the step in front of the doors
  o += shape([470, 758, 610, 746, 640, 768, 500, 784], WALK) + shape([500, 784, 640, 768, 640, 786, 500, 804], WALK_SHADE);

  // wall behind the porch, dark, warmed by the lamps inside
  o += shape([-10, 400, 690, 548, 690, 656, 600, 668, 430, 705, -10, 742], '#171a3c');
  o += poly([30, 470, 78, 480, 78, 735, 30, 739], { fill: '#434075' }) + path('M30 520L78 524M30 570L78 572M30 620L78 620M30 670L78 668', { fill: 'none', stroke: '#2a2c5c', 'stroke-width': 1.6 });
  o += poly([226, 520, 560, 548, 600, 560, 600, 668, 430, 705, 226, 722], { fill: '#6f4a4e' });
  o += poly([600, 560, 690, 576, 690, 656, 600, 668], { fill: '#7c5767' }) + path('M600 600L690 606M600 632L690 630', { fill: 'none', stroke: '#4a3550', 'stroke-width': 1.4 });
  o += path('M226 560L382 566M226 600L382 600M480 590L600 596M480 626L600 624', { fill: 'none', stroke: '#4a3038', 'stroke-width': 1.4 });
  o += poly([100, 652, 430, 646, 600, 640, 600, 668, 430, 705, 100, 730], { fill: '#33284a' });
  o += path('M100 676L430 662L600 652M100 702L430 684L600 660', { fill: 'none', stroke: NK, 'stroke-width': 1.6 });
  o += rect(60, 541, 12, 86, { fill: AMBER });
  o += glowWindow(134, 512, 206, 640, 3, 3, 4, 2.6);
  o += glowWindow(294, 530, 348, 652, 2, 3, 3, 2.4);
  o += glowWindow(491, 560, 528, 654, 2, 3, 2, 2);
  o += glowWindow(563, 572, 596, 652, 2, 2, 2, 1.8);
  o += glowWindow(630, 588, 644, 640, 1, 2, 1, 1.4) + glowWindow(655, 596, 663, 624, 1, 2, 0, 1.2);
  // the open doorway
  o += shape([374, 526, 482, 534, 482, 700, 374, 712], '#7a4c38', 2.6) + poly([374, 526, 386, 527, 386, 711, 374, 712], { fill: '#e8943a' }) + poly([388, 536, 469, 542, 469, 700, 388, 708], { fill: AMBER_LIT });
  o += poly([398, 548, 460, 552, 460, 700, 398, 706], { fill: '#fde27a' }) + path('M388 536L469 542L469 700M388 536L388 708', { fill: 'none', stroke: NK, 'stroke-width': 2 });
  o += shape([482, 546, 540, 551, 540, 700, 482, 704], '#4e3538', 1.8) + shape([553, 562, 604, 566, 604, 668, 553, 676], '#4e3538', 1.6);
  // light thrown across the boards from the doorway and the windows
  o += poly([386, 708, 470, 700, 530, 704, 612, 716, 604, 734, 532, 742, 425, 763, 380, 766], { fill: AMBER_LIT });
  o += poly([470, 758, 610, 746, 640, 768, 500, 784], { fill: AMBER }) + poly([500, 784, 640, 768, 640, 774, 500, 791], { fill: AMBER_DEEP });
  o += path('M398 708L422 706L504 748L474 754ZM478 702L522 704L596 724L566 730Z', { fill: '#796480' }) + path('M392 730L600 716M386 748L560 734', { fill: 'none', stroke: '#d9862e', 'stroke-width': 1.6 });
  o += path('M248 742L308 738L326 748L262 752ZM297 759L372 754L380 766L310 770Z', { fill: AMBER });
  // people inside the doorway, then the swing doors in front of them
  o += man(404, 706, 132, 0) + man(441, 704, 124, 0, true);
  for (const [x0, x1, yt, d] of [[390, 428, 607, 1], [432, 470, 609, -1]] as const) {
    const hi = d > 0 ? x0 : x1, lo = d > 0 ? x1 : x0;
    o += path(`M${hi} ${yt}C${hi + d * 14} ${yt - 6} ${lo - d * 10} ${yt + 2} ${lo} ${yt + 12}L${lo} ${yt + 70}L${hi} ${yt + 72}Z`, { fill: '#e8943a', ...ol(2.2) });
    o += path([0.34, 0.5, 0.66, 0.82].map((t) => `M${hi + d * 5} ${n(yt + 72 * t)}L${lo - d * 4} ${n(yt + 72 * t - 1)}`).join(''), { fill: 'none', stroke: '#7a4426', 'stroke-width': 2.6 });
  }
  // the man with a hand on his hip, the card table, and the others on the porch
  o += man(156, 732, 152, 1);
  o += path('M237 716L237 664C235 650 238 632 252 626L250 620C246 612 250 604 258 604C266 604 270 612 267 620L266 626C276 630 282 640 284 650L300 656L302 664L282 668L282 690L296 694L296 722L284 722L284 704L262 702L258 722L246 722L248 700Z', { fill: SIL })
    + ellipse(258, 607, 21, 3.4, { fill: SIL }) + path('M246 606C247 594 252 592 258 594C264 592 269 594 270 606Z', { fill: SIL });
  o += path('M294 716L296 668C296 656 300 650 306 648C300 640 302 632 308 632C314 632 316 640 311 648C318 650 321 658 321 668L321 716L312 716L311 690L304 690L303 716Z', { fill: SIL })
    + ellipse(308, 632, 12, 2.2, { fill: SIL }) + path('M302 632C302 624 314 624 314 632Z', { fill: SIL });
  o += rect(258, 662, 90, 7, { fill: '#6a4450', ...ol(1.8) }) + rect(264, 669, 5, 48, { fill: SIL }) + rect(336, 669, 5, 44, { fill: SIL }) + rect(300, 669, 4, 42, { fill: SIL });
  o += man(337, 716, 128, 2, true) + man(508, 716, 124, 2) + man(582, 696, 86, 0);

  // upper side wall, its boards, the corner board and the arched false front
  o += shape([46, 274, 295, 327, 295, 440, 122, 399, 46, 381], WALL, 2.8);
  o += path('M46 298L295 350M46 323L295 373M46 348L295 396M48 372L295 419', { fill: 'none', stroke: BOARD, 'stroke-width': 2.2 });
  o += shape([46, 263, 295, 316, 295, 329, 46, 276], TRIM, 2.4);
  o += path('M150 331L150 344M222 349L222 364M186 362L186 374', { fill: 'none', stroke: NK, 'stroke-width': 2.4 });
  o += shape([271, 318, 295, 324, 295, 442, 271, 436], TRIM, 2.4);
  o += path('M295 327L352 343L352 305L368 305L368 316L372 312C380 298 404 286 435 286C470 286 510 312 525 354L539 363L539 389L580 404L580 512L295 442Z', { fill: TRIM, ...ol(3) });
  o += path('M308 344L362 358L376 330C388 308 410 299 435 299C468 300 500 322 514 362L526 370L527 396L568 412L568 496L308 432Z', { fill: WALL, ...ol(1.8) });
  o += path('M318 356L372 370M395 314L520 352M318 446L560 506M384 330L524 372M310 396L336 402M550 428L568 432M550 452L568 456M310 420L330 424M540 396L568 404', { fill: 'none', stroke: BOARD, 'stroke-width': 1.8 });
  o += star(457, 343, 23, '#bd918f', 8) + star(457, 343, 23, 'none', 8).replace('fill="none"', `fill="none" stroke="${NK}" stroke-width="2"`);
  o += path('M410 336C416 330 424 340 432 336M482 352C490 348 496 360 504 356', { fill: 'none', stroke: '#bd918f', 'stroke-width': 4, 'stroke-linecap': 'round' });
  // the sign: a board with notched corners
  o += poly([334, 372, 562, 414, 562, 480, 346, 440], { fill: '#1c1f52' });
  o += shape([336, 360, 548, 400, 548, 408, 556, 410, 556, 466, 548, 466, 548, 476, 338, 430, 338, 422, 328, 420, 328, 368, 336, 368], '#e19758', 2.8);
  o += signBoard([344, 372, 546, 410, 546, 456, 344, 414], ['SALOON'], { fill: 'none', ink: '#1f2560', stroke: 'none', sw: 0, fit: 0.98, span: 0.96 });
  o += path('M388 432C400 430 406 440 418 438C430 436 436 444 446 444M470 450C482 448 490 458 502 456C512 454 518 462 528 462', { fill: 'none', stroke: '#1f2560', 'stroke-width': 2.4, 'stroke-linecap': 'round' }) + star(458, 447, 6, '#1f2560');
  // the low wing to the right of the false front
  o += shape([580, 446, 629, 462, 629, 548, 580, 512], WALL, 2.2) + shape([576, 436, 633, 454, 633, 464, 576, 446], TRIM, 2);
  o += shape([588, 460, 622, 470, 622, 524, 588, 510], '#2c2f68', 1.6) + path('M605 465L605 517M588 485L622 497', { fill: 'none', stroke: NK, 'stroke-width': 1.4 });

  // porch roof: moonlit shingles over a heavy fascia
  o += shape([30, 376, 122, 399, 124, 418, 30, 392], TRIM, 2.4);
  o += shape([122, 399, 580, 505, 629, 520, 676, 543, 177, 440, 124, 418], '#6177cc', 2.6);
  o += poly([122, 399, 580, 505, 629, 520, 640, 526, 560, 512, 140, 412], { fill: '#4760b8' });
  o += path('M250 440L330 462M420 474L520 498M300 468L360 480M560 512L640 532', { fill: 'none', stroke: '#8fa6e6', 'stroke-width': 2 });
  o += shape([177, 440, 676, 543, 676, 552, 177, 462], '#4a4b8a', 2.4) + poly([177, 452, 676, 548, 676, 552, 177, 462], { fill: '#2c2f68' });
  // light caught under the eave above the doorway
  o += poly([384, 508, 560, 540, 560, 546, 384, 516], { fill: AMBER });
  // posts
  o += yPost(668, 548, 664, 5, 8, POST, 1.4) + yPost(654, 546, 668, 6, 10, POST, 1.5) + yPost(621, 540, 676, 9, 15, POST, 1.8);
  o += yPost(544, 526, 708, 13, 24, POST, 2.2, 40) + yPost(357, 490, 737, 22, 44, POST, 2.6, 56) + yPost(217, 462, 747, 28, 58, POST, 2.8, 64);
  // lamplight from the doorway on the braces and the foot of the post beside it
  o += line(371, 528, 398, 496, { stroke: '#f4a03a', 'stroke-width': 6 }) + line(536, 545, 522, 530, { stroke: '#f4a03a', 'stroke-width': 4 }) + rect(542, 670, 10, 36, { fill: '#dea15d' });
  o += line(232, 506, 268, 470, { stroke: '#d9914e', 'stroke-width': 5 });
  return o;
}

/** The big lamp post in the left foreground. */
function bigLamp(): string {
  const DARK = '#594364', LIT = '#dc8c51';
  let o = circle(251, 277, 92, { fill: '#e0a05a', opacity: 0.62 }) + circle(251, 277, 50, { fill: '#f7c04a' });
  // chain and lantern
  o += path('M248 172L248 192', { fill: 'none', stroke: NK, 'stroke-width': 9 }) + ellipse(248, 200, 7, 9, { fill: 'none', stroke: NK, 'stroke-width': 5 });
  o += path('M251 212L262 228L285 246L282 254L220 250L217 243L240 228Z', { fill: '#2a2340', ...ol(3.4) });
  o += path('M222 252L280 256L272 304L231 302Z', { fill: '#fbd45a', ...ol(3.4) }) + poly([236, 262, 266, 264, 262, 298, 240, 297], { fill: '#fde98a' });
  o += path('M251 254L251 303', { fill: 'none', stroke: NK, 'stroke-width': 3.4 });
  o += path('M226 302L277 305L270 316L236 315Z', { fill: '#2a2340', ...ol(3.4) }) + rect(240, 315, 26, 6, { fill: NK });
  // brace, post, arm and cap
  o += shape([196, 166, 208, 172, 114, 282, 104, 262], DARK, 3.4) + poly([199, 168, 207, 172, 114, 279, 110, 272], { fill: '#f0a848' });
  o += shape([80, 180, 122, 180, 119, 690, 70, 690], DARK, 3.6) + path('M110 184L122 184L119 688L106 688L109 620L104 600L110 560L105 470L108 420L103 380L111 300L107 250Z', { fill: LIT });
  o += path('M92 210L90 300M96 340L93 450M88 480L90 560M98 590L95 670M114 330L116 380M112 500L113 540', { fill: 'none', stroke: '#2e2440', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
  o += shape([50, 146, 276, 133, 300, 140, 289, 169, 80, 173, 50, 166], '#5e486a', 3.6) + shape([276, 133, 300, 140, 289, 169, 275, 166], '#e09a55', 3);
  o += path('M84 158L160 154M180 150L260 146', { fill: 'none', stroke: NK, 'stroke-width': 2.4 });
  o += shape([83, 112, 124, 114, 124, 140, 83, 142], '#6a5070', 3.6) + poly([105, 115, 123, 116, 123, 139, 105, 140], { fill: '#b87950' });
  o += shape([56, 122, 84, 120, 84, 150, 56, 150], DARK, 3.6);
  // collar and the post below it
  o += shape([56, 734, 124, 734, 126, 960, 52, 960], DARK, 3.6) + path('M104 738L124 738L125 956L100 956L104 900L99 870L106 850L101 800Z', { fill: LIT });
  o += path('M76 760L73 860M86 880L84 950M112 780L114 830', { fill: 'none', stroke: '#2e2440', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
  o += shape([43, 686, 130, 684, 130, 734, 43, 736], '#584366', 3.6) + poly([104, 687, 128, 686, 128, 732, 104, 733], { fill: '#c97f52' });
  o += circle(70, 710, 4, { fill: NK }) + poly([112, 704, 117, 710, 112, 716, 107, 710], { fill: NK });
  return o;
}

/** The hotel on the right of the street. */
function hotel(): string {
  let o = '';
  const TRIM = '#585c99', WALL = '#414a91', POST = { lit: '#7a6f9c', shade: '#3e4286' };
  // the small building beyond it
  o += shape([1286, 598, 1322, 590, 1322, 702, 1286, 700], '#3b3f79', 1.6) + shape([1282, 590, 1324, 582, 1324, 592, 1282, 600], '#877677', 1.4);
  o += glowWindow(1291, 620, 1308, 662, 2, 2, 0, 1.2);
  // the dark side wall
  o += shape([1590, 372, 1640, 386, 1640, 742, 1590, 730], '#29316b', 2.4);
  // walls behind the two porches
  o += shape([1362, 466, 1590, 395, 1590, 560, 1362, 585], '#272c66', 2);
  o += poly([1440, 462, 1590, 420, 1590, 548, 1440, 566], { fill: '#5a4f80' }) + poly([1500, 440, 1590, 420, 1590, 548, 1500, 556], { fill: '#a26a52' });
  o += path('M1362 500L1590 436M1362 530L1590 478M1362 556L1590 520', { fill: 'none', stroke: '#1c2052', 'stroke-width': 1.3 });
  o += shape([1322, 590, 1590, 560, 1590, 730, 1322, 712], '#3a2f48', 2) + poly([1376, 590, 1590, 566, 1590, 712, 1376, 704], { fill: '#5e4450' });
  // upper windows and the two men on the balcony
  o += glowWindow(1345, 500, 1368, 532, 2, 2, -5, 1.6) + glowWindow(1405, 490, 1432, 527, 2, 2, -6, 1.8) + glowWindow(1468, 474, 1493, 514, 2, 2, -6, 1.8) + glowWindow(1532, 446, 1568, 528, 2, 2, -3, 2);
  o += man(1494, 558, 90) + man(1537, 556, 92, 0, true);
  // lower doors and windows
  o += glowWindow(1326, 612, 1352, 652, 2, 2, -2, 1.6) + glowWindow(1532, 586, 1568, 662, 2, 2, -2, 2);
  o += shape([1388, 596, 1426, 592, 1426, 706, 1388, 704], AMBER, 2) + poly([1394, 602, 1420, 599, 1420, 704, 1394, 703], { fill: AMBER_LIT }) + line(1407, 600, 1407, 704, { stroke: '#b8803a', 'stroke-width': 1.6 });
  o += shape([1456, 590, 1494, 586, 1494, 694, 1456, 696], AMBER, 2) + poly([1462, 596, 1488, 593, 1488, 690, 1462, 691], { fill: AMBER_LIT }) + line(1475, 592, 1475, 692, { stroke: '#b8803a', 'stroke-width': 1.6 });
  // false front, its arch and the sign
  o += path('M1354 472L1354 412L1345 414L1345 403L1386 390C1392 356 1412 338 1436 338C1456 338 1470 348 1476 363L1500 356L1500 346L1524 340L1524 392L1590 372L1590 397Z', { fill: TRIM, ...ol(2.6) });
  o += path('M1364 458L1364 410L1394 400C1398 366 1416 349 1436 349C1452 349 1464 358 1468 374L1510 362L1510 410Z', { fill: WALL, ...ol(1.4) });
  o += path('M1364 440L1510 394M1530 398L1590 382M1400 372L1470 352', { fill: 'none', stroke: '#2c336f', 'stroke-width': 1.6 });
  o += shape([1500, 346, 1524, 340, 1524, 398, 1500, 405], TRIM, 2);
  o += star(1425, 372, 10, '#c19894', -8) + path('M1404 384C1408 378 1412 382 1415 380M1436 374C1440 368 1446 372 1450 369', { fill: 'none', stroke: '#c19894', 'stroke-width': 3, 'stroke-linecap': 'round' });
  o += signBoard([1373, 418, 1484, 373, 1489, 408, 1379, 450], ['HOTEL'], { fill: '#c19894', ink: '#1f2560', stroke: NK, sw: 2.2, fit: 0.8, span: 0.9 });
  // roof over the balcony
  o += shape([1298, 482, 1592, 390, 1598, 399, 1304, 494], '#647ed1', 2.2) + shape([1304, 494, 1598, 399, 1598, 409, 1304, 505], '#414a91', 1.8);
  // balcony floor, rail and balusters
  for (let x = 1331; x < 1505; x += 14.500) o += rect(x - 1.8, 537 - (x - 1318) * 0.206, 3.6, 40 - (x - 1318) * 0.03 + 4, { fill: '#5a5a94', ...ol(0.9) });
  for (let x = 1528; x < 1586; x += 13) o += rect(x - 1.8, 502, 3.6, 46, { fill: '#5a5a94', ...ol(0.9) });
  o += bar(1318, 537, 1512, 497, 5, '#6a6aa8', 1.6) + bar(1512, 499, 1592, 504, 5, '#6a6aa8', 1.6);
  o += shape([1300, 578, 1512, 546, 1596, 548, 1596, 562, 1512, 561, 1300, 594], '#6a6096', 2.2) + poly([1302, 589, 1512, 556, 1594, 558, 1594, 561, 1512, 560, 1302, 593], { fill: '#d3916a' });
  // posts: the upper row, then the lower row with braces
  for (const x of [1316, 1376, 1438, 1586]) o += rect(x - 4, 500 - (x - 1304) * 0.322, 8, 78 + (x - 1304) * 0.172, { fill: POST.lit, ...ol(1.6) }) + rect(x - 3, 502 - (x - 1304) * 0.322, 3, 74 + (x - 1304) * 0.172, { fill: POST.shade });
  for (const x of [1316, 1376, 1438]) o += bar(x, 478 - (x - 1304) * 0.322 + 46, x - 18, 500 - (x - 1304) * 0.322 + 6, 4, POST.shade, 1.4) + bar(x, 478 - (x - 1304) * 0.322 + 46, x + 18, 500 - (x - 1304) * 0.322 - 4, 4, POST.lit, 1.4);
  o += rect(1506, 428, 12, 120, { fill: POST.lit, ...ol(1.8) }) + rect(1507, 430, 5, 116, { fill: POST.shade });
  const LOW = { lit: '#c9895a', shade: '#4a3d62' };
  o += yPost(1316, 592, 704, 8, 14, LOW, 1.6, 22) + yPost(1376, 584, 708, 9, 16, LOW, 1.6, 24) + yPost(1438, 574, 712, 9, 17, LOW, 1.6, 26) + yPost(1512, 562, 716, 11, 18, LOW, 1.8, 28);
  // people on the walk
  o += man(1297, 696, 54) + man(1331, 702, 74, 0, true) + man(1362, 706, 80, 2) + man(1407, 712, 88, 0) + man(1474, 716, 92, 2, true);
  // the walk
  o += shape([1284, 700, 1420, 706, 1640, 726, 1640, 744, 1284, 716], '#d9a05a', 2) + shape([1284, 716, 1640, 744, 1640, 760, 1284, 728], WALK_SHADE, 2);
  return o;
}

/** The sheriff's office in the right foreground and its boardwalk. */
function sheriff(): string {
  let o = '';
  const WALLC = '#545492', BOARD = '#3c3f7e';
  // the side roof and the dark recess behind the lamp post
  o += shape([1640, 386, 1778, 412, 1778, 470, 1640, 532], '#232c6a', 2.4) + path('M1640 420L1778 440', { fill: 'none', stroke: NK, 'stroke-width': 1.6 });
  o += shape([1640, 532, 1778, 470, 1778, 762, 1640, 744], '#1c1f44', 2.4);
  o += poly([1690, 580, 1757, 576, 1757, 742, 1690, 736], { fill: '#545794' }) + path('M1690 620L1757 618M1690 660L1757 660M1690 700L1757 702', { fill: 'none', stroke: BOARD, 'stroke-width': 1.6 });
  o += rect(1712, 576, 52, 10, { fill: '#725573', ...ol(1.8) }) + glowWindow(1723, 588, 1754, 668, 2, 3, 0, 2);
  // porch roof on the left
  o += shape([1626, 538, 1757, 478, 1757, 548, 1640, 554], '#4a4f96', 2.6);
  o += path('M1660 524L1757 500M1650 540L1757 524M1700 504L1700 550M1730 492L1730 548', { fill: 'none', stroke: '#2c2f68', 'stroke-width': 1.6 });
  o += path('M1626 538L1757 478', { fill: 'none', stroke: '#d9a05a', 'stroke-width': 2.4 });
  o += shape([1640, 554, 1757, 548, 1757, 574, 1640, 584], '#4a4572', 2.4) + poly([1642, 578, 1757, 569, 1757, 573, 1642, 583], { fill: '#d9864e' });
  o += bar(1672, 622, 1650, 590, 6, '#4a3d62', 1.8) + rect(1664, 584, 15, 124, { fill: '#8a6a6c', ...ol(2.2) }) + rect(1665, 586, 6, 120, { fill: '#4a3d62' });
  // the front wall
  o += shape([1778, 455, 2010, 398, 2010, 772, 1778, 762], WALLC, 3);
  o += path('M1778 492L2010 446M1778 562L2010 540M1778 600L2010 586M1778 640L2010 634M1778 680L2010 680M1778 720L2010 724', { fill: 'none', stroke: BOARD, 'stroke-width': 2 });
  o += shape([1752, 450, 2010, 386, 2010, 404, 1752, 468], '#4a4b8a', 3) + poly([1752, 462, 2010, 399, 2010, 404, 1752, 468], { fill: '#2c2f68' });
  // lantern light on the boards
  o += circle(1878, 586, 47, { fill: '#8d644e' }) + circle(1878, 586, 30, { fill: '#eb9b3f' });
  // sign
  o += shape([1793, 490, 1987, 460, 1989, 524, 1795, 544], '#e09a55', 3) + poly([1795, 536, 1989, 516, 1989, 524, 1795, 544], { fill: '#b9703f' });
  o += signBoard([1799, 495, 1983, 467, 1985, 517, 1801, 537], ['SHERIFF'], { fill: 'none', ink: '#1f2560', stroke: 'none', sw: 0, fit: 0.9, span: 0.7, stars: true });
  for (const [x, y] of [[1800, 497], [1981, 470], [1983, 514], [1802, 533]] as const) o += circle(x, y, 2.6, { fill: NK });
  // wall lantern over the door
  o += path('M1890 562C1892 548 1884 544 1878 548', { fill: 'none', stroke: NK, 'stroke-width': 5, 'stroke-linecap': 'round' }) + hangLamp(1877, 546, 0.3, 1.8, false);
  // door with its star
  o += shape([1846, 596, 1918, 594, 1918, 762, 1846, 760], '#aa6d62', 2.6) + shape([1856, 604, 1908, 603, 1908, 762, 1856, 760], '#54353f', 2.2);
  o += star(1882, 636, 18, '#f2b441') + star(1882, 636, 18, 'none').replace('fill="none"', `fill="none" stroke="${NK}" stroke-width="1.8"`) + circle(1902, 690, 3, { fill: '#f2b441', ...ol(1.2) });
  // windows with lintels and sills
  o += rect(1790, 576, 52, 11, { fill: '#8a6a7c', ...ol(2.2) }) + glowWindow(1800, 590, 1832, 666, 2, 3, 0, 2.2) + rect(1790, 668, 52, 11, { fill: '#c9895a', ...ol(2.2) });
  o += rect(1932, 570, 70, 12, { fill: '#8a6a7c', ...ol(2.4) }) + glowWindow(1942, 585, 1992, 666, 2, 3, -1, 2.4) + rect(1932, 669, 70, 12, { fill: '#c9895a', ...ol(2.4) });
  // boardwalk
  o += shape([1690, 742, 2010, 772, 2010, 866, 1690, 806], '#5f619e', 3);
  o += path('M1690 758L2010 795M1690 774L2010 820M1690 790L2010 844M1800 752L1790 824M1920 764L1916 848', { fill: 'none', stroke: '#3c3f7e', 'stroke-width': 2 });
  o += poly([1840, 758, 1916, 764, 1940, 790, 1826, 782], { fill: '#f1a34e' });
  o += shape([1690, 806, 2010, 866, 2010, 896, 1690, 830], WALK_SHADE, 3);
  for (const [x, y, w] of [[1700, 832, 28], [1810, 854, 34], [1924, 876, 40]] as const) o += shape([x, y, x + w, y + w * 0.19, x + w, y + w * 0.19 + 26, x, y + 24], '#14163a', 2.4);
  // barrel
  o += path('M1925 702C1917 730 1919 758 1930 774L1977 774C1988 758 1990 730 1982 702Z', { fill: '#725573', ...ol(2.8) });
  o += path('M1925 702C1917 730 1919 758 1930 774L1946 774C1938 758 1936 730 1940 702Z', { fill: '#463a5c' });
  o += path('M1921 722L1986 722M1921 752L1986 752M1953 706L1953 772M1967 706L1968 772', { fill: 'none', stroke: NK, 'stroke-width': 2.2 }) + ellipse(1953.500, 701, 29, 7, { fill: '#54353f', ...ol(2.8) });
  return o;
}

/** The lamp post between the hotel and the sheriff's office. */
function rightLamp(): string {
  const DARK = '#483b5a';
  let o = hangLamp(1688, 350, 0.62, 2.6);
  o += shape([1700, 350, 1712, 348, 1760, 398, 1760, 420], DARK, 2.6) + poly([1702, 351, 1710, 350, 1759, 400, 1759, 408], { fill: '#f0a848' });
  o += shape([1757, 332, 1780, 332, 1780, 706, 1757, 706], DARK, 3) + rect(1758.500, 420, 6, 284, { fill: '#e3914b' });
  o += shape([1662, 322, 1788, 336, 1788, 356, 1668, 348, 1660, 338], '#5e486a', 3) + shape([1662, 322, 1676, 324, 1680, 349, 1668, 348, 1660, 338], '#e09a55', 2.4);
  o += shape([1754, 318, 1784, 320, 1782, 340, 1756, 338], '#6a5070', 3);
  o += shape([1757, 724, 1780, 724, 1780, 840, 1757, 836], DARK, 3) + rect(1758.500, 726, 6, 108, { fill: '#e3914b' });
  o += shape([1750, 700, 1787, 700, 1787, 728, 1750, 728], '#584366', 3) + rect(1752, 702, 9, 24, { fill: '#c97f52' });
  return o;
}

/** A saddled horse standing tied, side on, head toward the rail. `x,y` is the ground under the rump. */
function tiedHorse(x: number, y: number, k: number): string {
  const BODY = '#553639', DARK = '#1c1823', MANE = '#15141c', RIM = '#d9a845';
  const top = [2, -112, 6, -128, 20, -136, 40, -134, 58, -131, 72, -136, 90, -146, 108, -156, 120, -163, 129, -165,
    137, -154, 144, -136, 150, -120, 150, -109, 144, -104, 137, -107, 129, -117, 121, -126, 113, -124, 105, -110, 98, -96, 93, -80];
  const low = [90, -70, 88, -56, 87, -46, 88, -40, 87, -22, 88, -12, 93, -2, 93, 0, 80, 0, 81, -10, 80, -22, 79, -40, 78, -48, 76, -62, 74, -74,
    60, -72, 46, -74, 38, -80, 38, -72, 36, -58, 30, -44, 31, -24, 31, -12, 36, -2, 36, 0, 22, 0, 23, -12, 22, -26, 20, -46, 18, -58, 10, -76, 4, -94];
  let o = path(dSmooth([40, -80, 46, -60, 44, -44, 46, -24, 47, -10, 52, -1, 52, 0, 38, 0, 39, -12, 38, -24, 34, -44, 30, -66], true), { fill: DARK, ...ol(2) });
  o += path(dSmooth([98, -84, 102, -60, 100, -44, 101, -22, 102, -10, 107, -1, 107, 0, 94, 0, 95, -12, 94, -24, 92, -46, 88, -70], true), { fill: DARK, ...ol(2) });
  o += path('M3 -122C-8 -114 -11 -96 -10 -78C-9 -62 -13 -50 -17 -38C-6 -42 1 -56 4 -72C7 -88 9 -104 9 -116Z', { fill: MANE, ...ol(2) });
  o += poly([121, -161, 123, -177, 129, -163], { fill: BODY, ...ol(2) }) + poly([127, -162, 132, -176, 135, -158], { fill: BODY, ...ol(2) });
  o += path(dSmooth([...top, ...low], true), { fill: BODY, ...ol(2.2) });
  // shadow under the belly and down the legs
  o += path(dSmooth([93, -84, 84, -88, 72, -84, 58, -82, 44, -86, 30, -86, 16, -90, 4, -94, ...low.slice().reverse().flatMap((_, i, r) => (i % 2 ? [] : [r[i + 1]!, r[i]!]))], true), { fill: DARK });
  // mane, bridle and eye
  o += path(dSmooth([68, -136, 84, -146, 104, -158, 120, -168, 127, -163, 110, -152, 90, -140, 78, -132], true), { fill: MANE });
  o += path('M128 -160L139 -113M141 -121L151 -116M133 -150L145 -140', { fill: 'none', stroke: NK, 'stroke-width': 1.8 }) + circle(134, -147, 1.8, { fill: NK });
  // blanket, saddle and stirrup
  o += path('M44 -134C56 -131 68 -131 80 -136L82 -104C82 -99 79 -97 75 -97L52 -96C48 -96 46 -98 46 -102Z', { fill: '#77718f', ...ol(2) }) + path('M50 -128L76 -130L77 -104L52 -102Z', { fill: 'none', stroke: '#5a5478', 'stroke-width': 1.6 });
  o += path('M38 -138C38 -150 44 -156 50 -148C54 -142 62 -142 65 -148C66 -156 72 -158 76 -150C78 -144 78 -140 78 -136C66 -131 50 -131 38 -138Z', { fill: '#2a2233', ...ol(2) });
  o += path('M60 -134L62 -96', { fill: 'none', stroke: NK, 'stroke-width': 4 }) + path('M57 -96L67 -96L68 -84L56 -84Z', { fill: '#565074', ...ol(1.6) });
  // lamplight along the top line
  o += path('M3 -114C5 -127 12 -135 22 -136C30 -137 34 -136 38 -136M38 -140C38 -150 44 -156 50 -149M65 -149C66 -156 72 -158 76 -150M80 -138C92 -146 106 -156 120 -163M123 -175L127 -164M2 -110C-2 -96 -3 -80 -6 -62', { fill: 'none', stroke: RIM, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n4(k)})">${o}</g>`;
}

/** Two saddled horses tied at the rail. */
function hitching(): string {
  const RAIL = '#d99a55', UNDER = '#5a4c78';
  let o = '';
  const rail = (x0: number, x1: number) => {
    const y = (x: number) => 692 + (x - 1420) * 0.125;
    return shape([x0, y(x0) - 8, x1, y(x1) - 8, x1, y(x1) + 8, x0, y(x0) + 8], RAIL, 2.6) + poly([x0, y(x0) + 2, x1, y(x1) + 2, x1, y(x1) + 7, x0, y(x0) + 7], { fill: UNDER });
  };
  const postAt = (x: number, y0: number, y1: number, w: number) => rect(x - w / 2, y0, w, y1 - y0, { fill: '#574257', ...ol(2.6) }) + rect(x - w / 2 + 1.5, y0 + 2, w * 0.36, y1 - y0 - 4, { fill: '#c98a55' })
    + rect(x - w / 2 - 3, y0 - 22, w + 6, 24, { fill: '#b9783f', rx: 4, ...ol(2.6) }) + rect(x - w / 2 - 1, y0 - 9, w + 2, 9, { fill: '#5a4c78', rx: 3 });
  o += tiedHorse(1590, 800, 0.98);
  o += path('M1730 696C1726 712 1718 720 1708 728', { fill: 'none', stroke: NK, 'stroke-width': 1.8 });
  o += rail(1418, 1748) + rect(1414, 680, 14, 24, { fill: '#4a4572', ...ol(2.6) });
  o += postAt(1432, 712, 772, 16) + postAt(1566, 728, 798, 20) + postAt(1738, 752, 842, 24);
  o += tiedHorse(1447, 786, 0.92);
  o += path('M1580 692C1576 706 1570 712 1562 718', { fill: 'none', stroke: NK, 'stroke-width': 1.8 });
  return o;
}

/** A clump of sage: a fan of broad pointed leaves, dark ones behind lighter ones. */
function sage(x: number, y: number, r: number, count: number, seed: number, sw = 3.4, a0 = -1.25, a1 = 1.25): string {
  const rnd = rng(seed);
  const leaf = (a: number, len: number, w: number, fill: string) => {
    const tx = x + Math.sin(a) * len, ty = y - Math.cos(a) * len, px = Math.cos(a) * w, py = Math.sin(a) * w;
    const mx = x + Math.sin(a) * len * 0.45, my = y - Math.cos(a) * len * 0.45;
    return path(`M${n(x - px * 0.5)} ${n(y - py * 0.5)}Q${n(mx - px * 1.3)} ${n(my - py * 1.3)} ${n(tx)} ${n(ty)}Q${n(mx + px * 1.1)} ${n(my + py * 1.1)} ${n(x + px * 0.5)} ${n(y + py * 0.5)}Z`, { fill, ...ol(sw) });
  };
  let back = '', front = '';
  for (let i = 0; i < count; i++) {
    const a = a0 + (a1 - a0) * ((i + 0.2 + rnd() * 0.6) / count);
    const len = r * (0.72 + rnd() * 0.28);
    front += leaf(a, len, r * 0.13, '#47689b');
  }
  return back + front;
}

/** A sage bush as one leafy mass: a ragged crown of leaf tips, with dark gaps between the sprays inside. */
function bush(cx: number, base: number, w: number, h: number, seed: number, sw = 3.6): string {
  const rnd = rng(seed), teeth = Math.max(7, Math.round(w / 16));
  const at = (a: number, k: number): [number, number] => [cx + Math.sin(a) * (w / 2) * k, base - Math.cos(a) * h * k];
  let d = `M${n(cx - w * 0.42)} ${n(base)}`;
  for (let i = 0; i < teeth; i++) {
    const a0 = -1.5 + (3 * i) / teeth, a1 = -1.5 + (3 * (i + 0.5 + (rnd() - 0.5) * 0.3)) / teeth, a2 = -1.5 + (3 * (i + 1)) / teeth;
    const [vx, vy] = at(a0, 0.7 + rnd() * 0.08), [tx, ty] = at(a1 + (a1 > 0 ? 0.08 : -0.08), 0.92 + rnd() * 0.2), [wx, wy] = at(a2, 0.7);
    d += `L${n(vx)} ${n(vy)}Q${n((vx + tx) / 2 - (ty - vy) * 0.12)} ${n((vy + ty) / 2)} ${n(tx)} ${n(ty)}L${n(wx)} ${n(wy)}`;
  }
  d += `L${n(cx + w * 0.42)} ${n(base)}Z`;
  let o = path(d, { fill: '#47689b', ...ol(sw) });
  const gaps = Math.max(4, Math.round(w / 28));
  for (let i = 0; i < gaps; i++) {
    const a = -1.1 + (2.2 * (i + 0.3 + rnd() * 0.4)) / gaps, [x0, y0] = at(a, 0.16), [x1, y1] = at(a + 0.1, 0.62 + rnd() * 0.16), [mx, my] = at(a - 0.16, 0.38);
    o += path(`M${n(x0)} ${n(y0)}Q${n(mx)} ${n(my)} ${n(x1)} ${n(y1)}Q${n((x0 + x1) / 2 + w * 0.07)} ${n((y0 + y1) / 2 + h * 0.05)} ${n(x0)} ${n(y0)}Z`, { fill: '#17214c' });
  }
  return o + path(`M${n(cx - w * 0.42)} ${n(base)}Q${n(cx)} ${n(base - h * 0.2)} ${n(cx + w * 0.42)} ${n(base)}Z`, { fill: '#17214c' });
}

/** A faceted rock: the whole outline in shadow, then its moonlit top. */
function rock(all: number[], top: number[], sw = 3.4): string {
  return shape(all, '#212758', sw) + shape(top, '#5162b2', sw * 0.7);
}

/** Sage and rocks nearest the camera. */
function foreground(): string {
  let o = '';
  // left: sage round the lamp post and three low rocks out in the street
  o += bush(150, 1000, 190, 120, 12) + bush(36, 1010, 170, 150, 11) + bush(250, 1010, 200, 140, 13) + bush(340, 1000, 110, 64, 14, 3);
  o += rock([285, 882, 300, 866, 330, 856, 370, 858, 392, 872, 388, 882], [300, 866, 330, 856, 370, 858, 345, 868], 2.8);
  o += rock([456, 922, 474, 908, 500, 904, 530, 906, 548, 922], [474, 908, 500, 904, 530, 906, 504, 914], 2.4);
  o += rock([357, 954, 372, 942, 395, 938, 420, 942, 433, 954], [372, 942, 395, 938, 420, 942, 398, 948], 2.4);
  o += rock([479, 958, 495, 948, 520, 946, 547, 958], [495, 948, 520, 946, 530, 952, 504, 953], 2.2);
  // right: small rocks, the big rock and the sage in front of it
  o += rock([1292, 962, 1308, 950, 1330, 946, 1348, 962], [1308, 950, 1330, 946, 1338, 954, 1316, 956], 2.4);
  o += rock([1244, 1008, 1262, 992, 1290, 990, 1308, 1008], [1262, 992, 1290, 990, 1298, 1000, 1270, 1002], 2.4);
  o += rock([1196, 1064, 1210, 1046, 1250, 1030, 1296, 1044, 1312, 1062], [1210, 1046, 1250, 1030, 1296, 1044, 1250, 1052], 3);
  o += rock([1415, 1042, 1450, 966, 1476, 948, 1640, 897, 1702, 946, 1730, 1010, 1720, 1140, 1480, 1140], [1450, 966, 1476, 948, 1640, 897, 1702, 946, 1596, 976, 1530, 990], 4);
  o += shape([1415, 1042, 1450, 966, 1530, 990, 1500, 1052], '#4558a6', 2.8);
  o += rock([1305, 1100, 1336, 1046, 1410, 1034, 1466, 1050, 1498, 1088, 1440, 1120, 1330, 1114], [1336, 1046, 1410, 1034, 1466, 1050, 1400, 1066, 1348, 1080], 4);
  o += bush(1700, 1100, 200, 190, 21, 4) + bush(1790, 1140, 300, 260, 22, 4) + bush(1985, 1150, 230, 170, 23, 4);
  o += sage(1560, 1160, 150, 6, 25, 4, -1, 1) + sage(1800, 1170, 170, 7, 26, 4, -1, 1.1) + sage(1960, 1180, 170, 6, 27, 4, -1, 0.8);
  return o;
}

/** Hoof dust, pale blue in the moonlight. */
function dust(): string {
  return poly([512, 1140, 518, 1092, 550, 1064, 568, 1030, 590, 996, 630, 984, 680, 992, 700, 1022, 680, 1048, 712, 1066, 730, 1100, 722, 1140], { fill: '#849bd9' })
    + poly([640, 1140, 646, 1104, 672, 1088, 716, 1094, 730, 1140], { fill: '#9db2e6' });
}

export function render(): string {
  return svgDoc([
    backdrop(),
    farStreet(),
    lightPools(),
    saloon(),
    hotel(),
    sheriff(),
    hitching(),
    rightLamp(),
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
