// Conversation and trade: the general store, Hattie Moss in her oval frame, what she says,
// the numbered replies and her price list. Design: Same-art-direction-as-the-reference-exac5.png
import {
  GOOD, INK, PAPER, PAPER_LIGHT, circle, clip, dSmooth, ellipse, g, line, paper, path, poly, rect, svgDoc, text,
} from '@dustline/render';
import { diamondRule, fitText, hud, timber } from './notices.ts';

const SHEET = '#fbe2bc';
const WALL = '#5a383a', WALL_DARK = '#3e262c', WALL_LINE = '#2e1c22';
const BEAM = '#70443e', BEAM_LIT = '#8f5741', BEAM_DARK = '#4c2e32';
const WOOD = '#b4643c', WOOD_LIT = '#cf7f48', WOOD_DARK = '#8a4832';
const PEWTER = '#8f7f88', PEWTER_LIT = '#ab9ca0', PEWTER_DARK = '#5f5060';
const OL = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' } as const;
const OL2 = { stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' } as const;

/** Rafters and the dark loft above the store: warm rafters over mauve planks and ties, black gaps between. */
function ceiling(): string {
  const DARK = '#282225', MAUVE = '#5a3a42', MAUVE_LIT = '#684650', RAFTER = '#7c4a42', RAFTER_LIT = '#96583f';
  const crack = '#33222a';
  let out = rect(0, 0, 2000, 262, { fill: DARK });
  const plank = (p: number[], fill = MAUVE) => poly(p, { fill, ...OL2 });
  // loft planks running back into the dark
  out += plank([60, 0, 250, 0, 262, 20, 60, 20]) + plank([650, 0, 830, 0, 830, 16, 700, 18]);
  out += plank([976, 105, 1081, 80, 1333, 130, 1333, 150, 1060, 140]) + plank([1081, 77, 1298, 35, 1480, 91, 1480, 115, 1298, 70]);
  out += plank([1298, 31, 1452, 0, 1550, 0, 1550, 28, 1480, 42]) + plank([1608, 105, 1783, 42, 1783, 105, 1664, 130]);
  out += plank([1640, 0, 1783, 0, 1783, 30, 1700, 40], MAUVE_LIT);
  // ties across the room and the short posts that carry them
  out += plank([1333, 130, 1515, 130, 1515, 210, 1333, 210]) + plank([1335, 130, 1783, 116, 1783, 150, 1335, 168], MAUVE_LIT);
  out += plank([1390, 182, 1783, 158, 1783, 210, 1384, 231]);
  out += plank([72, 52, 557, 125, 553, 150, 72, 84]) + poly([72, 52, 557, 125, 556, 133, 72, 60], { fill: MAUVE_LIT });
  out += plank([564, 168, 614, 160, 614, 212, 564, 212]) + plank([627, 220, 676, 220, 676, 256, 627, 256]);
  // rafters that catch the lantern light
  out += poly([249, -4, 515, -4, 753, 78, 697, 105, 263, 20], { fill: RAFTER, ...OL2 }) + poly([300, -4, 515, -4, 753, 78, 742, 84], { fill: '#8a5044' });
  out += poly([543, 171, 557, 126, 788, 74, 1000, 62, 1330, -4, 1440, -4, 1000, 100, 760, 133], { fill: RAFTER, ...OL2 });
  out += poly([760, 133, 788, 74, 1000, 62, 1330, -4, 1380, -4, 1000, 80, 800, 108], { fill: RAFTER_LIT });
  out += poly([1783, -4, 1860, -4, 2004, 42, 2004, 77], { fill: RAFTER, ...OL2 });
  out += plank([1846, 150, 2004, 126, 2004, 172, 1846, 182], '#6e4446');
  // deep checks in the timber
  out += path(lick(330, 14, 520, 52, 3) + lick(470, 30, 690, 84, 2.5) + lick(600, 150, 760, 118, 3) + lick(820, 98, 990, 78, 2.5) + lick(1060, 60, 1260, 22, 2.5)
    + lick(120, 74, 330, 104, 2.5) + lick(1380, 150, 1560, 142, 2.5) + lick(1450, 206, 1700, 190, 2.5) + lick(1100, 110, 1250, 130, 2) + lick(1340, 60, 1440, 86, 2), { fill: crack });
  return out;
}

/** The plank wall behind everything, with its posts. */
function backWall(): string {
  let out = rect(0, 150, 2000, 981, { fill: WALL });
  let d = '';
  for (let x = 596; x < 1860; x += 74) d += `M${x} 160L${x} 1131`;
  out += path(d, { fill: 'none', stroke: WALL_LINE, 'stroke-width': 3 });
  out += rect(540, 150, 1320, 80, { fill: WALL_DARK, opacity: 0.75 });
  out += rect(540, 222, 1320, 34, { fill: BEAM_DARK, ...OL2 });
  // lower wall panelling and the shadow under the papers
  out += rect(200, 918, 1700, 213, { fill: '#633c3c' });
  let p = '';
  for (let x = 240; x < 1880; x += 92) p += `M${x} 930L${x} 1131`;
  out += path(p, { fill: 'none', stroke: WALL_LINE, 'stroke-width': 3 });
  out += rect(200, 1040, 600, 16, { fill: WALL_DARK }) + rect(200, 918, 1700, 14, { fill: WALL_DARK });
  // posts
  out += timber(1784, 108, 58, 160, { fill: BEAM, grain: WALL_LINE, vertical: true, seed: 3 });
  out += timber(558, 900, 50, 240, { fill: WOOD_DARK, grain: WALL_LINE, vertical: true, seed: 4 });
  out += timber(246, 940, 76, 200, { fill: '#7a4638', grain: WALL_LINE, vertical: true, planks: 2, seed: 5 });
  return out;
}

/** A lidded pewter jar. `x` is its left side and `y` the shelf it stands on. */
function jar(x: number, y: number, w: number, h: number): string {
  // warm stoneware: lit on the left, a shadowed right side, a shoulder and a flat lid
  return rect(x, y - h, w, h, { rx: 7, fill: '#b98a74', ...OL2 })
    + rect(x + w * 0.5, y - h + 2, w * 0.48, h - 4, { rx: 5, fill: '#8f6c68' })
    + path(`M${x + 3} ${y - h + 12}H${x + w - 3}`, { fill: 'none', stroke: INK, 'stroke-width': 1.6 })
    + rect(x + w * 0.14, y - h - 13, w * 0.72, 15, { rx: 4, fill: '#c09480', ...OL2 })
    + rect(x + w * 0.5, y - h - 11, w * 0.34, 11, { rx: 3, fill: '#96706a' });
}

/** A corked bottle standing on a shelf. */
function bottle(x: number, y: number, w: number, h: number): string {
  const d = `M${x} ${y}L${x} ${y - h * 0.55}C${x} ${y - h * 0.72} ${x + w * 0.32} ${y - h * 0.72} ${x + w * 0.34} ${y - h * 0.82}L${x + w * 0.34} ${y - h * 0.94}L${x + w * 0.66} ${y - h * 0.94}L${x + w * 0.66} ${y - h * 0.82}C${x + w * 0.68} ${y - h * 0.72} ${x + w} ${y - h * 0.72} ${x + w} ${y - h * 0.55}L${x + w} ${y}Z`;
  return path(d, { fill: '#8a6e74', ...OL2 }) + rect(x + w * 0.62, y - h * 0.5, w * 0.3, h * 0.46, { fill: '#634e57', opacity: 0.8 })
    + rect(x + w * 0.1, y - h * 0.5, w * 0.16, h * 0.4, { fill: '#ab918c', opacity: 0.8 })
    + rect(x + w * 0.36, y - h, w * 0.28, h * 0.08, { fill: '#b98a5a', ...OL2 });
}

/** A stack of cartons, each `[x, y, w, h]`. */
function cartons(list: number[][], fill = WOOD, shade = WOOD_DARK): string {
  return list.map(([x, y, w, h]) => rect(x!, y!, w!, h!, { fill, ...OL2 }) + rect(x! + w! * 0.6, y! + 2, w! * 0.4 - 2, h! - 4, { fill: shade, opacity: 0.6 })).join('');
}

/** The shelves on the left with jars, bottles, cartons and the hanging skillet. */
function shelves(): string {
  let out = rect(72, 100, 490, 860, { fill: '#2a2226' });
  // jars and cartons on the top shelf
  out += jar(100, 200, 82, 72) + jar(198, 214, 82, 78) + jar(296, 228, 74, 66) + rect(374, 190, 54, 50, { rx: 4, fill: '#9a7a70', ...OL2 }) + rect(380, 180, 42, 12, { rx: 3, fill: '#b08e80', ...OL2 });
  out += cartons([[400, 150, 72, 96], [472, 190, 40, 34], [512, 196, 38, 30], [472, 224, 40, 34], [512, 226, 38, 32]]);
  out += poly([72, 195, 200, 204, 550, 250, 550, 286, 72, 232], { fill: '#a15c45', ...OL }) + poly([72, 195, 200, 204, 550, 250, 550, 260, 72, 206], { fill: '#c47650' });
  // second shelf: bottles
  out += bottle(74, 366, 44, 100) + bottle(126, 370, 58, 104);
  out += poly([72, 366, 330, 372, 330, 402, 72, 398], { fill: '#8a4a3c', ...OL }) + poly([72, 366, 330, 372, 330, 380, 72, 374], { fill: '#a96046' });
  // lower shelves with cartons
  out += cartons([[108, 468, 60, 52], [112, 596, 54, 36], [76, 632, 74, 62], [150, 640, 30, 54]], '#8f5540', '#6a3c34');
  out += rect(72, 520, 150, 24, { fill: WOOD_DARK, ...OL2 }) + rect(72, 694, 150, 24, { fill: WOOD_DARK, ...OL2 });
  out += cartons([[150, 716, 60, 40], [470, 720, 90, 90]], '#8f5540', '#6a3c34');
  out += rect(140, 756, 100, 22, { fill: WOOD_DARK, ...OL2 });
  // the corner post
  out += timber(-4, 84, 76, 1050, { fill: WOOD, grain: '#7a3c2c', vertical: true, planks: 2, seed: 2, stroke: 3, density: 0.9 });
  out += rect(-4, 84, 26, 1050, { fill: '#9a5240' }) + rect(-4, 84, 76, 500, { fill: '#5a2c30', opacity: 0.22 });
  out += poly([72, 84, 140, 84, 72, 150], { fill: WOOD_DARK, ...OL2 });
  // skillet on its hook
  out += path('M52 232C40 224 34 240 44 250C52 256 60 246 54 240', { fill: 'none', stroke: INK, 'stroke-width': 9, 'stroke-linecap': 'round' })
    + path('M52 232C40 224 34 240 44 250C52 256 60 246 54 240', { fill: 'none', stroke: '#5c454c', 'stroke-width': 4, 'stroke-linecap': 'round' });
  out += poly([38, 252, 52, 252, 56, 376, 40, 378], { fill: '#5c454c', ...OL2 }) + poly([38, 370, 58, 368, 62, 398, 36, 400], { fill: '#936e67', ...OL2 });
  out += ellipse(48, 484, 62, 98, { fill: '#5c454c', ...OL, 'stroke-width': 4 }) + ellipse(52, 482, 50, 84, { fill: '#936e67', ...OL2 })
    + path('M20 430C28 404 54 396 78 410C50 408 32 420 20 430Z', { fill: '#ab8a80', opacity: 0.8 })
    + path('M60 530l14 -4M34 540l10 4', { fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' });
  return out;
}

/** A barrel: staves, two pewter hoops and an open top. `cx` is its middle, `top` the rim. */
function barrel(cx: number, top: number, w: number, h: number, open: boolean, h1 = 0.12, h2 = 0.62): string {
  const STAVE = '#b87048';
  const x0 = cx - w / 2, x1 = cx + w / 2, b = w * 0.1;
  let out = path(`M${x0} ${top}C${x0 - b} ${top + h * 0.3} ${x0 - b} ${top + h * 0.7} ${x0} ${top + h}L${x1} ${top + h}C${x1 + b} ${top + h * 0.7} ${x1 + b} ${top + h * 0.3} ${x1} ${top}Z`, { fill: STAVE, ...OL, 'stroke-width': 4 });
  out += path(`M${cx + w * 0.18} ${top}C${cx + w * 0.24} ${top + h * 0.3} ${cx + w * 0.24} ${top + h * 0.7} ${cx + w * 0.18} ${top + h}L${x1} ${top + h}C${x1 + b} ${top + h * 0.7} ${x1 + b} ${top + h * 0.3} ${x1} ${top}Z`, { fill: WOOD_DARK, opacity: 0.6 });
  let d = '';
  for (let i = 1; i < 6; i++) {
    const t = i / 6 - 0.5, x = cx + t * w;
    d += `M${x} ${top}C${x + t * b * 2.4} ${top + h * 0.3} ${x + t * b * 2.4} ${top + h * 0.7} ${x} ${top + h}`;
  }
  out += path(d, { fill: 'none', stroke: INK, 'stroke-width': 2 });
  const hoop = (y: number, hh: number) => path(`M${x0 - b * 0.5} ${y}C${cx - w * 0.2} ${y + 14} ${cx + w * 0.2} ${y + 14} ${x1 + b * 0.5} ${y}L${x1 + b * 0.62} ${y + hh}C${cx + w * 0.2} ${y + hh + 14} ${cx - w * 0.2} ${y + hh + 14} ${x0 - b * 0.62} ${y + hh}Z`, { fill: '#6e545c', ...OL })
    + path(`M${x0 - b * 0.5} ${y}C${cx - w * 0.2} ${y + 14} ${cx + w * 0.2} ${y + 14} ${cx + w * 0.2} ${y + 10}L${cx + w * 0.2} ${y + 18}C${cx - w * 0.1} ${y + 20} ${cx - w * 0.3} ${y + 14} ${x0 - b * 0.5} ${y + 8}Z`, { fill: '#8d6c6a', opacity: 0.9 });
  out += hoop(top + h * h1, h * 0.13) + hoop(top + h * h2, h * 0.13);
  out += ellipse(cx, top, w / 2, w * 0.085, { fill: WOOD_LIT, ...OL, 'stroke-width': 4 });
  if (open) out += ellipse(cx, top + 2, w * 0.4, w * 0.055, { fill: WOOD_DARK, ...OL2 });
  return out;
}

/** Barrels, the crate and the counter with its ledger and bowl. */
function foreground(): string {
  let out = '';
  out += barrel(20, 732, 210, 170, true);
  out += barrel(48, 892, 290, 300, true, 0.05, 0.33);
  // crate
  out += rect(600, 930, 210, 190, { fill: '#2a2024' }) + rect(650, 928, 130, 22, { fill: '#8a5040', ...OL2 }) + timber(614, 948, 188, 34, { fill: '#b06a48', grain: '#6a3428', seed: 7 });
  out += timber(628, 982, 160, 118, { fill: '#a86446', grain: '#6a3428', vertical: true, planks: 4, seed: 8 });
  out += poly([700, 1092, 760, 990, 778, 990, 718, 1092], { fill: WOOD, ...OL2 }) + rect(614, 1092, 188, 20, { fill: WOOD_DARK, ...OL2 });
  // right-hand wall furniture under the window
  out += rect(1858, 700, 150, 260, { fill: '#5e3a40' }) + path('M1881 712V806M1935 712V806M1982 712V806M1900 846V960M1960 846V960', { fill: 'none', stroke: '#2e1c22', 'stroke-width': 3 });
  out += rect(1858, 700, 150, 12, { fill: '#2e1c22' });
  // a lidded box and a shallow tray on the lower shelf
  out += rect(1860, 746, 58, 62, { fill: '#8a5040', ...OL2 }) + rect(1896, 748, 20, 58, { fill: '#6e3e38' }) + line(1896, 746, 1896, 808, { stroke: INK, 'stroke-width': 2 });
  out += rect(1858, 731, 64, 16, { fill: '#a05a3c', ...OL2 }) + rect(1860, 733, 60, 5, { fill: '#b86c44' });
  out += path('M1942 786L2004 782L2004 810L1950 810Z', { fill: '#b87a4a', ...OL2 }) + path('M1940 786C1960 780 1985 780 2004 780L2004 788L1944 790Z', { fill: '#cf9058', ...OL2 });
  out += rect(1858, 808, 150, 30, { fill: '#96583f', ...OL2 }) + rect(1860, 810, 146, 7, { fill: '#b86c44' }) + path(lick(1930, 826, 1960, 827, 2.5), { fill: '#4a2a28' });
  out += rect(1858, 838, 150, 9, { fill: '#2e1c22' }) + rect(1858, 847, 150, 26, { fill: '#6e3a38', ...OL2 }) + rect(1936, 876, 30, 34, { fill: '#6e4238' });
  // the sill board over it
  out += rect(1858, 657, 150, 44, { fill: '#6e4238', ...OL2 }) + rect(1860, 659, 146, 7, { fill: '#c8723f' }) + path(lick(1880, 682, 1930, 683, 2.5), { fill: '#3a2226' });
  // counter
  out += rect(800, 1076, 1204, 60, { fill: '#241c20' });
  let d = '';
  for (let x = 806; x < 2000; x += 78) out += rect(x, 1100 + (x - 806) * 0.012, 70, 40, { fill: x === 806 ? '#a05a40' : '#7a3e38' });
  out += poly([776, 1019, 800, 1010, 877, 1008, 1280, 972, 1640, 950, 2004, 944, 2004, 1060, 1280, 1042, 780, 1034], { fill: '#ee8d54', ...OL, 'stroke-width': 4 });
  out += poly([1000, 998, 1280, 972, 1640, 950, 2004, 944, 2004, 962, 1640, 968, 1280, 990], { fill: '#f49a5e' });
  out += path(lick(900, 1012, 990, 1012, 3) + lick(1030, 1010, 1160, 1012, 3) + lick(1200, 1018, 1290, 1016, 3) + lick(1320, 1026, 1460, 1024, 3) + lick(1420, 966, 1560, 964, 2.5)
    + lick(1280, 1000, 1400, 1006, 2.5) + lick(1500, 1034, 1620, 1038, 3) + lick(1860, 1040, 1990, 1042, 3) + lick(1900, 990, 1990, 986, 2.5), { fill: '#6a3428' });
  out += poly([776, 1034, 1280, 1042, 2004, 1060, 2004, 1110, 1280, 1086, 800, 1074, 778, 1066], { fill: '#8c4a40', ...OL, 'stroke-width': 4 });
  out += poly([1500, 1048, 2004, 1062, 2004, 1110, 1700, 1100], { fill: '#7e3e3a' });
  out += path(lick(800, 1040, 860, 1043, 3) + lick(850, 1050, 910, 1052, 3) + lick(1345, 1073, 1530, 1076, 3.5) + lick(1680, 1058, 1780, 1062, 3) + lick(1800, 1074, 1900, 1080, 3) + lick(1040, 1056, 1120, 1058, 2.5), { fill: '#4a2428' });
  // ledger
  out += poly([1562, 1000, 1640, 952, 1866, 966, 1812, 1018], { fill: '#a07c78', ...OL }) + poly([1650, 962, 1840, 974, 1800, 1010, 1790, 1000, 1640, 990], { fill: '#94706e' });
  out += poly([1562, 1000, 1812, 1018, 1812, 1034, 1562, 1022], { fill: '#6e4c54', ...OL }) + poly([1812, 1018, 1866, 966, 1868, 984, 1812, 1034], { fill: '#ecd6a8', ...OL2 });
  out += path('M1818 1022L1864 976M1818 1028L1866 980', { fill: 'none', stroke: '#b89868', 'stroke-width': 1.5 });
  out += poly([1596, 1002, 1670, 954, 1690, 956, 1616, 1004, 1616, 1026, 1596, 1024], { fill: '#b8703e', ...OL2 });
  out += poly([1692, 1010, 1726, 988, 1752, 990, 1724, 1012, 1724, 1032, 1692, 1030], { fill: '#c26a3a', ...OL2 });
  // bowl
  out += ellipse(1930, 1000, 60, 8, { fill: '#5a2c2c' });
  out += path('M1884 920C1890 970 1930 1002 2004 1002L2004 912Z', { fill: '#c8763c', ...OL, 'stroke-width': 4 })
    + path('M1900 950C1916 984 1950 998 2004 1000L2004 980C1960 980 1924 970 1900 950Z', { fill: '#a85a32' })
    + ellipse(1960, 918, 78, 14, { fill: '#eab274', ...OL }) + ellipse(1964, 920, 62, 8, { fill: '#a8683a' });
  return out;
}

/** The window on the right, looking out at the evening mesas: two sashes, the lower one standing a little proud. */
function storeWindow(): string {
  const c = clip('ct-window', rect(1892, 240, 112, 402));
  const BAR = '#3e2630';
  let out = `<defs>${c.def}</defs>`;
  out += poly([1834, 196, 2004, 174, 2004, 209, 1839, 232], { fill: '#7a4a42', ...OL }) + poly([1880, 227, 2004, 209, 2004, 222, 1890, 239], { fill: '#b8663e', ...OL2 }) + path(lick(1870, 206, 1960, 194, 2.5), { fill: '#3a2226' });
  out += timber(1848, 230, 44, 430, { fill: '#7a4a3c', grain: WALL_LINE, vertical: true, seed: 12 }) + rect(1880, 236, 13, 422, { fill: '#e8935a', ...OL2 });
  out += g({ 'clip-path': c.ref },
    rect(1892, 234, 112, 100, { fill: '#fbb179' }), rect(1892, 330, 112, 110, { fill: '#fcdca6' }),
    path('M1913 352Q1940 344 1966 350Q1940 356 1913 352Z', { fill: '#fbc98c' }),
    // the near butte with its spire, seen through the upper sash
    poly([1915, 433, 1924, 424, 1930, 412, 1932, 392, 1940, 390, 1942, 408, 1947, 404, 1950, 382, 1990, 380, 1996, 404, 2004, 416, 2004, 433], { fill: '#f48c54' }),
    poly([1978, 381, 1990, 380, 1996, 404, 2004, 416, 2004, 433, 1986, 433, 1982, 404], { fill: '#a04f59' }), poly([1936, 391, 1940, 390, 1942, 408, 1944, 430, 1938, 430], { fill: '#c8604c' }),
    path('M1958 388V426M1966 386V430', { fill: 'none', stroke: '#d0683f', 'stroke-width': 2 }),
    // the far country through the lower sash
    rect(1892, 440, 112, 70, { fill: '#fcb970' }),
    poly([1912, 509, 1916, 484, 1922, 481, 1938, 481, 1942, 498, 1950, 509], { fill: '#d98a80' }), poly([1978, 520, 1982, 500, 2004, 497, 2004, 520], { fill: '#c0708a' }),
    rect(1892, 506, 112, 40, { fill: '#f4a37c' }), path('M1908 520H1950M1962 530H2004', { fill: 'none', stroke: '#e08a78', 'stroke-width': 3 }),
    rect(1892, 546, 112, 100, { fill: '#fcb868' }), rect(1892, 600, 112, 46, { fill: '#fbb060' }),
    path('M1912 572L1944 570M1962 584L2004 580M1962 588L1990 590', { fill: 'none', stroke: '#e0885a', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
  // upper sash
  out += rect(1893, 240, 18, 198, { fill: BAR, ...OL2 }) + rect(1969, 240, 10, 198, { fill: BAR, ...OL2 }) + rect(1913, 316, 95, 11, { fill: BAR, ...OL2 });
  // lower sash, in front
  out += rect(1892, 436, 116, 17, { fill: '#5a3a40', ...OL2 }) + rect(1892, 453, 14, 190, { fill: BAR, ...OL2 }) + rect(1948, 453, 10, 190, { fill: BAR, ...OL2 }) + rect(1906, 547, 102, 11, { fill: BAR, ...OL2 });
  out += rect(1892, 240, 116, 404, { fill: 'none', stroke: INK, 'stroke-width': 4 });
  return out;
}

/** The hurricane lantern hanging from the rafters. */
function lantern(): string {
  const cx = 1558;
  let out = `<g transform="translate(${cx} 0) scale(1.0) translate(${-cx} 0)">`;
  // bail and hanger
  out += path(`M${cx - 22} 62C${cx - 24} 20 ${cx - 14} 4 ${cx - 10} -6M${cx + 22} 62C${cx + 24} 20 ${cx + 14} 4 ${cx + 10} -6`, { fill: 'none', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' });
  out += path(`M${cx - 22} 62C${cx - 24} 20 ${cx - 14} 4 ${cx - 10} -6M${cx + 22} 62C${cx + 24} 20 ${cx + 14} 4 ${cx + 10} -6`, { fill: 'none', stroke: '#b4602e', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
  // guard wires
  out += path(`M${cx - 30} 84C${cx - 62} 100 ${cx - 62} 160 ${cx - 40} 178M${cx + 30} 84C${cx + 62} 100 ${cx + 62} 160 ${cx + 40} 178`, { fill: 'none', stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' });
  out += path(`M${cx - 30} 84C${cx - 62} 100 ${cx - 62} 160 ${cx - 40} 178M${cx + 30} 84C${cx + 62} 100 ${cx + 62} 160 ${cx + 40} 178`, { fill: 'none', stroke: '#cf7434', 'stroke-width': 5, 'stroke-linecap': 'round' });
  // globe
  out += path(`M${cx - 24} 96C${cx - 46} 112 ${cx - 44} 150 ${cx - 28} 166L${cx + 28} 166C${cx + 44} 150 ${cx + 46} 112 ${cx + 24} 96Z`, { fill: '#f7d27a', ...OL });
  out += path(`M${cx - 12} 100C${cx - 26} 116 ${cx - 24} 148 ${cx - 14} 164L${cx + 14} 164C${cx + 24} 148 ${cx + 26} 116 ${cx + 12} 100Z`, { fill: '#fbe6a0' });
  out += path(`M${cx} 112C${cx - 14} 130 ${cx - 12} 150 ${cx} 158C${cx + 12} 150 ${cx + 14} 130 ${cx} 112Z`, { fill: '#fff6cc' });
  // cap and chimney
  out += rect(cx - 12, 42, 24, 16, { rx: 4, fill: '#8a4628', ...OL }) + poly([cx - 26, 58, cx + 26, 58, cx + 34, 84, cx - 34, 84], { fill: '#b4602e', ...OL })
    + poly([cx + 6, 58, cx + 26, 58, cx + 34, 84, cx + 12, 84], { fill: '#8a4628', opacity: 0.7 }) + rect(cx - 30, 84, 60, 12, { rx: 3, fill: '#cf7434', ...OL });
  // burner and font
  out += rect(cx - 30, 164, 60, 14, { rx: 3, fill: '#cf7434', ...OL }) + poly([cx - 40, 178, cx + 40, 178, cx + 50, 204, cx - 50, 204], { fill: '#b4602e', ...OL })
    + poly([cx + 10, 178, cx + 40, 178, cx + 50, 204, cx + 16, 204], { fill: '#8a4628', opacity: 0.7 })
    + ellipse(cx, 206, 54, 11, { fill: '#9a4e2a', ...OL }) + circle(cx + 2, 171, 4, { fill: '#8a4628', ...OL2 });
  return out + '</g>';
}

/** Places a drawing made in a 1000-unit-wide working window at `x,y`, `w` canvas pixels wide. */
function win(x: number, y: number, w: number, ...children: string[]): string {
  return g({ transform: `translate(${x} ${y}) scale(${w / 1000})` }, ...children);
}

/** Path data for a brush lick: a curved stroke that tapers to a point at both ends. */
function lick(x0: number, y0: number, x1: number, y1: number, w: number, bend = 0): string {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const c = (k: number) => `${(mx + nx * k).toFixed(1)} ${(my + ny * k).toFixed(1)}`;
  return `M${x0} ${y0}Q${c(bend * 2 + w)} ${x1} ${y1}Q${c(bend * 2 - w)} ${x0} ${y0}Z`;
}

const SKIN = '#f8a66d', SKIN_SHADE = '#ea905c', HAIR = '#85553a', HAIR_LIT = '#a56c47', HAIR_DARK = '#2b1d1c';
const BLOUSE = '#ad5646', BLOUSE_DARK = '#8a4236', APRON = '#f6cc9e', APRON_LOW = '#edba8c', PEARL = '#f9e4b0';

/** Hattie's neck, in the head's working window; drawn first so the collar closes over it. */
function hattieNeck(): string {
  return win(190, 250, 280, poly([395, 850, 402, 1000, 380, 1100, 780, 1100, 742, 1000, 768, 870, 600, 780], { fill: SKIN, stroke: INK, 'stroke-width': 9, 'stroke-linejoin': 'round' }));
}

/** Hattie's head, drawn in a working window that maps to canvas 190,250 and is 280 px wide. */
function hattieHead(): string {
  const o = { stroke: INK, 'stroke-width': 11, 'stroke-linejoin': 'round' } as const;
  const pen = { fill: 'none', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
  const thin = { ...pen, 'stroke-width': 4.5 } as const;
  let out = '';
  // the whole head of hair: the swept-up wave on top, the rolled mass over the ear, the bun low behind, the loose curls on the far side
  out += path(dSmooth([500, 150, 550, 115, 600, 98, 650, 92, 700, 100, 735, 120, 760, 150, 772, 178, 782, 166, 820, 162, 855, 180, 880, 215, 882, 245, 872, 274, 884, 279, 920, 285, 960, 305,
    987, 340, 997, 380, 992, 430, 978, 470, 992, 520, 995, 570, 985, 620, 962, 660, 975, 700, 990, 750, 985, 800, 960, 835, 935, 855, 932, 875, 950, 888, 928, 892, 912, 870, 915, 840,
    945, 810, 958, 775, 945, 740, 915, 715, 895, 720, 850, 700, 700, 700, 450, 760, 412, 860, 400, 895, 360, 910, 325, 925, 280, 935, 240, 925, 210, 905, 165, 890, 140, 870, 120, 830,
    108, 790, 108, 750, 120, 715, 150, 692, 128, 675, 100, 645, 85, 600, 83, 550, 90, 520, 110, 495, 130, 478, 165, 456, 207, 447, 192, 400, 200, 365, 225, 345, 260, 335, 287, 333,
    296, 322, 300, 300, 310, 250, 330, 210, 370, 175, 425, 155, 475, 150], true), { fill: HAIR, ...o });
  // the bun and the hair under the roll lie in shadow
  out += path(dSmooth([150, 692, 178, 668, 212, 650, 240, 620, 275, 596, 320, 575, 380, 540, 440, 482, 478, 440, 486, 470, 462, 522, 445, 560, 430, 640, 440, 720, 470, 790, 430, 850, 412, 872, 400, 895,
    360, 910, 325, 925, 280, 935, 240, 925, 210, 905, 165, 890, 140, 870, 120, 830, 108, 790, 108, 750, 120, 715], true), { fill: HAIR_DARK });
  out += path(dSmooth([135, 712, 172, 700, 198, 720, 190, 760, 180, 795, 152, 800, 130, 770, 124, 738], true) + lick(200, 716, 306, 722, 13, 8) + lick(210, 738, 268, 788, 12, -4) + lick(220, 782, 296, 812, 11, 6), { fill: HAIR });
  out += path(lick(150, 730, 162, 790, 5, 3) + lick(165, 500, 170, 566, 6, 8) + lick(215, 446, 122, 640, 9, 14), { fill: HAIR_DARK });
  // the bun itself: a coil of brown curls catching the light, dark where the coils turn under
  out += path(dSmooth([117, 746, 163, 709, 256, 718, 330, 765, 352, 857, 303, 922, 210, 932, 135, 885, 104, 820], true), { fill: HAIR, ...o, 'stroke-width': 9 });
  out += path(lick(150, 740, 300, 800, 12, -16) + lick(300, 800, 240, 900, 11, -14) + lick(130, 820, 220, 870, 9, 10) + lick(180, 770, 250, 830, 8, -8) + lick(200, 716, 320, 740, 9, 6)
    + lick(150, 880, 230, 912, 7, 6) + lick(270, 850, 320, 880, 6, 4), { fill: HAIR_DARK });
  // the far side of the head, in shadow between the face and the curls
  out += path(dSmooth([860, 300, 900, 300, 935, 330, 945, 400, 940, 470, 950, 540, 945, 620, 935, 680, 925, 720, 890, 760, 870, 800, 850, 820, 840, 700, 850, 500], true), { fill: HAIR_DARK });
  out += path(dSmooth([776, 200, 800, 210, 820, 226, 815, 250, 830, 266, 815, 282, 790, 280, 772, 250], true) + lick(962, 330, 976, 420, 6, -4) + lick(978, 480, 966, 560, 6, 4) + lick(950, 760, 965, 800, 4, -3), { fill: HAIR_DARK });
  // the loose curls on the far side hang in the light: three waves, each tucked behind the one above
  out += path(dSmooth([915, 320, 950, 326, 972, 400, 962, 470, 976, 540, 968, 620, 955, 680, 925, 716, 914, 650, 924, 560, 916, 470, 922, 400], true), { fill: HAIR });
  out += path(lick(925, 340, 950, 450, 8, 8) + lick(950, 450, 930, 560, 8, 8) + lick(935, 560, 950, 670, 7, 8) + lick(960, 470, 978, 520, 5, -4), { fill: HAIR_DARK });
  // more waves through the swept-up mass
  out += path(lick(600, 133, 414, 263, 8, 16) + lick(470, 208, 321, 338, 8, 14) + lick(377, 356, 228, 449, 8, 12) + lick(303, 486, 154, 542, 8, 10) + lick(414, 468, 284, 635, 9, -14)
    + lick(200, 560, 150, 660, 7, 8) + lick(690, 120, 600, 180, 6, 8), { fill: HAIR_DARK });
  // the wave over the brow rolls under, dark where it turns
  out += path(dSmooth([612, 285, 610, 235, 625, 200, 660, 180, 700, 182, 735, 205, 760, 240, 770, 280, 700, 300, 630, 330], true), { fill: HAIR_DARK });
  out += path(lick(618, 296, 362, 426, 17, -10) + lick(375, 270, 315, 320, 7, -4) + lick(476, 260, 395, 320, 9, -5) + lick(490, 175, 455, 203, 5, -2) + lick(236, 412, 362, 340, 10, -6)
    + lick(530, 300, 420, 368, 8, -5) + lick(486, 410, 330, 470, 10, -8) + lick(360, 480, 240, 560, 8, -8), { fill: HAIR_DARK });
  out += path('M287 333C276 366 242 384 236 402L233 426', pen);
  out += path(lick(112, 596, 126, 636, 6, 3) + lick(600, 128, 480, 190, 8, -8) + lick(300, 380, 250, 420, 6, -3), { fill: HAIR_LIT });
  // the hard shadow the jaw throws across the neck, and the spikes of hair behind the earring
  out += poly([487, 790, 850, 800, 848, 868, 820, 880, 755, 900, 730, 935, 675, 970, 575, 880, 500, 822], { fill: HAIR_DARK });
  out += poly([425, 700, 450, 735, 438, 728, 462, 762, 430, 752], { fill: HAIR_DARK });
  // far earring, half hidden by the jaw
  out += path('M848 838C836 856 838 882 849 882C860 882 862 856 852 838Z', { fill: PEARL, stroke: INK, 'stroke-width': 6 });
  // face and ear in one piece: three-quarter view, chin lifted
  out += path(dSmooth([620, 300, 650, 262, 710, 246, 765, 276, 800, 270, 830, 290, 860, 330, 880, 380, 893, 450, 896, 500, 897, 550, 900, 600, 902, 650, 900, 690, 893, 725, 880, 762, 865, 800, 848, 828,
    820, 858, 780, 870, 700, 860, 625, 845, 550, 820, 500, 797, 455, 750, 425, 705, 380, 696, 350, 685, 325, 660, 312, 630, 310, 598, 325, 578, 360, 570, 400, 575, 430, 582, 445, 560,
    462, 530, 475, 490, 488, 440, 505, 397, 550, 382, 590, 362, 608, 335], true), { fill: SKIN, ...o });
  out += path(dSmooth([355, 610, 370, 595, 386, 600, 381, 615, 376, 626, 395, 635, 401, 649, 385, 646, 365, 638, 354, 625], true), { fill: INK }) + path('M340 636C346 648 352 654 358 658', thin);
  // warm colour beside the nose
  out += path('M770 528C790 520 815 524 830 540C820 556 796 560 776 552Z', { fill: SKIN_SHADE, opacity: 0.45 });
  // brows
  out += path('M558 421C572 406 590 394 612 386C634 378 660 380 684 388C700 394 714 400 722 406L719 422C700 411 680 403 660 399C640 396 616 397 596 404C582 409 570 416 558 421Z', { fill: INK });
  out += path('M806 446C816 434 838 422 860 420C874 420 886 428 892 440L882 444C870 438 856 436 842 438C828 440 816 446 806 446Z', { fill: INK });
  // eyes: crease, heavy upper lid with a lash, dark iris looking aside, the white showing beside it
  out += path('M596 466C612 448 650 440 672 450C680 454 684 460 686 466', thin) + path('M796 466C812 452 846 448 866 456C874 460 878 464 880 468', thin);
  out += path('M600 486C622 470 664 470 694 490C682 502 650 506 622 502Z', { fill: '#f6dcae' });
  out += path('M566 480C570 486 574 488 580 488C592 476 610 468 632 466C660 464 684 474 702 500C680 484 656 478 632 478C612 478 596 486 584 496C576 494 568 488 566 480Z', { fill: INK });
  out += circle(630, 486, 20, { fill: INK }) + path('M606 504C630 510 660 508 684 500', thin);
  out += path('M802 508C818 496 852 498 876 518C864 530 836 532 814 528Z', { fill: '#f6dcae' });
  out += path('M788 498C800 486 824 480 848 484C866 488 880 500 886 522C870 506 850 498 830 496C814 496 800 500 788 498Z', { fill: INK });
  out += circle(816, 508, 18, { fill: INK }) + path('M806 528C826 534 850 532 870 524', thin);
  out += path('M620 522L635 527M665 525L685 519M830 546L860 550', { fill: 'none', stroke: '#b86a48', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
  // nose: the far contour runs down from the eye to the tip, with the wing and nostril on the near side
  out += path('M786 500C796 524 810 546 820 565C830 580 830 596 818 610', pen) + path('M826 594C824 612 808 626 790 632C800 620 812 610 818 600Z', { ...pen, fill: INK, 'stroke-width': 4 });
  out += path('M717 580C706 590 708 612 727 618', pen);
  out += path('M735 607C748 598 768 600 776 610C764 612 750 614 738 615Z', { fill: INK, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }) + path('M745 570L755 568', thin);
  // mouth: closed, one corner lifted
  out += path('M680 700C720 700 780 702 820 710C812 724 792 734 762 734C736 732 712 722 680 700Z', { fill: '#e07047' });
  out += path('M642 682C650 688 658 688 666 687C690 684 716 678 736 674C748 670 760 672 772 677C784 676 798 680 810 688C820 696 828 704 838 708C826 710 812 706 800 702C780 700 760 700 740 697C714 697 690 696 670 692C660 690 648 690 642 682Z', { fill: INK, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += path('M637 652C614 662 604 684 613 703', pen);
  out += path('M750 737C762 741 776 742 788 740M742 768C756 762 776 762 790 768M852 682C856 690 856 698 855 705', thin);
  // the loose tendrils in front of the ear
  out += path('M420 565C446 578 456 608 446 640M436 560C462 580 470 618 456 646', { ...pen, 'stroke-width': 6 });
  // near earring: a hook and a pearl drop
  out += rect(386, 682, 20, 44, { rx: 9, fill: '#f0b878', stroke: INK, 'stroke-width': 6 });
  out += path('M395 728C376 740 358 776 362 804C366 828 384 836 396 836C410 836 426 826 430 804C434 776 414 740 395 728Z', { fill: PEARL, stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' });
  out += path('M384 762C376 778 374 792 378 806', { fill: 'none', stroke: '#fff3d0', 'stroke-width': 7, 'stroke-linecap': 'round' });
  return win(190, 250, 280, out);
}

/** Hattie's shoulders: stand collar, puffed sleeves and apron. Working window at canvas 150,480, 400 px wide. */
function hattieBody(): string {
  const o = { stroke: INK, 'stroke-width': 7.5, 'stroke-linejoin': 'round' } as const;
  const pen = { fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
  let out = '';
  // blouse: two full sleeves gathered at the shoulder
  out += path(dSmooth([20, 760, 36, 350, 70, 262, 110, 205, 150, 178, 200, 165, 262, 170, 300, 160, 340, 140, 600, 150, 700, 215, 745, 232, 800, 242, 852, 272, 900, 322, 932, 382, 955, 450, 980, 760], false) + 'Z', { fill: BLOUSE, ...o });
  out += path(lick(215, 330, 140, 480, 22, 10) + lick(300, 215, 284, 262, 8, 0) + lick(122, 268, 104, 312, 7, 0) + lick(345, 360, 300, 545, 12, -10) + lick(372, 528, 196, 628, 26, 22)
    + lick(424, 590, 330, 642, 12, 8) + lick(436, 622, 500, 684, 12, -8) + lick(130, 470, 136, 545, 7, 0) + lick(832, 290, 884, 400, 9, -8) + lick(892, 330, 924, 440, 8, -6) + lick(766, 304, 792, 318, 4, 0)
    + lick(262, 690, 420, 668, 12, -10) + lick(290, 205, 470, 420, 9, 14) + lick(205, 610, 330, 560, 14, -10) + lick(96, 300, 70, 420, 9, 6) + lick(400, 380, 430, 500, 8, -6) + lick(250, 640, 190, 700, 10, 0) + lick(440, 640, 470, 700, 14, 6) + lick(70, 560, 60, 660, 8, 0), { fill: INK });
  // tucked front, placket and buttons
  out += path('M452 222L548 386M518 240L604 378M660 240L760 382M702 228L800 388', { ...pen, 'stroke-width': 3.5 });
  out += path('M588 240L700 386M622 240L728 384', { ...pen, 'stroke-width': 4 });
  out += circle(625, 278, 12, { fill: '#e8b464', ...o, 'stroke-width': 6 }) + circle(668, 340, 12, { fill: '#e8b464', ...o, 'stroke-width': 6 });
  // stand collar, open at the throat
  out += poly([606, 150, 656, 168, 640, 238, 606, 228], { fill: BLOUSE, ...o });
  out += poly([345, 86, 470, 118, 600, 152, 590, 242, 450, 200, 330, 150], { fill: BLOUSE, ...o });
  out += poly([600, 160, 618, 170, 612, 226, 594, 232], { fill: INK }) + circle(527, 184, 4, { fill: INK });
  // apron: straps over both shoulders, the bib, and the skirt gathered below the waist
  out += poly([500, 400, 545, 387, 860, 398, 905, 415, 918, 470, 940, 760, 470, 760, 492, 660, 515, 540], { fill: APRON_LOW, ...o });
  out += poly([500, 400, 590, 470, 585, 545, 500, 700, 492, 660, 515, 540], { fill: APRON });
  out += poly([545, 387, 860, 398, 905, 415, 916, 492, 590, 470], { fill: APRON });
  out += poly([278, 170, 350, 148, 600, 385, 592, 468, 500, 402], { fill: APRON, ...o }) + poly([688, 215, 745, 234, 905, 415, 850, 398], { fill: APRON, ...o });
  out += path('M590 470C680 476 790 478 880 490', pen) + path('M545 388L860 398', pen);
  out += path(lick(582, 540, 508, 646, 10, 6) + lick(800, 568, 770, 642, 8, 0) + lick(684, 650, 640, 704, 8, 0) + lick(700, 478, 870, 490, 5, 0), { fill: INK });
  out += poly([752, 488, 776, 490, 766, 504], { fill: '#d98a68' });
  return win(150, 480, 400, out);
}

/** Hattie Moss, head and shoulders, in canvas coordinates. */
function hattie(): string {
  return hattieNeck() + hattieBody() + hattieHead();
}

/** The oval portrait frame with Hattie inside and her nameplate below. */
function portrait(): string {
  const cx = 352, cy = 540, rx = 194, ry = 291;
  const c = clip('ct-oval', ellipse(cx, cy, rx, ry));
  let out = `<defs>${c.def}</defs>`;
  out += ellipse(cx + 6, cy + 8, rx + 12, ry + 13, { fill: INK, opacity: 0.3 });
  out += ellipse(cx, cy, rx + 12, ry + 13, { fill: PAPER, stroke: INK, 'stroke-width': 3.5 });
  out += ellipse(cx, cy, rx, ry, { fill: '#e1ad7b' });
  out += g({ 'clip-path': c.ref }, hattie());
  out += ellipse(cx, cy, rx, ry, { fill: 'none', stroke: INK, 'stroke-width': 3 });
  // nameplate
  out += paper(180, 768, 345, 198, { fill: SHEET, seed: 21, rough: 3, notch: 12, shadow: 6 });
  out += text('HATTIE MOSS', cx, 822, 37, { anchor: 'middle', maxWidth: 245 });
  out += diamondRule(218, 488, 842, 5);
  out += text('General Store', cx, 880, 21, { face: 'italicBold', weight: 20, anchor: 'middle' });
  out += rect(222, 898, 264, 48, { rx: 10, fill: '#c9d6a0', stroke: '#4c6238', 'stroke-width': 2.5 });
  out += rect(227, 903, 254, 38, { rx: 7, fill: 'none', stroke: GOOD, 'stroke-width': 1.2 });
  out += text('Opinion: Warm', cx, 931, 20, { face: 'italicBold', weight: 20, anchor: 'middle', fill: '#26331c' });
  return out;
}

/** The banner naming the screen. */
function banner(): string {
  return paper(606, 150, 786, 70, { fill: SHEET, seed: 23, rough: 2.6, notch: 12, shadow: 6 })
    + text('CONVERSATION AND TRADE', 1000, 204, 40, { anchor: 'middle', maxWidth: 566 })
    + line(638, 185, 692, 185, { stroke: INK, 'stroke-width': 4 }) + line(1306, 185, 1362, 185, { stroke: INK, 'stroke-width': 4 });
}

const SAID = ['Stage came through Tuesday, Driver', 'said they lost the strongbox near', 'Gallows Creek — three riders, one', 'on a paint horse.'];
const REPLIES = ['Ask about the riders.', 'Ask about the strongbox.', 'Trade.', 'Leave.'];

/** What Hattie says and the four numbered replies. */
function dialogue(): string {
  let out = paper(545, 262, 583, 658, { fill: SHEET, seed: 25, rough: 3, notch: 10, shadow: 7 });
  const widths = [496, 462, 497, 246];
  SAID.forEach((l, i) => { out += fitText(l, 588 + widths[i]! / 2, 330 + i * 42, 24, widths[i]!, { face: 'italicBold', weight: 21 }); });
  out += diamondRule(628, 1058, 501, 6);
  const tops = [546, 636, 725, 813];
  REPLIES.forEach((l, i) => {
    const y = tops[i]!;
    out += rect(586, y, 514, 72, { rx: 12, fill: '#f9dfb6', stroke: INK, 'stroke-width': 2.4 });
    out += path(`M598 ${y + 68}H1088`, { fill: 'none', stroke: '#d9b98a', 'stroke-width': 3, 'stroke-linecap': 'round' });
    out += poly([612, y + 15, 650, y + 15, 658, y + 23, 658, y + 50, 650, y + 58, 612, y + 58, 604, y + 50, 604, y + 23], { fill: '#f6dd8e', stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
    out += text(String(i + 1), 631, y + 48, 22, { face: 'romanBold', weight: 24, anchor: 'middle' });
    out += text(l, 686, y + 46, 24, { face: 'italicBold', weight: 21, track: 2 });
  });
  return out;
}

/** The five goods pictured in the price list. `cx,cy` is the middle of each; each is drawn in a 1000-unit window 150 px wide. */
function coffeeSack(cx: number, cy: number): string {
  const o = { stroke: INK, 'stroke-width': 24, 'stroke-linejoin': 'round' } as const;
  return win(cx - 71, cy - 50, 150,
    path('M262 180C230 300 215 420 232 520C200 540 200 575 235 580L600 590Q640 612 660 588L735 570Q760 545 730 525C745 400 720 280 680 180Z', { fill: '#dea869', ...o }),
    path('M645 200L615 540L650 585L735 570Q755 545 730 525C745 400 715 280 680 185Z', { fill: '#a8683f' }),
    path('M300 548Q420 578 540 560Q420 592 300 566Z', { fill: '#c08a52' }),
    path(lick(650, 205, 615, 545, 9, 4) + lick(672, 290, 645, 500, 16, -6) + lick(640, 520, 700, 530, 6, -10) + lick(345, 190, 330, 222, 5, 0) + lick(600, 195, 570, 225, 5, 0), { fill: INK }),
    path('M270 95Q300 85 350 100Q450 85 560 100Q650 80 690 95Q705 120 680 180Q640 195 600 180Q470 200 320 178Q285 180 275 170Q260 130 270 95Z', { fill: '#e3b074', ...o }),
    path('M310 150Q350 140 385 168Q340 172 310 150ZM625 148Q580 150 540 172Q595 172 625 148Z', { fill: '#b8794a' }),
    path(lick(430, 178, 520, 188, 12, 4) + lick(440, 140, 448, 166, 4, 0) + lick(458, 138, 462, 164, 4, 0) + lick(668, 130, 684, 168, 6, 5), { fill: INK }),
    ellipse(405, 362, 62, 40, { fill: '#6b3823', transform: 'rotate(-38 405 362)' }), ellipse(467, 402, 56, 36, { fill: '#6b3823', transform: 'rotate(-38 467 402)' }),
    path('M372 392C380 360 410 345 440 336M436 428C446 400 474 386 500 378', { fill: 'none', stroke: '#b06a3c', 'stroke-width': 12, 'stroke-linecap': 'round' }),
    circle(588, 538, 6, { fill: INK }));
}

function cartridgeBox(cx: number, cy: number): string {
  const o = { stroke: INK, 'stroke-width': 22, 'stroke-linejoin': 'round' } as const;
  const shell = (x: number, w: number) => path(`M${x} 1180V1020Q${x} 985 ${x + w / 2} 985Q${x + w} 985 ${x + w} 1020V1180Z`, { fill: '#d8902f', ...o, 'stroke-width': 16 })
    + rect(x - 12, 1165, w + 24, 32, { rx: 12, fill: '#c97a2a', ...o, 'stroke-width': 16 }) + path(`M${x + 16} 1030V1150`, { fill: 'none', stroke: '#eab04e', 'stroke-width': 12, 'stroke-linecap': 'round' });
  return win(cx - 76, cy - 148, 150,
    poly([105, 880, 630, 748, 860, 815, 860, 1090, 340, 1210, 105, 1125], { fill: '#cf6a45', ...o }),
    poly([105, 880, 630, 748, 860, 815, 340, 950], { fill: '#d2714a' }), poly([105, 880, 340, 950, 340, 1210, 105, 1125], { fill: '#a85a3a' }),
    poly([225, 882, 640, 782, 720, 806, 300, 906], { fill: '#e08a52' }),
    path('M105 880L340 950L860 815M340 950V1210M225 882L640 782M300 906L720 806M235 925V1170', { fill: 'none', stroke: INK, 'stroke-width': 16, 'stroke-linejoin': 'round' }),
    path(lick(300, 880, 620, 818, 9, 6), { fill: '#e9b060', stroke: INK, 'stroke-width': 6 }),
    poly([395, 982, 800, 878, 800, 1070, 395, 1160], { fill: '#f3c98f', ...o, 'stroke-width': 12 }),
    rect(180, 992, 70, 80, { rx: 16, fill: '#e9b878', transform: 'skewY(16)', 'transform-origin': '180 992' }),
    circle(820, 872, 6, { fill: INK }),
    shell(760, 72), shell(858, 76))
    + g({ transform: `translate(${cx} ${cy}) skewY(-14.5)` }, text('.44', 5, 19, 22, { face: 'romanBold', weight: 30, anchor: 'middle' }));
}

function beanCan(cx: number, cy: number): string {
  const o = { stroke: INK, 'stroke-width': 22, 'stroke-linejoin': 'round' } as const;
  const bean = (x: number, y: number, rx: number, ry: number, a: number) => ellipse(x, y, rx, ry, { fill: '#f2bf68', ...o, 'stroke-width': 14, transform: `rotate(${a} ${x} ${y})` });
  return win(cx - 75, cy - 86, 150,
    path('M285 420V770C285 845 705 845 705 770V420Z', { fill: '#d2623f', ...o }),
    path('M300 720C380 760 610 760 690 720V480C610 520 380 520 300 480Z', { fill: '#d96a45' }),
    path('M290 735C290 805 700 805 700 735V772C700 842 290 842 290 772Z', { fill: '#b9bcc0', ...o, 'stroke-width': 14 }),
    path('M290 445C290 520 700 520 700 445V480C700 550 290 550 290 480Z', { fill: '#c9c6c2', ...o, 'stroke-width': 12 }),
    path('M280 405C280 495 710 495 710 405V440C710 525 280 525 280 440Z', { fill: INK, ...o, 'stroke-width': 10 }),
    ellipse(495, 405, 213, 68, { fill: '#aeb2b8', ...o }), ellipse(495, 402, 178, 46, { fill: '#c6cacf', stroke: INK, 'stroke-width': 8 }),
    ellipse(492, 405, 40, 14, { fill: '#b4b8be', stroke: INK, 'stroke-width': 9 }), path(lick(455, 358, 540, 358, 8, 0), { fill: INK }),
    bean(525, 598, 52, 38, -32), bean(552, 655, 56, 32, -42), bean(442, 652, 54, 40, 18),
    path('M436 648h10', { fill: 'none', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' }));
}

function ropeCoil(cx: number, cy: number): string {
  const o = { stroke: INK, 'stroke-width': 22, 'stroke-linejoin': 'round' } as const;
  const strand = { fill: 'none', stroke: INK, 'stroke-width': 13, 'stroke-linecap': 'round' } as const;
  const ticks = { ...strand, 'stroke-width': 7 } as const;
  return win(cx - 85, cy - 59, 150,
    // the coil: several turns of rope lying loose, pinched in the middle by a band
    path(dSmooth([115, 450, 150, 370, 230, 315, 350, 290, 500, 275, 560, 262, 640, 250, 720, 210, 800, 180, 880, 175, 950, 200, 990, 250, 995, 310, 960, 380, 890, 440, 780, 480, 680, 490,
      600, 520, 480, 560, 380, 600, 280, 615, 190, 590, 130, 530], true), { fill: '#eaa95e', ...o }),
    path('M150 500C200 580 300 590 400 560C480 535 560 505 600 495L600 520C500 560 380 600 280 615C200 600 150 560 130 520ZM690 460C780 455 880 420 950 350L960 380C890 440 780 480 680 490Z', { fill: '#cf8a45' }),
    path(dSmooth([255, 425, 320, 392, 420, 382, 500, 385, 565, 398, 500, 425, 420, 448, 330, 458, 270, 450], true), { fill: INK }), ellipse(375, 433, 42, 14, { fill: '#eaa95e', transform: 'rotate(-6 375 433)' }),
    path(dSmooth([690, 345, 760, 305, 850, 285, 915, 295, 928, 318, 880, 340, 790, 350, 720, 356], true), { fill: INK }), ellipse(832, 325, 46, 14, { fill: '#eaa95e', transform: 'rotate(-5 832 325)' }),
    path('M215 445C215 370 330 345 560 338M172 470C190 545 300 560 420 522C500 496 560 470 600 458M150 400C140 480 180 545 250 575'
      + 'M650 300C720 240 850 215 930 262C965 292 940 350 880 380C800 410 720 412 675 418M660 268C730 215 830 195 900 208M655 455C760 452 870 425 950 340', strand),
    path('M225 335l8 28M320 305l4 26M405 318l2 22M350 365l3 26M290 470l6 30M335 480l4 30M410 470l4 28M240 520l-8 26M520 420l10 20M455 520l6 26M300 580l-4 22'
      + 'M740 225l6 26M820 200l4 28M890 205l-6 26M960 285l-28 8M850 365l4 28M770 378l2 26M700 400l4 26M920 380l14 22', ticks),
    path('M505 275Q555 258 600 262Q640 360 668 478Q620 510 572 526Q560 400 505 275Z', { fill: '#dd6a40', ...o }),
    path('M606 470L666 452L668 480Q620 510 572 526L570 492Z', { fill: '#b9502f' }), path(lick(590, 290, 606, 330, 4, 0) + lick(640, 420, 648, 470, 4, 0), { fill: INK }));
}

function oatSack(cx: number, cy: number): string {
  const o = { stroke: INK, 'stroke-width': 24, 'stroke-linejoin': 'round' } as const;
  const leaf = (x: number, y: number, a: number) => path('M0 0C10 -22 40 -34 70 -30C62 -6 34 8 0 0Z', { fill: '#eaa95e', stroke: INK, 'stroke-width': 12, 'stroke-linejoin': 'round', transform: `translate(${x} ${y}) rotate(${a})` });
  return win(cx - 88, cy - 59, 150,
    path('M345 215C300 330 280 450 310 570C270 590 260 630 290 640L340 625C450 660 650 670 790 655L810 668C850 640 900 650 915 630C920 600 890 590 880 570C910 450 880 330 810 215Z', { fill: '#e5ab6c', ...o }),
    path('M805 250C850 380 860 480 790 600L870 588C900 450 880 340 815 235Z', { fill: '#c98755' }), path('M380 618Q520 650 700 630Q520 668 380 634Z', { fill: '#c98755' }),
    path('M345 110Q400 95 470 110Q560 100 640 120Q750 100 850 115Q870 150 815 215Q700 230 580 240Q450 225 370 210Q335 160 345 110Z', { fill: '#e8b478', ...o }),
    path('M410 170Q450 165 480 200Q430 200 410 170ZM770 172Q720 175 680 210Q740 208 770 172Z', { fill: '#b8794a' }),
    path(lick(440, 208, 600, 238, 16, 6) + lick(600, 238, 780, 208, 14, -6) + lick(445, 222, 428, 255, 6, 0) + lick(755, 225, 725, 262, 6, 0) + lick(545, 165, 556, 200, 7, 3) + lick(828, 140, 808, 195, 8, 6)
      + lick(800, 262, 792, 350, 10, -4) + lick(840, 560, 790, 596, 10, 0) + lick(350, 590, 380, 612, 6, 0), { fill: INK }),
    circle(738, 600, 7, { fill: INK }),
    path('M455 555C490 470 560 380 672 296', { fill: 'none', stroke: INK, 'stroke-width': 13, 'stroke-linecap': 'round' }),
    leaf(470, 480, -100), leaf(515, 415, -95), leaf(565, 365, -80), leaf(625, 322, -40),
    leaf(500, 490, -8), leaf(545, 435, -12), leaf(590, 388, -14));
}

/** The price list. */
function priceList(): string {
  const red = '#9c4636';
  const x0 = 1172, x1 = 1830, c1 = 1566, c2 = 1707;
  const rows = [348, 445, 541, 631, 712, 808];
  let out = paper(1145, 262, 713, 660, { fill: SHEET, seed: 27, rough: 3, notch: 10, shadow: 7 });
  out += rect(x0, 293, x1 - x0, 55, { fill: '#ebcda2' }) + rect(c1, 830, c2 - c1, 60, { fill: '#dcc19a' });
  let d = `M${x0} 293H${x1}V890H${x0}Z`;
  for (const y of [...rows, 830]) d += `M${x0} ${y}H${x1}`;
  d += `M${c1} 293V890M${c2} 293V890`;
  out += path(d, { fill: 'none', stroke: red, 'stroke-width': 2 });
  const head = { face: 'italicBold', weight: 25, anchor: 'middle' } as const;
  const body = { face: 'italicBold', weight: 21, track: 1 } as const;
  out += text('Item', 1298, 329, 24, head) + text('Price', 1637, 329, 24, head) + text('Stock', 1768, 329, 24, head);
  const goods: [string[], number, number, string, string][] = [
    [['Coffee'], 1333, 404, '$0.30', '12'],
    [['Cartridges .44', '(box)'], 1344, 483, '$1.10', '6'],
    [['Canned beans'], 1344, 592, '$0.15', '20'],
    [['Rope 30 ft'], 1367, 677, '$0.90', '7'],
    [['Oats (sack)'], 1356, 761, '$0.60', '9'],
  ];
  goods.forEach(([name, x, base, price, stock], i) => {
    name.forEach((l, k) => { out += text(l, x, base + k * 34, 22, body); });
    const mid = (rows[i]! + rows[i + 1]!) / 2 + 9;
    out += text(price, 1639, mid, 23, { ...body, weight: 23, anchor: 'middle' }) + text(stock, 1770, mid, 23, { ...body, weight: 23, anchor: 'middle' });
  });
  out += coffeeSack(1251, 400) + cartridgeBox(1256, 498) + beanCan(1255, 586) + ropeCoil(1265, 674) + oatSack(1268, 764);
  out += text('Total', 1546, 871, 24, { face: 'italicBold', weight: 25, anchor: 'end' }) + text('$0.00', 1650, 871, 24, { face: 'italicBold', weight: 25, anchor: 'middle' });
  return out;
}

export function render(): string {
  return svgDoc([
    ceiling(), backWall(), shelves(), foreground(),
    rect(0, 0, 2000, 1131, { fill: '#3a1c2a', opacity: 0.08 }),
    storeWindow(), lantern(),
    hud(), banner(), dialogue(), priceList(), portrait(),
  ]);
}
