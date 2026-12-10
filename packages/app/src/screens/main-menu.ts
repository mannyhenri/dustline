// Title screen and main menu. Design: Same-art-direction-as-the-reference-exac.png
import {
  EVENING, INK, PAPER_LIGHT, bullet, circle, cloud, ellipse, g, n, paper, path, poly, rect,
  riderBack, rule, selectBar, skyBands, star, svgDoc, text, textWidth,
} from '@dustline/render';
import { bigMesa, bushes, place, sward, vistaLand } from './vista.ts';

const P = EVENING;
// the menu design's clouds: cream tops over a dusty mauve underside
const CLOUDS = { ...EVENING, cloudLit: '#fddfb8', cloudShade: '#826b80' };

/** Points and tangents along a rounded rectangle, every `step` pixels, clockwise from the top left. */
function roundRectWalk(x0: number, y0: number, x1: number, y1: number, r: number, step: number): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  const arc = (Math.PI / 2) * r, sides = [x1 - x0 - 2 * r, y1 - y0 - 2 * r];
  const total = 2 * (sides[0]! + sides[1]!) + 4 * arc, count = Math.round(total / step);
  const corner = (cx: number, cy: number, a0: number, t: number): [number, number, number, number] => {
    const a = a0 + (t / r);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, -Math.sin(a), Math.cos(a)];
  };
  for (let i = 0; i < count; i++) {
    let t = (i / count) * total;
    if (t < sides[0]!) { out.push([x0 + r + t, y0, 1, 0]); continue; }
    t -= sides[0]!;
    if (t < arc) { out.push(corner(x1 - r, y0 + r, -Math.PI / 2, t)); continue; }
    t -= arc;
    if (t < sides[1]!) { out.push([x1, y0 + r + t, 0, 1]); continue; }
    t -= sides[1]!;
    if (t < arc) { out.push(corner(x1 - r, y1 - r, 0, t)); continue; }
    t -= arc;
    if (t < sides[0]!) { out.push([x1 - r - t, y1, -1, 0]); continue; }
    t -= sides[0]!;
    if (t < arc) { out.push(corner(x0 + r, y1 - r, Math.PI / 2, t)); continue; }
    t -= arc;
    if (t < sides[1]!) { out.push([x0, y1 - r - t, 0, -1]); continue; }
    t -= sides[1]!;
    out.push(corner(x0 + r, y0 + r, Math.PI, t));
  }
  return out;
}

/** The rope-bordered title board. */
function titleBoard(): string {
  const X0 = 432, Y0 = 39, X1 = 1561, Y1 = 251, R = 64, rope = '#f8dcae';
  const d = `M${X0 + R} ${Y0}H${X1 - R}A${R} ${R} 0 0 1 ${X1} ${Y0 + R}V${Y1 - R}A${R} ${R} 0 0 1 ${X1 - R} ${Y1}H${X0 + R}A${R} ${R} 0 0 1 ${X0} ${Y1 - R}V${Y0 + R}A${R} ${R} 0 0 1 ${X0 + R} ${Y0}Z`;
  // the board: deep orange at its ends, glowing to cream behind the lettering
  let out = path(d, { fill: '#e6764b' });
  out += ellipse(1000, 150, 548, 100, { fill: '#ee8550' }) + ellipse(1000, 154, 490, 93, { fill: '#f59758' }) + ellipse(1000, 158, 420, 85, { fill: '#f9ab6a' })
    + ellipse(1000, 160, 350, 76, { fill: '#fbbd7c' }) + ellipse(1000, 162, 270, 66, { fill: '#fccc91' }) + ellipse(1000, 164, 180, 52, { fill: '#fdd7a3' });
  // the rope: a pale cord with the lay of its strands drawn across it
  out += path(d, { fill: 'none', stroke: INK, 'stroke-width': 19 }) + path(d, { fill: 'none', stroke: rope, 'stroke-width': 13 });
  let lay = '';
  for (const [x, y, tx, ty] of roundRectWalk(X0, Y0, X1, Y1, R, 23)) {
    const nx = -ty, ny = tx;
    lay += `M${(x - tx * 9 - nx * 7.5).toFixed(1)} ${(y - ty * 9 - ny * 7.5).toFixed(1)}Q${(x - tx * 2 - nx * 2).toFixed(1)} ${(y - ty * 2 - ny * 2).toFixed(1)} ${(x + tx * 9 + nx * 7.5).toFixed(1)} ${(y + ty * 9 + ny * 7.5).toFixed(1)}`;
  }
  out += path(lay, { fill: 'none', stroke: INK, 'stroke-width': 3.2, 'stroke-linecap': 'round' });
  // the knot under the board: two tails, two loops and the bight between them
  const cord = { fill: rope, stroke: INK, 'stroke-width': 3.6, 'stroke-linejoin': 'round' } as const;
  out += path('M996 258C984 254 962 258 952 264C944 270 948 280 960 281C976 280 992 272 1000 266Z', cord)
    + path('M1004 258C1016 254 1038 258 1048 264C1056 270 1052 280 1040 281C1024 280 1008 272 1000 266Z', cord);
  out += ellipse(983, 246, 16, 13, cord) + ellipse(1019, 246, 16, 13, cord);
  out += path('M968 250C976 246 986 248 992 254M1034 250C1026 246 1014 248 1008 254', { fill: 'none', stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round' });
  out += ellipse(1000, 253, 12, 13, cord) + path('M1001 247C1005 248 1008 250 1009 253', { fill: 'none', stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'round' });
  out += star(506, 142, 40) + star(1478, 142, 40);
  out += text('DUSTLINE', 1000, 218, 156, { face: 'slab', anchor: 'middle', maxWidth: 820, weight: 37 });
  return out;
}

/** The paper menu on the right. */
function menu(): string {
  let out = paper(1432, 322, 536, 698, { seed: 4, notch: 9, shadow: 7 });
  out += star(1494, 376, 17) + star(1918, 376, 17);
  out += text('MAIN MENU', 1706, 398, 48, { face: 'slab', anchor: 'middle', maxWidth: 350 });
  out += rule(1460, 1940, 426, { double: true });
  out += selectBar(1458, 458, 484, 66, 2) + bullet(1506, 490, 17, PAPER_LIGHT, 4);
  out += text('CONTINUE', 1562, 504, 30, { face: 'slab', fill: PAPER_LIGHT });
  const rows = ['NEW TERRITORY', 'SEED: 77412', 'LOAD', 'SETTINGS', 'QUIT'];
  rows.forEach((label, i) => {
    const y = 575 + i * 73;
    out += rule(1470, 1932, y - 35, { width: 2 }) + bullet(1506, y, 17) + text(label, 1562, y + 14, 30, { face: 'slab' });
  });
  out += rule(1470, 1932, 908, { width: 2 }) + rule(1460, 1940, 940, { double: true });
  // footer: three facts spread across the panel with dots between
  const facts = ['A territory of 64 km²', '5 towns', '400 souls'];
  const widths = facts.map((f) => textWidth(f, 17, { face: 'italic' }));
  const gap = (452 - widths.reduce((a, b) => a + b, 0)) / 2;
  let x = 1470;
  facts.forEach((f, i) => {
    out += text(f, x, 982, 17, { face: 'italic' });
    x += widths[i]! + gap;
    if (i < 2) out += circle(x - gap / 2, 975, 2.5, { fill: INK });
  });
  return out;
}

/** The near hillside, the rock ledge and the rider on it. */
/** The farthest mountains: a blue range with two snowy heads, and a paler one behind it. */
function farRange(): string {
  return poly([300, 600, 360, 586, 392, 566, 420, 578, 470, 590, 540, 582, 600, 568, 628, 560, 660, 574, 720, 592, 800, 584, 880, 596, 960, 588, 1040, 578, 1100, 590, 1180, 584, 1260, 596, 1340, 588, 1420, 600, 1420, 700, 300, 700], { fill: '#a6b1d5' })
    + poly([300, 616, 380, 600, 460, 606, 540, 596, 600, 580, 640, 590, 740, 612, 860, 604, 940, 618, 1060, 606, 1160, 620, 1300, 612, 1420, 624, 1420, 700, 300, 700], { fill: '#9095c6' })
    + poly([374, 578, 392, 566, 420, 578, 404, 580, 394, 574, 384, 582], { fill: '#f7e9dc' }) + poly([606, 566, 628, 560, 660, 574, 640, 574, 628, 568, 616, 574], { fill: '#f7e9dc' });
}

/** The far country as the title screen shows it: purple ranges, two mesas and the butte with its spires, sinking into pink haze. */
function farLand(): string {
  return poly([293, 618, 560, 613, 667, 616, 738, 620, 809, 628, 916, 634, 1022, 631, 1093, 640, 1182, 636, 1440, 631, 1440, 753, 293, 753], { fill: '#949aca' })
    + poly([293, 662, 560, 653, 782, 660, 853, 653, 933, 653, 1093, 660, 1165, 653, 1236, 649, 1440, 653, 1440, 753, 293, 753], { fill: '#8782b0' })
    + poly([293, 689, 560, 684, 809, 693, 933, 702, 1022, 720, 1440, 711, 1440, 753, 293, 753], { fill: '#827a9e' })
    + poly([942, 753, 987, 723, 1093, 711, 1440, 707, 1440, 753], { fill: '#847698' })
    + poly([560, 689, 587, 676, 613, 667, 809, 662, 827, 680, 853, 702, 738, 698, 613, 693], { fill: '#927aa2' })
    + poly([615, 667, 628, 644, 711, 641, 796, 638, 805, 662, 811, 673, 613, 673], { fill: '#ee8a84' })
    + poly([628, 644, 796, 638, 798, 643, 629, 649], { fill: '#f6c8a8' })
    + poly([667, 650, 676, 649, 677, 671, 668, 671], { fill: '#c9788c' })
    + poly([738, 646, 747, 646, 750, 671, 740, 671], { fill: '#c9788c' })
    + poly([782, 644, 795, 643, 805, 662, 811, 673, 788, 673], { fill: '#c9788c' })
    + poly([613, 673, 811, 673, 827, 684, 720, 687, 622, 684], { fill: '#d28d9c' })
    + poly([720, 669, 773, 668, 777, 673, 718, 674], { fill: '#c6aca6' })
    + poly([871, 698, 907, 684, 1076, 682, 1111, 698], { fill: '#a08bb1' })
    + poly([907, 684, 916, 664, 924, 658, 1053, 655, 1062, 667, 1076, 682], { fill: '#d78fa3' })
    + poly([924, 658, 1053, 655, 1055, 660, 924, 662], { fill: '#e9b5ae' })
    + poly([960, 662, 967, 662, 969, 683, 960, 683], { fill: '#bd7f9a' })
    + poly([1022, 660, 1031, 660, 1035, 682, 1024, 683], { fill: '#bd7f9a' })
    + poly([1229, 644, 1300, 644, 1351, 649, 1387, 667, 1440, 680, 1440, 698, 1360, 702, 1271, 698, 1182, 702, 1111, 711, 1040, 720, 1093, 702, 1147, 684, 1200, 662], { fill: '#f98d6c' })
    + poly([1129, 689, 1157, 676, 1187, 676, 1218, 667, 1209, 689], { fill: '#f98d6c' })
    + poly([1182, 687, 1236, 676, 1360, 673, 1440, 687, 1440, 694, 1342, 689, 1218, 693, 1138, 702], { fill: '#85799b' })
    + poly([1213, 660, 1347, 662, 1360, 668, 1205, 665], { fill: '#f8d9b2' })
    + poly([1229, 646, 1236, 591, 1249, 582, 1271, 584, 1298, 591, 1301, 646], { fill: '#f58d6a' })
    + poly([1282, 586, 1298, 591, 1301, 646, 1285, 646, 1287, 609], { fill: '#b0727f' })
    + poly([1253, 600, 1259, 600, 1261, 644, 1253, 644], { fill: '#d9765e' })
    + poly([1307, 646, 1309, 613, 1321, 609, 1325, 646], { fill: '#f58d6a' })
    + poly([1326, 646, 1328, 607, 1346, 607, 1353, 649], { fill: '#f58d6a' })
    + poly([1339, 607, 1346, 607, 1353, 649, 1341, 649], { fill: '#8a7090' })
    + poly([1317, 610, 1321, 609, 1325, 646, 1317, 646], { fill: '#b0727f' })
    + poly([1157, 678, 1161, 653, 1173, 649, 1182, 655, 1185, 676], { fill: '#f58d6a' })
    + poly([1175, 650, 1182, 655, 1185, 676, 1177, 677], { fill: '#b0727f' })
    + poly([1316, 711, 1440, 698, 1440, 711, 1360, 717], { fill: '#f78c70' })
    + poly([1182, 717, 1289, 708, 1325, 712, 1236, 723], { fill: '#f78c70' })
    + rect(250, 745, 1200, 30, { fill: '#bd949e' }) + rect(250, 762, 1200, 26, { fill: '#cb9795' }) + rect(250, 786, 1200, 26, { fill: '#e0a088' });
}

/** A dark pine of the left slope: ragged tiers, the sunny side picked out. */
function pine(x: number, base: number, h: number): string {
  const tiers = h > 70 ? 7 : h > 40 ? 5 : 4, w = h * 0.24;
  const left: number[] = [], right: number[] = [], sun: number[] = [];
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers, t1 = (i + 1) / tiers;
    const y0 = base - h * 0.08 - (h * 0.92) * (1 - t1), half = w * (0.25 + 0.75 * t1), tuck = w * (0.12 + 0.4 * t1);
    const yTop = base - h * 0.08 - (h * 0.92) * (1 - t0);
    left.push(x - (i === 0 ? 0 : w * (0.12 + 0.4 * t0)), yTop, x - half, y0);
    right.push(x + (i === 0 ? 0 : w * (0.12 + 0.4 * t0)), yTop, x + half, y0 - h * 0.015);
    sun.push(x - half, y0, x - tuck * 0.4, y0 - h * 0.05, x - tuck, yTop + h * 0.02);
  }
  const rightBack: number[] = [];
  for (let i = right.length - 2; i >= 0; i -= 2) rightBack.push(right[i]!, right[i + 1]!);
  let out = rect(x - h * 0.02, base - h * 0.1, h * 0.04, h * 0.1, { fill: '#2e2a22' }) + poly([...left, ...rightBack], { fill: '#3a3326' });
  for (let i = 0; i < sun.length; i += 6) out += poly(sun.slice(i, i + 6), { fill: '#5e5038' });
  return out;
}

/** The dark pines on the mesa's benches. */
function mesaPines(): string {
  const at = [6, 440, 50, 34, 446, 44, 60, 452, 36, 88, 458, 34, 112, 462, 30, 4, 560, 70, 30, 566, 60, 60, 562, 50, 96, 590, 56, 130, 596, 44, 170, 600, 50,
    200, 606, 56, 232, 612, 50, 262, 620, 44, 300, 628, 50, 330, 636, 44, 370, 644, 40, 400, 650, 36];
  let out = '';
  for (let i = 0; i < at.length; i += 3) out += pine(at[i]!, at[i + 1]!, at[i + 2]!);
  return out;
}

/** A juniper: a dark ragged crown of leafy points, its sunny side picked out. */
function juniper(x: number, base: number, h: number): string {
  const w = h * 0.55, k = 6, top: number[] = [], sun: number[] = [];
  for (let i = 0; i <= k; i++) {
    const t = i / k, a = Math.PI * (1 - t), wob = ((i * 37 + Math.round(x)) % 5) / 5;
    const px = x + Math.cos(a) * w, py = base - Math.sin(a) * h * (0.72 + wob * 0.28);
    top.push(px - w * 0.5 / k, py + h * 0.08, px + (wob - 0.5) * h * 0.08, py - h * (0.06 + wob * 0.1) * Math.sin(a), px + w * 0.5 / k, py + h * 0.08);
    if (t > 0.1 && t < 0.6) sun.push(px - w * 0.5 / k, py + h * 0.12, px, py - h * 0.04, px + w * 0.5 / k, py + h * 0.12, px + w * 0.2 / k, py + h * 0.34, px - w * 0.6 / k, py + h * 0.3);
  }
  let out = poly([x - w, base, ...top, x + w, base], { fill: '#5a5340' });
  for (let i = 0; i < sun.length; i += 10) out += poly(sun.slice(i, i + 10), { fill: '#8a7446' });
  return out;
}

function foreground(): string {
  const lit = '#fca969', mid = '#bd7e4a', dark = '#60413d', deep = '#423132', boulderTone = '#76544a';
  const blades = ['#fcb645', '#605845', '#dfa036', '#7c5a26', '#fdcf66', '#a8782a'];
  const ink = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' } as const;
  let out = '';
  out += poly([-20, 690, 120, 720, 300, 770, 520, 830, 700, 880, 900, 960, 1100, 1010, 1500, 1090, 1700, 1140, -20, 1140], { fill: '#fcb645' });
  out += poly([-20, 700, 160, 740, 360, 800, 300, 830, 100, 800, -20, 790], { fill: '#fdc75c' });
  out += poly([300, 800, 520, 850, 700, 900, 640, 912, 460, 880, 320, 840], { fill: '#e3a038', opacity: 0.7 });
  // pines down the left slope
  const pines = [-6, 800, 150, 30, 806, 120, 62, 800, 80, 108, 806, 86, 122, 872, 116, 152, 862, 76, 196, 880, 60, 232, 902, 88, 262, 912, 66, 292, 922, 46, 314, 932, 34,
    40, 690, 44, 70, 700, 36, 96, 708, 40, 126, 716, 30, 150, 726, 34, 178, 738, 28, 204, 748, 30, 232, 756, 24, 262, 766, 26, 292, 774, 20, 322, 780, 18];
  for (let i = 0; i < pines.length; i += 3) out += pine(pines[i]!, pines[i + 1]!, pines[i + 2]!);
  // the hedge of scrub along the foot of the slope
  out += path('M176 800C190 786 204 796 214 788C226 778 236 792 250 786C262 778 276 792 290 786C304 778 318 794 334 788C346 782 360 792 372 798Z', { fill: '#6b6a45' });
  out += bushes([330, 960, 12, 356, 964, 10, 780, 905, 12, 806, 902, 16, 836, 906, 14, 868, 900, 20, 900, 906, 15, 934, 902, 12, 1040, 962, 13, 1070, 966, 17, 1104, 962, 14,
    1180, 1004, 14, 1212, 1008, 18, 1248, 1012, 15, 1290, 1020, 12, 1330, 1026, 16, 1366, 1030, 13], P, 6);
  // boulders at the left edge
  out += poly([-10, 930, -10, 812, 30, 802, 70, 812, 104, 840, 122, 890, 110, 930], { fill: boulderTone, ...ink }) + poly([-10, 812, 30, 802, 70, 812, 96, 834, 50, 846, -10, 850], { fill: '#f6a57a' })
    + poly([50, 846, 96, 834, 122, 890, 110, 930, 70, 930], { fill: dark }) + path('M-10 850L50 846L70 930M20 860L30 900', { fill: 'none', stroke: INK, 'stroke-width': 2.2 });
  out += poly([66, 968, 90, 906, 130, 884, 200, 880, 244, 900, 262, 968], { fill: boulderTone, ...ink }) + poly([90, 906, 130, 884, 200, 880, 236, 898, 180, 912, 110, 918], { fill: '#f6a57a' })
    + poly([180, 912, 236, 898, 262, 968, 200, 968], { fill: dark }) + path('M110 918L180 912L200 968', { fill: 'none', stroke: INK, 'stroke-width': 2.2 });
  out += sward([-20, 930, 270, 968, 200, 1030, -20, 1040], 26, 50, 90, blades, 41, 0.5);
  out += sward([-20, 960, 330, 990, 220, 1050, -20, 1070], 16, 60, 110, ['#3a332b', '#fcb645', '#4c4636', '#dfa036', '#fcb645', '#7c5a26'], 46, 0.55);
  // the ledge: a sunlit slab, its shaded right face, the front rock and the crevice between
  out += poly([20, 1140, 100, 1076, 180, 1040, 262, 1002, 330, 1000, 420, 976, 520, 960, 650, 934, 700, 950, 762, 950, 850, 966, 872, 1002, 892, 1060, 840, 1076, 790, 1086, 760, 1140], { fill: lit, ...ink });
  out += poly([100, 1076, 180, 1040, 262, 1002, 330, 1000, 300, 1018, 220, 1046, 150, 1076], { fill: '#fdbb80' });
  // the right-hand block: lit top, dark face
  out += poly([770, 1006, 850, 984, 872, 1002, 892, 1060, 840, 1076, 800, 1046], { fill: dark });
  out += poly([762, 950, 850, 966, 850, 984, 770, 1006, 712, 972], { fill: '#fdbb80' });
  // the horse's shadow across the slab, and the shaded step below it
  out += poly([436, 1016, 520, 992, 600, 976, 650, 956, 700, 966, 770, 1006, 700, 1012, 690, 1026, 640, 1038, 560, 1052, 520, 1046, 480, 1066, 430, 1060], { fill: dark });
  out += poly([650, 934, 700, 950, 712, 972, 700, 964, 650, 952, 600, 972, 590, 950], { fill: deep });
  out += poly([300, 1040, 360, 1034, 372, 1052, 330, 1064, 296, 1058], { fill: dark });
  out += poly([372, 1140, 384, 1108, 470, 1090, 540, 1072, 566, 1098, 610, 1140], { fill: dark }) + poly([470, 1112, 530, 1096, 548, 1104, 500, 1124], { fill: mid });
  out += poly([660, 1066, 700, 1050, 760, 1066, 800, 1084, 770, 1140, 690, 1140, 716, 1100], { fill: dark });
  out += poly([690, 1140, 720, 1108, 760, 1090, 800, 1084, 770, 1140], { fill: deep });
  // the front rock
  out += poly([760, 1140, 790, 1086, 850, 1062, 930, 1066, 990, 1090, 1030, 1140], { fill: lit, ...ink });
  out += poly([760, 1140, 790, 1086, 812, 1100, 800, 1140], { fill: dark }) + poly([790, 1086, 850, 1062, 930, 1066, 990, 1090, 930, 1084, 860, 1080, 812, 1100], { fill: '#fdbb80' });
  out += poly([930, 1084, 990, 1090, 1030, 1140, 960, 1140], { fill: mid });
  out += path('M262 1002L300 1018L330 1000M420 976L446 992M180 1040L220 1046M520 1050L480 1070M700 950L712 972L770 1006L800 1046M850 966L850 984L770 1006M930 1084L960 1140M100 1076L150 1076',
    { fill: 'none', stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  out += riderBack(470, 1052, 0.88, undefined, { dust: false });
  // tall grass in front of the ledge and the scrub at the bottom right
  const darkBlades = ['#605845', '#605845', '#7c5a26', '#fcb645', '#4c4636'];
  out += sward([-20, 1070, 150, 1096, 190, 1140, -20, 1140], 22, 80, 130, ['#fcb645', '#3a332b', '#dfa036', '#fcb645', '#fdcf66', '#4c4636'], 43, 0.5);
  out += sward([200, 1110, 380, 1100, 400, 1140, 180, 1140], 14, 60, 100, darkBlades, 44, 0.5);
  out += sward([900, 1060, 1120, 1080, 1160, 1140, 1010, 1140], 26, 60, 110, ['#3a332b', '#4c4636', '#3a332b', '#7c5a26', '#4e3f2a'], 45, -0.3);
  out += sward([1000, 1090, 1300, 1096, 1320, 1140, 1020, 1140], 18, 50, 90, ['#3a332b', '#4c4636', '#4e3f2a', '#fcb645'], 47, 0.5);
  out += sward([1080, 1104, 1420, 1108, 1440, 1140, 1080, 1140], 30, 36, 70, blades, 42, 0.5);
  // a shaded swale and the line of juniper scrub along it in the bottom right corner
  out += poly([1190, 1012, 1400, 1018, 1600, 1040, 1800, 1050, 2000, 1040, 2000, 1080, 1700, 1090, 1400, 1060, 1240, 1036], { fill: '#e09a3a' });
  const scrub = [1240, 1030, 26, 1272, 1036, 22, 1300, 1040, 30, 1330, 1046, 24, 1380, 1056, 34, 1420, 1062, 28, 1600, 1074, 40, 1636, 1080, 34, 1672, 1078, 46,
    1720, 1084, 38, 1840, 1080, 60, 1880, 1086, 50, 1920, 1078, 70, 1960, 1084, 56, 1996, 1076, 74];
  for (let i = 0; i < scrub.length; i += 3) out += juniper(scrub[i]!, scrub[i + 1]!, scrub[i + 2]!);
  return out;
}

export function render(): string {
  const sky = skyBands(P, [115, 230, 340, 445, 525, 600])
    + cloud(110, 352, 540, 90, CLOUDS, 3) + cloud(580, 478, 850, 200, CLOUDS, 5) + cloud(1540, 292, 450, 80, CLOUDS, 8)
    + cloud(840, 520, 230, 16, CLOUDS, 9) + cloud(1210, 552, 190, 22, CLOUDS, 12);
  return svgDoc([
    sky,
    rect(0, 598, 2000, 240, { fill: P.sky[5] ?? P.sky[4]! }),
    farRange(),
    // the far country is drawn a little narrower than on the riding screen, at its full height
    farLand(),
    g({ transform: 'translate(-188 227) scale(0.9 1)' }, vistaLand(P, { xMax: 2450, yMax: 1000, waypoint: false, far: false, plainTop: 584 })),
    place(3, 299, 0.8, bigMesa(P)),
    mesaPines(),
    foreground(),
    titleBoard(),
    menu(),
  ]);
}
