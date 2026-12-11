// Title screen and main menu. Design: Same-art-direction-as-the-reference-exac.png
import {
  EVENING, INK, PAPER_LIGHT, bullet, circle, cloud, dSmooth, ellipse, g, paper, path, poly, rect,
  riderBack, rng, rule, selectBar, skyBands, star, svgDoc, text, textWidth,
} from '@dustline/render';
import { sward, vistaLand } from './vista.ts';

// the sky of the menu design: red at the top, through orange, to pale gold at the horizon
const P = { ...EVENING, sky: ['#c8533a', '#df633c', '#f0733d', '#fd9142', '#febb51', '#fdd370'] };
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
  const glow = ['#ec8250', '#f39457', '#f8a765', '#fbb876', '#fcc689', '#fdcd94'];
  glow.forEach((fill, i) => {
    const m = 10 + i * 9, r = Math.max(R - m, 8) + i * 4;
    out += path(`M${X0 + m + r} ${Y0 + m}H${X1 - m - r}A${r} ${r} 0 0 1 ${X1 - m} ${Y0 + m + r}V${Y1 - m - r}A${r} ${r} 0 0 1 ${X1 - m - r} ${Y1 - m}H${X0 + m + r}A${r} ${r} 0 0 1 ${X0 + m} ${Y1 - m - r}V${Y0 + m + r}A${r} ${r} 0 0 1 ${X0 + m + r} ${Y0 + m}Z`, { fill });
  });
  out += ellipse(1000, 150, 400, 66, { fill: '#fdd39d' }) + ellipse(1000, 150, 300, 50, { fill: '#fdd9a8' });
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

/** A dark fir: ragged tiers, the sunny side picked out. `x, base` is its foot. */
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
  let out = rect(x - h * 0.02, base - h * 0.1, h * 0.04, h * 0.1, { fill: '#2e2a22' }) + poly([...left, ...rightBack], { fill: '#42382a' });
  for (let i = 0; i < sun.length; i += 6) out += poly(sun.slice(i, i + 6), { fill: '#6e6034' });
  return out;
}

/** Firs at hand-picked spots (x, foot, height triples), the farther ones drawn first. */
function pinesAt(at: number[]): string {
  const items: [number, number, number][] = [];
  for (let i = 0; i < at.length; i += 3) items.push([at[i]!, at[i + 1]!, at[i + 2]!]);
  items.sort((a, b) => a[1] - b[1]);
  return items.map(([x, y, h]) => pine(x, y, h)).join('');
}

/** A cottonwood seen from far off: a ragged crown of small round lobes, olive where the sun reaches it. `x, y` is its foot, `r` its half-width. */
function tree(x: number, y: number, r: number, i = 0): string {
  const q = rng(i * 97 + 13), dark = '#55534a', lit = '#84744c', h = 0.8 + q() * 0.35;
  let back = '', front = '';
  const lobes = [-0.6, -0.42, 0.42, -0.2, -0.78, 0.5, 0.25, -0.95, 0.5, 0.62, -0.55, 0.46, 0.1, -0.42, 0.56, -0.3, -0.3, 0.4, 0.45, -0.28, 0.4];
  for (let k = 0; k < lobes.length; k += 3) {
    const cx = x + (lobes[k]! + (q() - 0.5) * 0.2) * r, cy = y + (lobes[k + 1]! + (q() - 0.5) * 0.14) * r * h, s = lobes[k + 2]! * r * (0.85 + q() * 0.3);
    back += circle(cx, cy, s, { fill: dark });
    if (k >= 3 && k <= 12) front += circle(cx + s * 0.22, cy - s * 0.2, s * 0.72, { fill: lit });
  }
  return ellipse(x + r * 0.2, y, r * 1.15, r * 0.2, { fill: '#6a5a50', opacity: 0.7 }) + back + front
    + circle(x - r * 0.1, y - r * 0.5 * h, r * 0.2, { fill: dark }) + circle(x + r * 0.42, y - r * 0.32 * h, r * 0.16, { fill: dark });
}

/** Trees at hand-picked spots (x, foot y, half-width triples), with low scrub filling the gaps between near neighbours. */
function trees(at: number[]): string {
  let out = '';
  for (let i = 0; i < at.length; i += 3) {
    if (i >= 3 && Math.abs(at[i]! - at[i - 3]!) < 70) out += tree((at[i]! + at[i - 3]!) / 2, (at[i + 1]! + at[i - 2]!) / 2 + 1, Math.min(at[i + 2]!, at[i - 1]!) * 0.55, i + 500);
    out += tree(at[i]!, at[i + 1]!, at[i + 2]!, i);
  }
  return out;
}

const f = (pts: number[], fill: string, a: Record<string, string | number> = {}) => poly(pts, { fill, ...a });
const edge = { stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' } as const;
const crack = (d: string, w = 1.8, c = '#6a3238') => path(d, { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

/** The big stepped mesa on the left: a sunlit top block, cream bands, maroon shadow faces, firs on its benches. */
function mesa(): string {
  const LIT = '#fc8746', RED = '#f17552', SH = '#835356', DP = '#6c4a54', CR = '#fdd39d', CRS = '#86747b', GR = '#fdb152';
  let out = '';
  // the grassy shoulder at the far left and the cliff under it
  out += f([-5, 398, 40, 410, 78, 438, 70, 462, -5, 462], GR);
  out += f([-5, 452, 76, 446, 60, 520, -5, 520], LIT) + f([20, 452, 30, 452, 26, 506, 18, 510], SH) + f([44, 450, 52, 449, 46, 500], SH);
  // the top block
  out += f([77, 440, 95, 431, 119, 422, 154, 421, 194, 433, 244, 440, 253, 479, 262, 506, 262, 520, 57, 520, 66, 480], LIT, edge);
  out += f([180, 430, 194, 433, 244, 440, 253, 479, 262, 506, 262, 520, 198, 520, 192, 484, 178, 456], SH);
  out += f([212, 437, 222, 438, 232, 520, 220, 520], DP, { opacity: 0.55 }) + f([196, 470, 204, 462, 210, 520, 200, 520], LIT, { opacity: 0.55 });
  out += f([80, 441, 96, 433, 120, 425, 154, 424, 190, 434, 172, 437, 150, 431, 120, 432, 98, 441], '#fdb476');
  out += f([110, 440, 118, 437, 116, 486], SH) + f([138, 432, 146, 432, 150, 470, 143, 482], SH) + f([162, 434, 168, 435, 172, 500, 166, 496], SH) + f([84, 452, 90, 450, 86, 498], '#e0693c');
  out += crack('M100 438L96 500M128 430L126 470M154 428L158 500M124 478L140 482M88 470L100 474M206 440L210 500M236 444L244 500', 1.8);
  // the cream band under it
  out += f([-5, 503, 60, 502, 140, 501, 262, 504, 264, 521, 140, 519, 60, 520, -5, 522], CR) + f([176, 502, 262, 504, 264, 521, 180, 520], CRS);
  // the face under the band and the second, lower block to the right
  out += f([-5, 520, 264, 521, 272, 560, 282, 604, 200, 604, 120, 575, 60, 560, -5, 556], RED);
  out += f([180, 520, 264, 521, 274, 560, 290, 612, 232, 604, 204, 560], SH) + f([150, 521, 158, 521, 170, 566, 160, 560], SH);
  out += f([260, 503, 300, 508, 348, 519, 352, 532, 361, 598, 374, 620, 387, 646, 300, 646, 282, 604, 266, 540], SH, edge);
  out += f([282, 512, 298, 514, 306, 572, 296, 592, 288, 560], '#f08845') + f([318, 517, 332, 519, 340, 590, 330, 602, 322, 560], '#e97c48') + f([344, 560, 352, 556, 362, 600, 352, 610], DP);
  out += crack('M272 510L280 580M310 514L314 600M340 524L348 610', 1.8, '#4c3440');
  // the shaded slope below, with sunlit strata showing through
  out += f([266, 634, 300, 644, 387, 646, 396, 700, 404, 760, 374, 756, 320, 742, 290, 700], '#7c5c6d');
  out += f([300, 652, 344, 656, 356, 670, 312, 666], '#f0744f') + f([312, 686, 356, 692, 366, 708, 324, 702], '#f0744f') + f([334, 718, 372, 724, 380, 738, 344, 734], '#e9805a');
  // the grassy bench under the top block
  out += f([-5, 550, 60, 556, 120, 570, 180, 588, 216, 604, 120, 598, -5, 594], GR);
  // the small sunlit dome and its cream ledge
  out += path(dSmooth([212, 606, 230, 584, 262, 574, 296, 578, 318, 592, 328, 606]) + 'Z', { fill: '#f79548' });
  out += f([240, 582, 262, 576, 294, 580, 310, 590, 280, 584], '#fdb650') + f([300, 580, 318, 592, 328, 606, 310, 606], '#ad6e58');
  out += f([214, 602, 330, 604, 378, 612, 380, 624, 330, 617, 218, 616], CR) + f([318, 604, 378, 612, 380, 624, 330, 617, 320, 616], CRS);
  out += f([218, 616, 330, 617, 380, 624, 384, 640, 300, 640, 230, 634], '#e9703f') + f([300, 617, 380, 624, 386, 646, 310, 644], SH);
  // the lower cliff: cream band, red face, shadowed end
  out += f([-5, 610, 88, 606, 140, 612, 186, 628, 198, 652, 192, 690, -5, 690], RED, edge);
  out += f([148, 614, 186, 628, 198, 652, 192, 690, 162, 690, 156, 640], SH) + f([78, 607, 92, 607, 96, 676, 84, 680], SH) + f([30, 610, 38, 610, 34, 660], '#d9603c');
  out += f([-5, 592, 88, 588, 140, 594, 190, 612, 187, 629, 140, 612, 88, 606, -5, 610], CR);
  out += f([60, 589, 74, 589, 80, 606, 64, 607], CRS) + f([120, 592, 140, 594, 190, 612, 187, 629, 160, 618, 150, 606, 140, 612, 132, 602, 124, 608], CRS);
  out += crack('M14 612L10 660M56 610L60 672M120 612L124 680M176 630L172 684', 1.8);
  // the third step and the talus dome at the foot
  out += f([189, 629, 268, 634, 272, 649, 192, 645], CR) + f([232, 632, 268, 634, 272, 649, 236, 647], CRS);
  out += f([192, 645, 272, 649, 290, 700, 302, 744, 222, 722, 200, 684], SH) + crack('M214 648L220 700M250 650L262 716', 1.8, '#4c3440');
  out += path(dSmooth([130, 704, 148, 668, 180, 656, 214, 660, 236, 690, 248, 722]) + 'L130 722Z', { fill: '#f0744f' });
  out += f([166, 662, 182, 658, 212, 662, 196, 668], '#f99a5e') + f([214, 660, 236, 690, 248, 722, 228, 716, 220, 688], '#a8574a');
  // firs: along the shoulder, thick on the bench, a few on the ledges
  out += pinesAt([4, 418, 36, 20, 424, 30, 34, 430, 38, 50, 438, 28, 64, 444, 26, 78, 450, 20,
    8, 548, 70, 42, 554, 60, 70, 562, 48, 96, 572, 56, 26, 570, 40, 60, 582, 44, 124, 590, 40, 150, 596, 46, 108, 592, 30,
    172, 606, 42, 196, 614, 50, 208, 620, 36, 226, 630, 30, 246, 634, 36, 260, 636, 22]);
  return out;
}

/** The two grassy hills that run down from the mesa to the plain, with their firs. */
function hills(): string {
  let out = '';
  // the far hill, hazy shrubs along its foot
  out += f([-5, 672, 66, 686, 132, 704, 198, 730, 264, 752, 352, 768, 420, 790, 520, 822, 520, 860, -5, 860], '#fdb152');
  out += f([-5, 690, 80, 706, 180, 740, 120, 742, -5, 720], '#fec25e');
  out += path('M150 800C160 786 172 792 180 786C190 778 202 790 212 784C224 776 238 790 250 786C262 780 276 792 290 788C304 782 318 796 332 792C346 788 360 798 372 796C382 794 390 800 396 804Z', { fill: '#868278' });
  out += pinesAt([10, 678, 30, 30, 682, 22, 46, 686, 26, 80, 694, 40, 100, 700, 30, 118, 704, 44, 136, 710, 28, 152, 718, 26, 172, 724, 30, 196, 734, 34, 216, 740, 24, 236, 746, 26,
    260, 754, 20, 285, 760, 18, 310, 764, 16, 335, 770, 14, 360, 776, 12]);
  // the near hill, its crest lined with tall firs
  out += f([-5, 742, 45, 770, 120, 802, 200, 842, 280, 882, 340, 908, 430, 940, 430, 1010, -5, 1010], '#fcb84e');
  out += f([-5, 760, 60, 792, 160, 840, 100, 836, -5, 800], '#fdc75c', { opacity: 0.8 });
  out += pinesAt([-6, 792, 130, 18, 806, 142, 38, 796, 64, 57, 814, 106, 89, 814, 44, 122, 842, 84, 163, 864, 76, 195, 874, 36, 228, 886, 70, 265, 897, 42, 293, 910, 26, 312, 916, 18,
    4, 830, 90, 74, 808, 70, 104, 826, 56, 142, 852, 50, 180, 868, 44, 210, 880, 40, 246, 892, 34, 30, 850, 60]);
  return out;
}

/** The plain below the town: cloud shadows, the river's S-curve and the trees along it. */
function plain(): string {
  const land = '#fdb651', sh = '#775d62', water = '#869bc2', glintTone = '#fae1bd';
  let out = rect(-5, 817, 2010, 320, { fill: land });
  out += f([690, 817, 2000, 817, 2000, 836, 1500, 832, 1100, 838, 690, 834], '#fdc463');
  // cloud shadows
  out += f([745, 842, 800, 832, 900, 828, 1000, 830, 1100, 834, 1180, 842, 1236, 852, 1214, 864, 1150, 866, 1104, 880, 1040, 884, 984, 894, 900, 880, 862, 868, 800, 872, 742, 858], sh);
  out += f([520, 820, 600, 814, 660, 820, 640, 830, 560, 832], sh, { opacity: 0.8 });
  out += f([1283, 1012, 1400, 1006, 1560, 1014, 1664, 1030, 1600, 1044, 1440, 1046, 1330, 1036], sh);
  // a low swell in front of the river
  out += path(dSmooth([700, 990, 900, 996, 1100, 1016, 1300, 1050, 1500, 1086, 1700, 1112, 2000, 1124]) + 'L2000 1140L700 1140Z', { fill: '#fbb048' });
  // the river: narrow where it comes down from the bridge, wide where it swings back to the left
  const river = [1098, 827, 1171, 832, 1250, 842, 1330, 856, 1426, 874, 1480, 904, 1484, 936, 1426, 956, 1308, 968, 1210, 974, 1050, 980, 951, 974, 890, 965,
    905, 958, 1010, 944, 1100, 938, 1210, 936, 1330, 924, 1368, 908, 1330, 886, 1270, 868, 1210, 854, 1140, 838, 1098, 830];
  out += path(dSmooth([905, 956, 1010, 942, 1100, 936, 1210, 934, 1330, 922, 1368, 906]), { fill: 'none', stroke: '#e9965e', 'stroke-width': 5, 'stroke-linecap': 'round' });
  out += path(dSmooth(river, true), { fill: water });
  let gl = '';
  const glint = (x: number, y: number, w: number) => { gl += `M${x} ${y}Q${x + w * 0.5} ${y - w * 0.1 - 1.5} ${x + w} ${y}Q${x + w * 0.5} ${y + w * 0.1 + 1.5} ${x} ${y}Z`; };
  const spots = [1230, 846, 20, 1290, 858, 30, 1340, 868, 36, 1372, 880, 44, 1384, 892, 40, 1400, 904, 34, 1376, 914, 50, 1392, 926, 36, 1340, 932, 56, 1366, 942, 60,
    1280, 940, 40, 1296, 954, 70, 1236, 950, 36, 1190, 946, 30, 1200, 962, 60, 1130, 958, 34, 1076, 952, 26, 1090, 968, 44, 1010, 962, 24, 950, 964, 20, 1410, 948, 24];
  for (let i = 0; i < spots.length; i += 3) glint(spots[i]!, spots[i + 1]!, spots[i + 2]!);
  out += path(gl, { fill: glintTone });
  // trees: beyond the river, along its near bank, and down the swell toward the corner
  out += trees([1180, 828, 7, 1200, 829, 9, 1222, 830, 7, 1290, 836, 9, 1312, 838, 12, 1336, 842, 10, 1360, 846, 13, 1384, 850, 11, 1406, 856, 14, 1424, 860, 12]);
  out += trees([706, 912, 22, 738, 918, 17, 776, 924, 12, 812, 930, 10, 852, 936, 13, 880, 940, 9, 940, 938, 9, 973, 934, 12, 1042, 926, 13, 1066, 924, 10, 1090, 926, 8,
    1156, 926, 14, 1184, 926, 17, 1214, 924, 13, 1246, 922, 15, 1277, 918, 12, 1308, 910, 17, 1336, 902, 15]);
  out += trees([913, 976, 10, 936, 980, 13, 1004, 992, 18, 1034, 994, 14, 1066, 990, 20, 1098, 990, 14, 1171, 986, 13, 1196, 986, 16, 1222, 984, 11, 1293, 978, 13, 1318, 976, 15, 1369, 970, 14, 1400, 968, 11]);
  out += trees([1100, 1016, 14, 1128, 1022, 18, 1160, 1026, 12, 1200, 1030, 15, 1226, 1036, 20, 1262, 1040, 14, 1296, 1046, 17, 1340, 1054, 13, 1384, 1062, 19, 1420, 1068, 15,
    1470, 1078, 17, 1510, 1086, 22, 1560, 1092, 16, 1600, 1098, 20, 1660, 1108, 26, 1710, 1112, 20, 1760, 1116, 18, 1826, 1118, 40, 1890, 1122, 30, 1940, 1122, 44, 1992, 1124, 34]);
  return out;
}

/** The boulders, the sandstone ledge with the rider on it, and the tall grass in front. */
function foreground(): string {
  const lit = '#fdaa69', top = '#fdbb80', face = '#744c49', dark = '#5e413f', deep = '#433132', boulderTone = '#71504c';
  const ink = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' } as const;
  const line = (d: string, w = 2.4) => path(d, { fill: 'none', stroke: INK, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  let out = '';
  // two boulders at the left edge
  out += f([-10, 900, -10, 806, 22, 798, 58, 806, 84, 830, 98, 880, 90, 900], boulderTone, ink) + f([-10, 806, 22, 798, 58, 806, 80, 828, 40, 834, -10, 830], '#fdad70')
    + line('M-10 832L40 834L58 880M40 834L80 828M10 812L34 822', 2.2);
  out += f([58, 950, 70, 898, 104, 874, 160, 868, 192, 884, 206, 916, 210, 950], boulderTone, ink) + f([70, 898, 104, 874, 160, 868, 190, 884, 156, 896, 128, 912, 96, 900], '#fbaf70')
    + line('M128 912L156 896L190 884M156 896L170 936M128 912L120 944', 2.2);
  // the field of tall grass below them
  out += f([-10, 880, 60, 896, 150, 930, 240, 962, 320, 1000, 218, 1008, 150, 1026, 90, 1056, 40, 1090, -10, 1124], '#fdb84e');
  out += sward([-20, 925, 250, 965, 190, 1010, -20, 1030], 34, 46, 80, ['#57524a', '#6a5d40', '#57524a', '#4c4636'], 41, 0.55);
  out += sward([-20, 935, 270, 975, 200, 1030, -20, 1050], 40, 50, 84, ['#fdb84e', '#f9b53c', '#57524a', '#fdb84e', '#f4a93e'], 52, 0.55);
  // the ledge: a broad sunlit slab
  out += f([-10, 1124, 40, 1090, 94, 1052, 156, 1022, 218, 1005, 312, 997, 406, 973, 447, 965, 500, 960, 600, 945, 650, 938, 700, 945, 740, 958, 830, 965, 852, 1000, 880, 1030, 895, 1066,
    868, 1090, 800, 1100, 760, 1140, -10, 1140], lit, ink);
  out += f([156, 1024, 218, 1007, 312, 999, 406, 975, 380, 992, 300, 1012, 220, 1022], top) + f([600, 948, 650, 941, 700, 948, 736, 960, 690, 958, 650, 952], top);
  // the right-hand block: lit top, maroon face
  out += f([700, 986, 770, 990, 840, 974, 860, 1000, 885, 1040, 895, 1066, 850, 1078, 790, 1052, 730, 1012], face);
  out += f([740, 958, 830, 965, 840, 974, 770, 990, 706, 980], top) + f([850, 1078, 895, 1066, 868, 1090, 800, 1100, 810, 1084], deep);
  // the shadow of horse and rider thrown across the slab
  out += f([486, 1052, 540, 1007, 596, 972, 659, 951, 715, 961, 666, 975, 750, 982, 694, 1000, 631, 996, 575, 1021, 533, 1047], dark);
  out += f([300, 1044, 360, 1036, 374, 1052, 332, 1064, 296, 1058], dark) + f([226, 1060, 262, 1054, 270, 1066, 236, 1072], face);
  // the broken front of the slab
  out += f([396, 1140, 408, 1088, 470, 1078, 560, 1084, 640, 1072, 700, 1052, 760, 1070, 800, 1100, 770, 1140], face);
  out += f([440, 1140, 452, 1100, 500, 1088, 540, 1090, 560, 1140], deep) + f([560, 1084, 640, 1072, 684, 1090, 600, 1100], top) + f([600, 1100, 684, 1090, 660, 1140, 590, 1140], '#bd7e4a');
  out += f([700, 1052, 760, 1070, 800, 1100, 770, 1140, 720, 1140, 730, 1096], dark);
  // the front rock
  out += f([756, 1140, 775, 1096, 830, 1068, 900, 1062, 960, 1076, 1000, 1100, 1012, 1140], lit, ink);
  out += f([756, 1140, 775, 1096, 830, 1068, 842, 1100, 822, 1140], face) + f([830, 1068, 900, 1062, 960, 1076, 996, 1098, 930, 1090, 842, 1100], top);
  out += line('M218 1005L250 1020L312 997M406 973L430 990M94 1052L140 1056M520 1052L480 1072M700 945L706 980L730 1012M840 974L770 990L706 980M842 1100L930 1090L996 1098M408 1088L470 1078L560 1084L640 1072L700 1052M560 1084L600 1100L684 1090');
  out += riderBack(499, 1040, 0.867, undefined, { dust: false, shadow: false });
  // tall grass in front of the ledge and the dark tufts beside the front rock
  out += sward([-20, 1080, 150, 1110, 330, 1140, -20, 1140], 14, 60, 90, ['#57524a', '#4c4636', '#3a332b', '#6a5d40'], 43, 0.5);
  out += sward([-20, 1090, 180, 1116, 520, 1140, -20, 1140], 30, 50, 80, ['#fdb84e', '#f9b53c', '#f4a93e', '#fdb84e', '#57524a'], 44, 0.5);
  out += sward([960, 1090, 1130, 1100, 1170, 1140, 1010, 1140], 14, 60, 100, ['#3a332b', '#4c4636', '#3a332b', '#57524a'], 45, -0.3);
  out += sward([1100, 1112, 1300, 1116, 1320, 1140, 1100, 1140], 8, 40, 60, ['#4c4636', '#57524a', '#fdb84e', '#f4a93e'], 47, 0.4);
  return out;
}

/** The great heaped cloud: cream lobes over a flat mauve underside. */
function bigCloud(): string {
  const cream = '#fddfb7', shade = '#826b80';
  let out = f([580, 479, 681, 453, 812, 431, 841, 424, 1014, 402, 1116, 409, 1130, 388, 1232, 395, 1304, 366, 1362, 359, 1420, 388, 1424, 431, 1304, 435, 1159, 446, 1014, 453, 1000, 467,
    870, 470, 855, 482, 725, 479, 638, 485], shade);
  out += f([681, 470, 725, 431, 870, 373, 1014, 337, 1101, 293, 1203, 293, 1232, 351, 1348, 351, 1362, 369, 1304, 369, 1232, 395, 1130, 388, 1116, 406, 1014, 404, 870, 427, 783, 453], cream);
  out += ellipse(640, 474, 74, 8, { fill: cream });
  const lobes = [732, 436, 32, 783, 412, 38, 833, 395, 35, 884, 378, 32, 942, 359, 43, 1000, 344, 41, 1058, 322, 43, 1109, 301, 43, 1159, 291, 38, 1196, 308, 35, 1101, 359, 51, 1014, 380, 36,
    1261, 344, 32, 1304, 340, 29, 1340, 362, 20];
  for (let i = 0; i < lobes.length; i += 3) out += circle(lobes[i]!, lobes[i + 1]!, lobes[i + 2]!, { fill: cream });
  out += f([1196, 282, 1214, 296, 1232, 322, 1246, 352, 1200, 350, 1210, 322], shade);
  return out;
}

export function render(): string {
  const sky = skyBands(P, [120, 225, 340, 440, 520, 585])
    + cloud(110, 352, 540, 90, CLOUDS, 3) + bigCloud() + cloud(1540, 292, 450, 80, CLOUDS, 8)
    + cloud(840, 520, 230, 16, CLOUDS, 9) + cloud(1210, 552, 190, 22, CLOUDS, 12);
  return svgDoc([
    sky,
    rect(0, 582, 2000, 260, { fill: '#fcda93' }),
    farRange(),
    farLand(),
    // the town, the viaduct and the train come from the shared vista, drawn a little narrower; the land in front of them is this screen's own
    g({ transform: 'translate(-188 227) scale(0.9 1)' }, vistaLand(P, { xMax: 2450, yMax: 1000, waypoint: false, far: false, plainTop: 584 })),
    plain(),
    mesa(),
    hills(),
    foreground(),
    titleBoard(),
    menu(),
  ]);
}
