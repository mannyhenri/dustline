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

/** Rafters and the dark loft above the store. */
function ceiling(): string {
  let out = rect(0, 0, 2000, 262, { fill: WALL_DARK });
  // boards of the loft floor seen from below
  out += poly([0, 0, 2000, 0, 2000, 120, 560, 150, 0, 110], { fill: '#472b31' });
  const rafter = (p: number[], lit: number[]) => poly(p, { fill: BEAM, ...OL2 }) + poly(lit, { fill: BEAM_LIT });
  out += rafter([250, -4, 350, -4, 740, 84, 700, 104], [262, -4, 350, -4, 740, 84, 728, 90]);
  out += rafter([520, -4, 660, -4, 1130, 78, 1080, 100], [540, -4, 660, -4, 1130, 78, 1114, 86]);
  out += rafter([1010, 66, 1100, 60, 1560, 150, 1500, 160], [1024, 66, 1100, 60, 1560, 150, 1546, 153]);
  out += rafter([1300, -4, 1420, -4, 1700, 120, 1640, 128], [1314, -4, 1420, -4, 1700, 120, 1686, 123]);
  out += rafter([1700, -4, 1790, -4, 2004, 120, 2004, 150], [1712, -4, 1790, -4, 2004, 120, 2004, 128]);
  // tie beams across
  out += poly([540, 104, 2004, 92, 2004, 150, 560, 160], { fill: BEAM, ...OL }) + poly([540, 104, 2004, 92, 2004, 104, 560, 116], { fill: BEAM_LIT });
  out += poly([0, 60, 560, 118, 560, 168, 0, 112], { fill: BEAM_DARK, ...OL }) + poly([0, 60, 560, 118, 560, 128, 0, 70], { fill: BEAM });
  out += path('M620 128L900 126M1000 138L1240 134M1320 122L1480 120M1650 132L1900 126M80 88L300 110', { fill: 'none', stroke: INK, 'stroke-width': 1.8, opacity: 0.6, 'stroke-linecap': 'round' });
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
  return rect(x, y - h, w, h, { rx: 6, fill: PEWTER, ...OL2 })
    + rect(x + w * 0.62, y - h + 2, w * 0.36, h - 4, { rx: 4, fill: PEWTER_DARK, opacity: 0.6 })
    + rect(x + 4, y - h + 4, w * 0.22, h - 10, { rx: 3, fill: PEWTER_LIT, opacity: 0.8 })
    + rect(x + w * 0.14, y - h - 12, w * 0.72, 14, { rx: 4, fill: PEWTER_LIT, ...OL2 });
}

/** A corked bottle standing on a shelf. */
function bottle(x: number, y: number, w: number, h: number): string {
  const d = `M${x} ${y}L${x} ${y - h * 0.55}C${x} ${y - h * 0.72} ${x + w * 0.32} ${y - h * 0.72} ${x + w * 0.34} ${y - h * 0.82}L${x + w * 0.34} ${y - h * 0.94}L${x + w * 0.66} ${y - h * 0.94}L${x + w * 0.66} ${y - h * 0.82}C${x + w * 0.68} ${y - h * 0.72} ${x + w} ${y - h * 0.72} ${x + w} ${y - h * 0.55}L${x + w} ${y}Z`;
  return path(d, { fill: '#7b6a80', ...OL2 }) + rect(x + w * 0.62, y - h * 0.5, w * 0.3, h * 0.46, { fill: '#5a4a62', opacity: 0.7 })
    + rect(x + w * 0.1, y - h * 0.5, w * 0.16, h * 0.4, { fill: '#a595a6', opacity: 0.7 })
    + rect(x + w * 0.36, y - h, w * 0.28, h * 0.08, { fill: '#b98a5a', ...OL2 });
}

/** A stack of cartons, each `[x, y, w, h]`. */
function cartons(list: number[][], fill = WOOD, shade = WOOD_DARK): string {
  return list.map(([x, y, w, h]) => rect(x!, y!, w!, h!, { fill, ...OL2 }) + rect(x! + w! * 0.6, y! + 2, w! * 0.4 - 2, h! - 4, { fill: shade, opacity: 0.6 })).join('');
}

/** The shelves on the left with jars, bottles, cartons and the hanging skillet. */
function shelves(): string {
  let out = rect(72, 100, 490, 860, { fill: WALL_DARK });
  // jars and cartons on the top shelf
  out += jar(100, 200, 82, 72) + jar(198, 214, 82, 78) + jar(296, 228, 74, 66) + rect(374, 190, 54, 50, { rx: 4, fill: '#9a7a70', ...OL2 }) + rect(380, 180, 42, 12, { rx: 3, fill: '#b08e80', ...OL2 });
  out += cartons([[400, 150, 72, 96], [472, 190, 40, 34], [512, 196, 38, 30], [472, 224, 40, 34], [512, 226, 38, 32]]);
  out += poly([72, 195, 200, 204, 550, 250, 550, 286, 72, 232], { fill: WOOD, ...OL }) + poly([72, 195, 200, 204, 550, 250, 550, 260, 72, 206], { fill: WOOD_LIT });
  // second shelf: bottles
  out += bottle(74, 366, 44, 100) + bottle(126, 370, 58, 104);
  out += poly([72, 366, 330, 372, 330, 402, 72, 398], { fill: WOOD_DARK, ...OL }) + poly([72, 366, 330, 372, 330, 380, 72, 374], { fill: WOOD });
  // lower shelves with cartons
  out += cartons([[108, 468, 60, 52], [112, 596, 54, 36], [76, 632, 74, 62], [150, 640, 30, 54]], '#8f5540', '#6a3c34');
  out += rect(72, 520, 150, 24, { fill: WOOD_DARK, ...OL2 }) + rect(72, 694, 150, 24, { fill: WOOD_DARK, ...OL2 });
  out += cartons([[150, 716, 60, 40], [470, 720, 90, 90]], '#8f5540', '#6a3c34');
  out += rect(140, 756, 100, 22, { fill: WOOD_DARK, ...OL2 });
  // the corner post
  out += timber(-4, 84, 76, 1050, { fill: WOOD, grain: '#7a3c2c', vertical: true, planks: 2, seed: 2, stroke: 3, density: 0.9 });
  out += rect(-4, 84, 30, 1050, { fill: WOOD_DARK, opacity: 0.35 });
  out += poly([72, 84, 140, 84, 72, 150], { fill: WOOD_DARK, ...OL2 });
  // skillet on its hook
  out += path('M52 232C40 224 34 240 44 250C52 256 60 246 54 240', { fill: 'none', stroke: INK, 'stroke-width': 9, 'stroke-linecap': 'round' })
    + path('M52 232C40 224 34 240 44 250C52 256 60 246 54 240', { fill: 'none', stroke: PEWTER_DARK, 'stroke-width': 4, 'stroke-linecap': 'round' });
  out += poly([38, 252, 52, 252, 56, 376, 40, 378], { fill: PEWTER_DARK, ...OL2 }) + poly([38, 370, 58, 368, 62, 398, 36, 400], { fill: PEWTER, ...OL2 });
  out += ellipse(48, 484, 62, 98, { fill: PEWTER_DARK, ...OL, 'stroke-width': 4 }) + ellipse(52, 482, 50, 84, { fill: PEWTER, ...OL2 })
    + path('M20 430C28 404 54 396 78 410C50 408 32 420 20 430Z', { fill: PEWTER_LIT, opacity: 0.8 })
    + path('M60 530l14 -4M34 540l10 4', { fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' });
  return out;
}

/** A barrel: staves, two pewter hoops and an open top. `cx` is its middle, `top` the rim. */
function barrel(cx: number, top: number, w: number, h: number, open: boolean): string {
  const x0 = cx - w / 2, x1 = cx + w / 2, b = w * 0.1;
  let out = path(`M${x0} ${top}C${x0 - b} ${top + h * 0.3} ${x0 - b} ${top + h * 0.7} ${x0} ${top + h}L${x1} ${top + h}C${x1 + b} ${top + h * 0.7} ${x1 + b} ${top + h * 0.3} ${x1} ${top}Z`, { fill: WOOD, ...OL, 'stroke-width': 4 });
  out += path(`M${cx + w * 0.18} ${top}C${cx + w * 0.24} ${top + h * 0.3} ${cx + w * 0.24} ${top + h * 0.7} ${cx + w * 0.18} ${top + h}L${x1} ${top + h}C${x1 + b} ${top + h * 0.7} ${x1 + b} ${top + h * 0.3} ${x1} ${top}Z`, { fill: WOOD_DARK, opacity: 0.6 });
  let d = '';
  for (let i = 1; i < 6; i++) {
    const t = i / 6 - 0.5, x = cx + t * w;
    d += `M${x} ${top}C${x + t * b * 2.4} ${top + h * 0.3} ${x + t * b * 2.4} ${top + h * 0.7} ${x} ${top + h}`;
  }
  out += path(d, { fill: 'none', stroke: INK, 'stroke-width': 2 });
  const hoop = (y: number, hh: number) => path(`M${x0 - b * 0.5} ${y}C${cx - w * 0.2} ${y + 14} ${cx + w * 0.2} ${y + 14} ${x1 + b * 0.5} ${y}L${x1 + b * 0.62} ${y + hh}C${cx + w * 0.2} ${y + hh + 14} ${cx - w * 0.2} ${y + hh + 14} ${x0 - b * 0.62} ${y + hh}Z`, { fill: '#6c5a6e', ...OL })
    + path(`M${x0 - b * 0.5} ${y}C${cx - w * 0.2} ${y + 14} ${cx + w * 0.2} ${y + 14} ${cx + w * 0.2} ${y + 10}L${cx + w * 0.2} ${y + 18}C${cx - w * 0.1} ${y + 20} ${cx - w * 0.3} ${y + 14} ${x0 - b * 0.5} ${y + 8}Z`, { fill: '#8a788a', opacity: 0.8 });
  out += hoop(top + h * 0.12, h * 0.13) + hoop(top + h * 0.62, h * 0.13);
  out += ellipse(cx, top, w / 2, w * 0.085, { fill: WOOD_LIT, ...OL, 'stroke-width': 4 });
  if (open) out += ellipse(cx, top + 2, w * 0.4, w * 0.055, { fill: WOOD_DARK, ...OL2 });
  return out;
}

/** Barrels, the crate and the counter with its ledger and bowl. */
function foreground(): string {
  let out = '';
  out += barrel(20, 732, 210, 170, true);
  out += barrel(48, 892, 290, 300, true);
  // crate
  out += timber(614, 944, 188, 42, { fill: WOOD, grain: '#6a3428', seed: 7 });
  out += timber(628, 986, 160, 114, { fill: '#a85c3a', grain: '#6a3428', vertical: true, planks: 4, seed: 8 });
  out += poly([700, 1092, 760, 990, 778, 990, 718, 1092], { fill: WOOD, ...OL2 }) + rect(614, 1092, 188, 20, { fill: WOOD_DARK, ...OL2 });
  // right-hand wall furniture under the window
  out += timber(1858, 656, 150, 44, { fill: BEAM, grain: WALL_LINE, seed: 9 });
  out += rect(1858, 700, 150, 260, { fill: '#4e3036' });
  out += cartons([[1866, 734, 52, 60], [1946, 790, 60, 22]], '#7a4a40', '#5a3434');
  out += timber(1858, 808, 150, 30, { fill: BEAM, grain: WALL_LINE, seed: 10 }) + rect(1900, 838, 26, 80, { fill: BEAM_DARK, ...OL2 });
  // counter
  out += poly([776, 1022, 960, 976, 2004, 944, 2004, 1092, 776, 1092], { fill: '#d5804a', ...OL, 'stroke-width': 4 });
  out += poly([776, 1022, 960, 976, 2004, 944, 2004, 962, 964, 992, 790, 1036], { fill: '#e79a58' });
  out += path('M850 1040L1010 1034M1080 1010L1230 1006M1180 1060L1420 1054M1500 990L1560 988M1300 1026L1380 1024M1700 1058L1960 1050M900 1070L1040 1068M1900 990L1990 986', { fill: 'none', stroke: '#8a4630', 'stroke-width': 2.2, 'stroke-linecap': 'round' });
  out += rect(776, 1078, 1228, 18, { fill: '#a85a3c', ...OL2 });
  out += rect(800, 1096, 1204, 40, { fill: '#7c3a32', ...OL2 });
  let d = '';
  for (let x = 900; x < 2000; x += 80) d += `M${x} 1096L${x} 1131`;
  out += path(d, { fill: 'none', stroke: INK, 'stroke-width': 2.5 });
  // ledger
  out += poly([1562, 1000, 1640, 952, 1866, 966, 1812, 1018], { fill: '#7c6874', ...OL });
  out += poly([1562, 1000, 1812, 1018, 1812, 1034, 1562, 1022], { fill: '#5c4a58', ...OL }) + poly([1812, 1018, 1866, 966, 1868, 984, 1812, 1034], { fill: '#ecd6a8', ...OL2 });
  out += path('M1818 1022L1864 976M1818 1028L1866 980', { fill: 'none', stroke: '#b89868', 'stroke-width': 1.5 });
  out += poly([1596, 1002, 1670, 954, 1690, 956, 1616, 1004, 1616, 1026, 1596, 1024], { fill: '#6a5664', ...OL2 });
  out += poly([1692, 1010, 1726, 988, 1752, 990, 1724, 1012, 1724, 1032, 1692, 1030], { fill: '#c26a3a', ...OL2 });
  // bowl
  out += path('M1884 920C1890 970 1930 1002 2004 1002L2004 912Z', { fill: '#d2a064', ...OL, 'stroke-width': 4 })
    + path('M1900 950C1916 984 1950 998 2004 1000L2004 980C1960 980 1924 970 1900 950Z', { fill: '#b07c48' })
    + ellipse(1960, 918, 78, 14, { fill: '#e8c084', ...OL }) + ellipse(1964, 920, 62, 8, { fill: '#b88450' });
  return out;
}

/** The window on the right, looking out at the evening mesas. */
function storeWindow(): string {
  const c = clip('ct-window', rect(1904, 240, 100, 410));
  let out = `<defs>${c.def}</defs>`;
  out += timber(1832, 180, 176, 50, { fill: BEAM, grain: WALL_LINE, seed: 11 }) + rect(1832, 180, 176, 12, { fill: BEAM_LIT, opacity: 0.8 });
  out += timber(1848, 230, 56, 430, { fill: '#7a4a3c', grain: WALL_LINE, vertical: true, seed: 12 });
  out += g({ 'clip-path': c.ref },
    rect(1904, 240, 100, 140, { fill: '#f4a24a' }), rect(1904, 330, 100, 110, { fill: '#f8bd5c' }), rect(1904, 440, 100, 120, { fill: '#f6b068' }),
    poly([1930, 432, 1944, 386, 1960, 380, 1968, 392, 1980, 378, 2004, 380, 2004, 432], { fill: '#c9604a' }),
    poly([1980, 378, 2004, 380, 2004, 432, 1990, 432], { fill: '#a24a48' }),
    rect(1904, 430, 100, 26, { fill: '#e48a54' }),
    poly([1904, 520, 1926, 486, 1950, 484, 1958, 506, 2004, 498, 2004, 524], { fill: '#d98a78' }),
    rect(1904, 520, 100, 40, { fill: '#b9728a' }), rect(1904, 552, 100, 100, { fill: '#f0a452' }),
    path('M1904 600L2004 590M1904 628L1990 622', { fill: 'none', stroke: '#f8c874', 'stroke-width': 5 }));
  // sash and glazing bars
  out += rect(1904, 240, 104, 410, { fill: 'none', stroke: INK, 'stroke-width': 4 });
  out += rect(1904, 240, 14, 410, { fill: '#3e2630', ...OL2 }) + rect(1966, 240, 10, 410, { fill: '#3e2630', ...OL2 });
  out += rect(1904, 322, 104, 10, { fill: '#3e2630', ...OL2 }) + rect(1904, 432, 104, 22, { fill: '#3e2630', ...OL2 }) + rect(1904, 552, 104, 10, { fill: '#3e2630', ...OL2 });
  return out;
}

/** The hurricane lantern hanging from the rafters. */
function lantern(): string {
  const cx = 1558;
  let out = `<g transform="translate(${cx} 0) scale(1.1) translate(${-cx} 0)">` + circle(cx, 140, 150, { fill: '#f8c868', opacity: 0.08 }) + circle(cx, 140, 96, { fill: '#f8c868', opacity: 0.1 });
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

/** Hattie Moss, head and shoulders. Drawn in the portrait's own coordinates (origin at 140,230). */
function hattie(): string {
  const skin = '#eaa977', skinShade = '#cb835c', hair = '#6f432b', hairLit = '#93603b', hairDark = '#43261c';
  const blouse = '#a84c3c', blouseLit = '#bd5c48', blouseDark = '#7c3230', apron = '#f1ddb8', apronShade = '#d6b88c';
  const ink = { fill: 'none', stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
  let out = '';
  // the mass of hair behind the head, with curls bulging out of it
  for (const [x, y, r] of [[92, 176, 22], [96, 228, 26], [122, 262, 24], [156, 270, 18], [112, 128, 20], [140, 92, 18], [320, 120, 13], [322, 180, 12], [318, 232, 11]]) out += circle(x!, y!, r!, { fill: hair, ...OL });
  out += path(dSmooth([150, 80, 175, 55, 210, 44, 250, 40, 285, 50, 302, 70, 322, 86, 332, 114, 322, 140, 335, 165, 322, 190, 333, 215, 320, 240, 327, 256, 312, 260, 300, 236,
    240, 250, 182, 258, 162, 280, 128, 284, 102, 268, 88, 242, 96, 216, 80, 190, 90, 160, 104, 140, 108, 112, 128, 95], true), { fill: hair, ...OL });
  // neck and the hard shadow under the jaw
  out += poly([190, 222, 204, 304, 286, 308, 290, 246], { fill: '#c97848', ...OL });
  out += poly([196, 232, 262, 266, 292, 248, 290, 264, 262, 284, 226, 272], { fill: '#4a241c' });
  // blouse with its puffed sleeves
  out += path(dSmooth([18, 570, 26, 440, 44, 372, 84, 336, 140, 312, 200, 300, 290, 305, 345, 335, 386, 380, 410, 460, 420, 570], false) + 'Z', { fill: blouse, ...OL });
  out += path('M46 376C30 440 28 500 30 570L84 570C64 500 62 430 84 346Z', { fill: blouseDark, opacity: 0.7 });
  out += path('M150 400C138 440 140 500 150 570L196 570C200 520 204 470 214 430Z', { fill: blouseDark, opacity: 0.5 });
  out += path('M350 350C376 380 394 440 400 570L420 570C416 470 400 390 368 352Z', { fill: blouseDark, opacity: 0.6 });
  out += path('M86 346C66 400 62 470 76 552M122 330C102 390 100 452 112 522M150 402C140 442 142 492 150 542M184 430C172 470 150 500 122 520M56 420C48 450 46 480 50 510M380 400C390 440 398 492 400 542M96 380C88 410 86 440 90 470', ink);
  // the front of the blouse: pin tucks, placket and buttons
  out += path('M206 318L226 398M228 318L246 398M300 330L330 398', { fill: 'none', stroke: blouseDark, 'stroke-width': 2.2 });
  out += path('M252 334L292 402', ink);
  out += circle(264, 360, 5, { fill: '#d9a55a', ...OL2 }) + circle(280, 388, 5, { fill: '#d9a55a', ...OL2 });
  // stand collar, open at the throat
  out += poly([148, 314, 158, 282, 200, 292, 284, 300, 292, 332, 264, 322, 250, 342, 234, 318, 190, 312], { fill: blouseLit, ...OL });
  out += poly([234, 318, 250, 342, 264, 322, 258, 306, 240, 304], { fill: blouseDark });
  out += path('M240 304L250 342L258 306', ink);
  // apron: straps over the shoulders and the bib
  out += poly([116, 320, 152, 306, 242, 402, 210, 410], { fill: apron, ...OL }) + poly([292, 332, 314, 340, 352, 402, 326, 404], { fill: apron, ...OL });
  out += poly([210, 402, 372, 400, 380, 470, 402, 570, 186, 570, 214, 470], { fill: apron, ...OL });
  out += poly([210, 402, 240, 402, 234, 470, 214, 570, 186, 570, 214, 470], { fill: apronShade });
  out += path('M224 420L372 416M300 470C296 500 298 530 304 560M340 480C344 510 350 540 360 560', { ...ink, 'stroke-width': 2 });
  // face, turned a little to the right with the chin up
  out += ellipse(170, 192, 13, 21, { fill: skin, ...OL }) + path('M166 182C172 186 174 196 170 204', { ...ink, 'stroke-width': 2 });
  out += path(dSmooth([200, 105, 235, 86, 275, 90, 300, 114, 308, 150, 305, 190, 298, 226, 282, 254, 262, 266, 240, 260, 206, 240, 184, 216, 176, 180, 182, 140], true), { fill: skin, ...OL });
  out += path(dSmooth([184, 216, 206, 240, 240, 260, 262, 266, 282, 254, 296, 230, 280, 244, 256, 250, 226, 240, 200, 216, 186, 190], true), { fill: skinShade, opacity: 0.75 });
  out += path('M300 150C296 170 298 200 294 226C302 204 306 176 306 150Z', { fill: skinShade, opacity: 0.6 });
  // brows and eyes
  out += path('M206 143C218 131 238 130 252 138L250 143C236 136 220 137 208 148Z', { fill: hairDark }) + path('M266 140C276 133 290 134 301 143L299 148C290 141 278 140 268 145Z', { fill: hairDark });
  out += path('M216 159C222 154.5 235 154.5 242 159C235 162.5 222 162.5 216 159Z', { fill: PAPER_LIGHT, ...OL2 }) + circle(230, 158, 3.6, { fill: INK })
    + path('M273 161C278 156.5 289 156.5 295 161C289 164.5 278 164.5 273 161Z', { fill: PAPER_LIGHT, ...OL2 }) + circle(285, 160, 3.6, { fill: INK });
  out += path('M209 157C219 148 237 148 247 158M268 159C277 151 290 151 299 160', { ...ink, 'stroke-width': 2.6 });
  out += path('M214 168C222 171 232 171 240 168M272 170C278 172 286 172 292 170', { fill: 'none', stroke: skinShade, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
  // nose and the closed half smile
  out += path('M264 166C267 178 277 186 273 194C269 199 261 198 256 195', ink) + '';
  out += path('M234 215C246 212 256 217 264 215C274 213 282 209 289 204C285 215 272 223 258 223C248 223 240 221 234 215Z', { fill: '#a4453a' });
  out += path('M230 213C246 221 270 220 291 202M291 202C294 200 295 197 295 194', ink);
  out += path('M246 228C256 233 268 231 276 224M252 248C260 252 268 252 274 248M222 196C218 204 218 210 220 214', { fill: 'none', stroke: skinShade, 'stroke-width': 2.4, 'stroke-linecap': 'round' });
  // hair in front: two waves from the parting, and the curls by the cheek
  out += path(dSmooth([262, 54, 230, 48, 195, 60, 170, 88, 157, 124, 154, 160, 160, 192, 176, 204, 187, 182, 190, 156, 198, 126, 212, 106, 232, 95, 252, 88], true), { fill: hair, ...OL });
  out += path(dSmooth([260, 54, 286, 58, 306, 78, 319, 104, 323, 130, 315, 152, 308, 130, 300, 112, 286, 99, 268, 91, 252, 88], true), { fill: hair, ...OL });
  out += path(dSmooth([311, 138, 325, 160, 316, 186, 327, 210, 316, 236, 322, 254, 310, 258, 303, 236, 310, 212, 301, 188, 308, 164, 303, 148], true), { fill: hair, ...OL });
  out += path('M250 64C226 62 204 72 188 92M236 80C216 84 200 98 190 118M176 110C168 130 166 152 170 174M272 66C288 72 300 86 308 104M270 80C282 86 292 96 298 108'
    + 'M132 108C118 128 116 150 124 168M110 150C100 170 100 196 112 212M96 182C86 202 88 226 100 242M120 240C126 260 146 270 162 262M142 214C132 230 136 248 150 256M150 96C140 110 136 126 138 142M124 176C120 190 122 204 130 214M316 170C312 184 314 196 320 206',
    { fill: 'none', stroke: hairDark, 'stroke-width': 3, 'stroke-linecap': 'round' });
  out += path('M206 60C222 52 244 50 258 56C240 56 222 62 208 72ZM168 100C172 86 182 74 194 66C184 80 178 96 174 114ZM90 232C90 248 98 262 110 270C102 258 98 244 100 230ZM282 62C294 66 304 76 310 88C300 78 290 70 280 68ZM104 150C108 140 116 132 124 128C116 138 112 150 112 162Z', { fill: hairLit });
  // earring
  out += line(166, 210, 163, 224, { stroke: INK, 'stroke-width': 2.5 }) + ellipse(161, 239, 9, 14, { fill: PAPER_LIGHT, ...OL2 }) + ellipse(158, 235, 3, 5, { fill: '#ffffff', opacity: 0.7 });
  return g({ transform: 'translate(140 230)' }, out);
}

/** The oval portrait frame with Hattie inside and her nameplate below. */
function portrait(): string {
  const cx = 352, cy = 500;
  const c = clip('ct-oval', ellipse(cx, cy, 190, 253));
  let out = `<defs>${c.def}</defs>`;
  out += ellipse(cx + 6, cy + 8, 206, 270, { fill: INK, opacity: 0.3 });
  out += ellipse(cx, cy, 206, 270, { fill: PAPER, stroke: INK, 'stroke-width': 3.5 });
  out += ellipse(cx, cy, 190, 253, { fill: '#dcab72' });
  out += g({ 'clip-path': c.ref }, ellipse(cx + 150, cy + 150, 140, 220, { fill: '#cf9a62', opacity: 0.45 }), hattie());
  out += ellipse(cx, cy, 190, 253, { fill: 'none', stroke: INK, 'stroke-width': 3 });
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

/** The five goods pictured in the price list. `cx,cy` is the middle of each. */
function coffeeSack(cx: number, cy: number): string {
  return g({ transform: `translate(${cx} ${cy})` },
    poly([-30, -22, 28, -26, 40, 30, 34, 38, -36, 38, -40, 30], { fill: '#d6a468', ...OL }),
    poly([18, -24, 28, -26, 40, 30, 34, 38, 22, 38], { fill: '#b98248' }),
    poly([-32, -36, 30, -38, 28, -24, -30, -20], { fill: '#e2b67a', ...OL }),
    path('M-18 -30l2 6M-4 -32l1 7M10 -32l1 7', { fill: 'none', stroke: INK, 'stroke-width': 1.6 }),
    ellipse(-8, 8, 8, 5.5, { fill: '#6b3d26', transform: 'rotate(-30 -8 8)' }), ellipse(8, 4, 8, 5.5, { fill: '#6b3d26', transform: 'rotate(-30 8 4)' }),
    path('M-14 11L-2 5M2 7L14 1', { fill: 'none', stroke: '#d6a468', 'stroke-width': 1.3 }));
}

function cartridgeBox(cx: number, cy: number): string {
  return g({ transform: `translate(${cx} ${cy})` },
    poly([-62, -16, 10, -34, 50, -24, 50, 18, -22, 34, -62, 22], { fill: '#c5683a', ...OL }),
    poly([-62, -16, 10, -34, 50, -24, -22, -6], { fill: '#dc8248' }), poly([-62, -16, -22, -6, -22, 34, -62, 22], { fill: '#a04e30' }),
    path('M-62 -16L-22 -6L50 -24M-22 -6L-22 34M-34 -22L28 -30', { fill: 'none', stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
    poly([-14, 2, 40, -10, 40, 14, -14, 26], { fill: PAPER_LIGHT, ...OL2 }),
    g({ transform: 'skewY(-12.5)' }, text('.44', 14, 20, 17, { face: 'romanBold', anchor: 'middle' })),
    rect(-54, 0, 9, 11, { fill: '#e2b67a', ...OL2 }),
    path('M46 36L46 14C46 8 56 8 56 14L56 36Z', { fill: '#d39a3c', ...OL2 }), path('M58 36L58 12C58 6 68 6 68 12L68 36Z', { fill: '#d39a3c', ...OL2 }),
    path('M46 30L56 30M58 30L68 30', { fill: 'none', stroke: INK, 'stroke-width': 1.5 }));
}

function beanCan(cx: number, cy: number): string {
  return g({ transform: `translate(${cx} ${cy})` },
    path('M-32 -26L-32 28C-32 40 32 40 32 28L32 -26Z', { fill: '#c9533b', ...OL }),
    path('M14 -22L14 36C26 34 32 32 32 28L32 -26Z', { fill: '#9c3a2e' }),
    path('M-32 22C-32 34 32 34 32 22L32 28C32 40 -32 40 -32 28Z', { fill: PEWTER, ...OL2 }),
    ellipse(0, -26, 32, 10, { fill: PEWTER_LIT, ...OL }), ellipse(0, -26, 22, 6, { fill: PEWTER_DARK, ...OL2 }),
    ellipse(-4, 6, 17, 14, { fill: '#f0d49a', ...OL2 }),
    ellipse(-9, 4, 5, 4, { fill: '#c9533b', ...OL2, 'stroke-width': 1.4 }), ellipse(1, 2, 5, 4, { fill: '#c9533b', ...OL2, 'stroke-width': 1.4 }), ellipse(-3, 11, 5, 4, { fill: '#c9533b', ...OL2, 'stroke-width': 1.4 }));
}

function ropeCoil(cx: number, cy: number): string {
  let twists = '';
  for (let i = 0; i < 15; i++) {
    const x = -60 + i * 8.6;
    if (x > -12 && x < 10) continue;
    twists += `M${x.toFixed(1)} -25l7 9M${x.toFixed(1)} 16l7 9`;
  }
  return g({ transform: `translate(${cx} ${cy}) rotate(-7)` },
    rect(-68, -27, 136, 54, { rx: 27, fill: '#d9a558', ...OL }),
    path('M-66 6C-58 24 -40 27 0 27L44 27C58 26 66 16 68 4C60 14 50 17 40 17L-40 17C-52 17 -60 12 -66 6Z', { fill: '#b07c38' }),
    rect(-48, -9, 34, 18, { rx: 9, fill: PAPER, ...OL2 }), rect(14, -9, 36, 18, { rx: 9, fill: PAPER, ...OL2 }),
    path('M-58 -14C-40 -17 -20 -17 -12 -16M12 -16C30 -18 48 -16 58 -12', { fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    path(twists, { fill: 'none', stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round' }),
    rect(-13, -31, 26, 62, { rx: 5, fill: '#c05c3c', ...OL }), path('M-13 -12H13M-13 0H13M-13 12H13', { fill: 'none', stroke: INK, 'stroke-width': 1.6 }),
    path('M56 20C70 26 74 34 68 40', { fill: 'none', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }),
    path('M56 20C70 26 74 34 68 40', { fill: 'none', stroke: '#d9a558', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
}

function oatSack(cx: number, cy: number): string {
  return g({ transform: `translate(${cx} ${cy})` },
    path('M-26 -22C-44 -4 -50 22 -44 40L46 40C52 20 44 -6 26 -22Z', { fill: '#d6a468', ...OL }),
    path('M16 -20C34 -2 38 22 34 40L46 40C52 20 44 -6 26 -22Z', { fill: '#b98248' }),
    poly([-34, -42, -18, -34, 0, -42, 18, -34, 34, -42, 26, -22, -26, -22], { fill: '#e2b67a', ...OL }),
    rect(-27, -26, 54, 8, { rx: 3, fill: '#a86a3c', ...OL2 }),
    path('M-14 28C-4 16 6 4 14 -8M-6 18C-14 14 -16 8 -14 2C-6 4 -4 10 -6 18ZM0 10C-6 4 -6 -2 -2 -8C4 -4 4 4 0 10ZM-2 22C6 22 12 18 14 12C6 10 0 14 -2 22ZM5 12C12 12 18 8 20 2C12 0 6 4 5 12Z', { fill: '#8a5a2c', stroke: '#6b3d26', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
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
    ceiling(), backWall(), shelves(), storeWindow(), lantern(), foreground(),
    rect(0, 0, 2000, 1131, { fill: '#3a1c2a', opacity: 0.08 }),
    hud(), banner(), dialogue(), priceList(), portrait(),
  ]);
}
