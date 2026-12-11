// The open-country view shared by the riding screen, the main menu, the postcard and the pause screen:
// banded evening sky, far ranges, the big mesa on the left, the plain, the river and the town.
// Every shape here is drawn by hand after the riding design, in riding-screen pixels.
import {
  EVENING, INK, attention, circle, cloud, dPoly, ellipse, dSmooth, g, n, path, poly, rect, rng,
} from '@dustline/render';
import type { SkyPalette } from '@dustline/render';

// The tones of the design, beyond what the sky palette carries.
const T = {
  far: '#9ca1c5', farPale: '#b4bbd8', snow: '#f6ecd8', range: '#8a81a4', rangeDark: '#756b93', haze: '#c39a9c',
  lit: '#f4873f', litRed: '#e8703c', face: '#c9603a', shade: '#8a4a42', deep: '#6a5058', stripe: '#f6d9a8', stripeShade: '#8c7672',
  pink: '#ee9480', pinkShade: '#b07a8c', butte: '#f5906b', butteShade: '#b9707a',
  plain: '#fcb645', plainLit: '#fdc75c', plainDark: '#e3a038', cloudShadow: '#775f5d',
  water: '#8a9fbe', waterDark: '#74869c', waterLit: '#ebe4d0', sand: '#f3c98a',
  trail: '#ed985e', trailLit: '#f5b27a', trailDark: '#d67f4c',
  stone: '#e3a878', stoneLit: '#f3c594', stoneShade: '#7a5650', stoneMid: '#b98064',
  sage: '#8d7f5a', sageLit: '#af9e70', sageDark: '#64543e',
  pine: '#40372a', pineLit: '#665b34', leaf: '#4f5038', leafLit: '#76703f',
  blade: '#fcb645', bladeLit: '#fec75c', bladeMid: '#d3943a', bladeDark: '#94672e', bladeDeep: '#6e4d2b',
  tree: '#756c4c', treeLit: '#948659', treeDark: '#544d3e',
  timber: '#54404a',
};

/** Sky and clouds, in canvas pixels. */
export function vistaSky(p: SkyPalette = EVENING, edges?: number[], clouds = true): string {
  let out = '';
  const e = edges ?? [86, 206, 312, 382, 470, 700];
  let top = 0;
  // the evening bands as the riding design paints them: brick, red-orange, orange, gold, pale straw at the horizon
  const bands = p === EVENING ? ['#d5633d', '#f0753b', '#fd9c44', '#fdc868', '#fdda96', '#fdda96'] : p.sky;
  bands.forEach((fill, i) => {
    const bottom = e[i] ?? 1131;
    out += rect(0, top, 2000, bottom - top + 1, { fill });
    top = bottom;
  });
  if (clouds) {
    if (p === EVENING) out += eveningClouds();
    else out += cloud(380, 205, 504, 84, p, 3) + cloud(927, 304, 927, 209, p, 5);
    out += cloud(1215, 357, 240, 12, p, 8) + cloud(1555, 368, 150, 20, p, 9) + cloud(1845, 364, 130, 20, p, 12);
  }
  return out;
}

/** The two big evening clouds: cream heaped tops over a dusty mauve underside with stepped, scalloped lobes. */
function eveningClouds(): string {
  const cream = '#fae0b8', shade = '#8a717c';
  let out = '';
  // small cloud, upper left
  out += poly([493, 195, 533, 192, 580, 182, 650, 178, 667, 184, 887, 193, 787, 200, 694, 204, 650, 208, 650, 212, 580, 213, 560, 208, 520, 210, 427, 211, 420, 208, 520, 203], { fill: shade });
  out += poly([377, 208, 393, 202, 420, 198, 433, 200, 460, 188, 487, 182, 500, 176, 527, 173, 540, 168, 547, 148, 573, 136, 600, 128, 617, 118, 637, 116, 650, 126, 653, 136, 660, 148, 673, 151, 687, 144, 704, 144, 720, 153, 727, 166, 734, 172, 760, 171, 774, 178, 794, 180, 827, 176, 847, 184, 874, 188, 887, 193, 827, 188, 760, 188, 707, 188, 653, 186, 647, 180, 580, 183, 560, 188, 533, 193, 493, 195, 490, 198, 520, 203, 480, 206, 427, 206, 393, 210], { fill: cream, stroke: cream, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  out += poly([650, 136, 660, 140, 663, 150, 653, 148], { fill: shade }) + poly([722, 163, 729, 166, 728, 172, 722, 170], { fill: shade });
  // the great cloud
  out += poly([1196, 264, 1317, 236, 1486, 212, 1688, 187, 1849, 206, 1862, 230, 1949, 249, 1753, 263, 1557, 280, 1535, 287, 1568, 296, 1447, 304, 1360, 304, 1349, 315, 1240, 315, 1229, 310, 967, 310, 1087, 286], { fill: shade });
  out += poly([924, 307, 945, 299, 984, 296, 995, 288, 1033, 291, 1038, 274, 1055, 258, 1071, 249, 1104, 247, 1109, 227, 1136, 217, 1166, 203, 1191, 197, 1213, 205, 1218, 223, 1235, 219, 1240, 201, 1264, 194, 1271, 175, 1295, 168, 1349, 170, 1371, 164, 1377, 142, 1404, 131, 1409, 115, 1447, 104, 1458, 91, 1524, 80, 1551, 76, 1578, 102, 1589, 109, 1600, 137, 1595, 170, 1633, 159, 1644, 142, 1688, 142, 1709, 164, 1742, 175, 1753, 194, 1775, 183, 1808, 179, 1840, 186, 1849, 208, 1829, 214, 1742, 212, 1688, 190, 1682, 197, 1644, 223, 1600, 230, 1535, 223, 1486, 214, 1469, 241, 1447, 249, 1426, 247, 1360, 236, 1322, 241, 1317, 255, 1327, 261, 1360, 264, 1317, 266, 1262, 258, 1196, 266, 1218, 271, 1262, 274, 1153, 283, 1087, 288, 1142, 296, 1033, 304, 967, 310], { fill: cream, stroke: cream, 'stroke-width': 5, 'stroke-linejoin': 'round' });
  out += poly([1574, 97, 1600, 115, 1617, 142, 1622, 164, 1595, 172, 1562, 179, 1535, 170, 1568, 161, 1578, 142, 1565, 128, 1578, 111], { fill: shade });
  return out;
}

/** A fir with drooping tiers, lit on the right. `x,y` is the foot. */
function fir(x: number, y: number, h: number, p: SkyPalette, seed = 1): string {
  const r = rng(seed * 61 + 5);
  void p;
  const tiers = h > 60 ? 7 : h > 30 ? 5 : 4;
  const hw = h * (h > 60 ? 0.3 : 0.25);
  const L: number[] = [], R: number[] = [];
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers;
    const yy = y - h * 0.05 - h * 0.95 * (1 - t), w = hw * (0.22 + 0.78 * t) * (0.6 + r() * 0.7);
    L.push(x - w, yy + h * 0.02, x - w * 0.45, yy - h * 0.045);
    R.push(x + w * (0.9 + r() * 0.2), yy + h * 0.02, x + w * 0.45, yy - h * 0.045);
  }
  const pts: number[] = [x, y - h];
  for (let i = 0; i < R.length; i += 4) pts.push(R[i + 2]!, R[i + 3]! - h * 0.02, R[i]!, R[i + 1]!);
  pts.push(x + hw * 0.3, y - h * 0.05);
  pts.push(x - hw * 0.3, y - h * 0.05);
  for (let i = L.length - 4; i >= 0; i -= 4) pts.push(L[i]!, L[i + 1]!, L[i + 2]!, L[i + 3]! - h * 0.02);
  const litPts: number[] = [x + hw * 0.08, y - h * 0.96];
  for (let i = 0; i < R.length; i += 4) litPts.push(R[i + 2]!, R[i + 3]! - h * 0.02, R[i]! - hw * 0.12, R[i + 1]! - h * 0.01);
  for (let i = R.length - 4; i >= 0; i -= 4) litPts.push(R[i]! - hw * 0.5, R[i + 1]! - h * 0.035, R[i + 2]! - hw * 0.2, R[i + 3]! - h * 0.03);
  return rect(x - h * 0.025, y - h * 0.06, h * 0.05, h * 0.06, { fill: INK })
    + path(dPoly(pts), { fill: T.pine }) + path(dPoly(litPts), { fill: T.pineLit, opacity: 0.8 });
}

/** Firs at hand-picked spots: x, foot y, height triples. */
export function firs(spots: number[], p: SkyPalette, seed = 1): string {
  const items: [number, number, number, number][] = [];
  for (let i = 0; i < spots.length; i += 3) items.push([spots[i]!, spots[i + 1]!, spots[i + 2]!, i]);
  items.sort((a, b) => a[1] - b[1]);
  return items.map(([x, y, h, i]) => fir(x, y, h, p, seed * 7 + i)).join('');
}

/** A round-headed cottonwood: a crown of lobes, lit on the upper right, dark underneath. `x,y` is the foot. */
function bush(x: number, y: number, r: number, p: SkyPalette, seed = 1): string {
  const q = rng(seed * 43 + 3);
  void p;
  // a ragged clump: a low dome whose top breaks into leafy points, the right side catching the sun
  const k = r > 12 ? 8 : 6, w = r * 1.25, h = r * (1.5 + q() * 0.5);
  const top: number[] = [], lit: number[] = [];
  for (let i = 0; i <= k; i++) {
    const t = i / k, a = Math.PI * (1 - t);
    const px = x + Math.cos(a) * w, py = y - Math.sin(a) * h * (0.75 + q() * 0.25);
    const tipX = px + (q() - 0.5) * r * 0.2, tipY = py - r * (0.08 + q() * 0.16) * Math.sin(a);
    top.push(px - w * 0.5 / k, py + r * 0.14, tipX, tipY, px + w * 0.5 / k, py + r * 0.14);
    if (t > 0.45 && t < 0.95) lit.push(px - w * 0.5 / k, py + r * 0.2, tipX, tipY + r * 0.06, px + w * 0.5 / k, py + r * 0.2, px + w * 0.1 / k, py + r * 0.62, px - w * 0.9 / k, py + r * 0.5);
  }
  let out = ellipse(x, y, r * 1.25, r * 0.2, { fill: '#3c3a2a', opacity: 0.75 }) + poly([x - w, y, ...top, x + w, y], { fill: T.leaf });
  for (let i = 0; i < lit.length; i += 10) out += poly(lit.slice(i, i + 10), { fill: T.leafLit });
  return out;
}

/** Bushes at hand-picked spots: x, y, radius triples. */
export function bushes(spots: number[], p: SkyPalette, seed = 1): string {
  let out = '';
  for (let i = 0; i < spots.length; i += 3) out += bush(spots[i]!, spots[i + 1]!, spots[i + 2]!, p, seed + i);
  return out;
}

/** A round-crowned cottonwood by the water: lumpy dusty-olive crown, lit on the upper right, on a short trunk. `x,y` is the foot. */
function tree(x: number, y: number, r: number, seed = 1): string {
  const q = rng(seed * 37 + 11);
  // lumps heaped three, two, one; each lump dark, with a paler cap toward the sun
  let dark = '', mid = '', lit = '';
  const blob = (cx: number, cy: number, rr: number) => `M${n(cx - rr)} ${n(cy)}a${n(rr)} ${n(rr * 0.92)} 0 1 0 ${n(rr * 2)} 0a${n(rr)} ${n(rr * 0.92)} 0 1 0 ${n(-rr * 2)} 0Z`;
  const rows = r > 9 ? [3, 2, 1] : [2, 1];
  rows.forEach((count, j) => {
    for (let i = 0; i < count; i++) {
      const cx = x + (i - (count - 1) / 2) * r * 0.78 + (q() - 0.5) * r * 0.3, cy = y - r * (0.5 + j * 0.56) - q() * r * 0.14, rr = r * (0.5 + q() * 0.14);
      dark += blob(cx, cy, rr);
      mid += blob(cx + rr * 0.16, cy - rr * 0.2, rr * 0.74);
      if (q() < 0.6) lit += blob(cx + rr * 0.34, cy - rr * 0.42, rr * 0.36);
    }
  });
  return ellipse(x + r * 0.3, y, r * 1.3, r * 0.2, { fill: '#6a5038', opacity: 0.5 }) + rect(x - r * 0.08, y - r * 0.3, r * 0.16, r * 0.3, { fill: '#4a4034' })
    + path(dark, { fill: T.treeDark }) + path(mid, { fill: T.tree }) + path(lit, { fill: T.treeLit });
}

/** Cottonwoods at hand-picked spots: x, foot y, radius triples, the far ones first. */
function trees(spots: number[], seed = 1): string {
  const items: [number, number, number, number][] = [];
  for (let i = 0; i < spots.length; i += 3) items.push([spots[i]!, spots[i + 1]!, spots[i + 2]!, i]);
  items.sort((a, b) => a[1] - b[1]);
  return items.map(([x, y, r, i]) => tree(x, y, r, seed * 5 + i)).join('');
}

const f = (pts: number[], fill: string, a: Record<string, string | number> = {}) => poly(pts, { fill, ...a });
const edge = { stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' } as const;

/** The big stepped mesa on the left with its pines. Riding-screen coordinates. */
export function bigMesa(p: SkyPalette = EVENING): string {
  const LIT = '#fc9142', RED = '#ec774c', SH = '#934d42', DP = '#6e4b54', SL = '#725c66', CR = '#fccd8f', CRS = '#8b7471', GR = '#fdb049';
  const crack = (d: string, w = 1.3, c = '#7a3c30') => path(d, { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  let out = '';
  // the far left shoulder: grassy top, lit cliff below
  out += f([-20, 146, 30, 150, 70, 164, 97, 178, 100, 270, -20, 270], LIT, edge);
  out += f([-20, 146, 30, 150, 70, 164, 97, 178, 60, 190, 20, 184, -20, 186], GR);
  out += f([20, 192, 32, 194, 26, 250, 16, 258], SH) + f([-20, 214, 4, 218, 0, 266, -20, 266], RED) + f([50, 200, 58, 200, 54, 262, 46, 262], RED);
  out += crack('M40 196L36 240M66 198L62 250M10 190L8 230');
  out += firs([8, 152, 34, 24, 156, 28, 44, 158, 36, 62, 164, 26, 78, 172, 30, 90, 180, 22], p, 2);
  // the top block: sunlit face on the left, the side face in shadow
  out += f([96, 170, 140, 164, 153, 151, 191, 148, 207, 154, 250, 162, 288, 170, 311, 177, 316, 198, 326, 255, 330, 272, 78, 272], LIT, edge);
  out += f([96, 170, 100, 176, 92, 272, 78, 272], SH);
  out += f([229, 160, 250, 162, 288, 170, 311, 177, 316, 198, 326, 255, 330, 272, 264, 272, 250, 230, 238, 200], SH);
  out += f([266, 167, 277, 169, 286, 272, 272, 272], DP, { opacity: 0.5 }) + f([297, 174, 308, 178, 320, 272, 306, 272], DP, { opacity: 0.5 });
  out += f([100, 172, 140, 166, 153, 153, 191, 150, 207, 156, 228, 160, 226, 165, 206, 161, 190, 155, 155, 157, 142, 170, 101, 177], '#fdb062');
  // the pale band under it
  out += f([-20, 266, 80, 262, 180, 258, 262, 258, 264, 279, 180, 279, 80, 283, -20, 287], CR);
  out += f([262, 258, 300, 264, 331, 272, 334, 292, 300, 286, 264, 279], CRS) + f([80, 262, 94, 261, 92, 283, 78, 283], CRS);
  // cracks and shadow wedges in the sunlit face
  out += f([136, 196, 147, 190, 144, 256, 138, 258], SH) + f([173, 212, 187, 205, 186, 276, 180, 286, 177, 260], SH) + f([210, 160, 218, 161, 210, 232, 204, 236], '#e0733a');
  out += crack('M124 176L119 250M166 186L161 256M196 152L199 204M108 184L112 216M150 218L170 224M226 196L224 256M112 240L134 246M196 232L206 236M60 268L58 282M150 262L152 278');
  out += crack('M276 170L282 214L279 270M300 176L310 240', 1.6, '#5a3038');
  // the face under the band, with the grassy slope coming in from the left
  out += f([-20, 287, 80, 283, 180, 279, 264, 279, 334, 292, 347, 352, -20, 352], '#f0824a');
  out += f([222, 279, 236, 279, 250, 340, 242, 352, 232, 320], SH) + f([268, 280, 334, 292, 347, 352, 290, 352, 276, 320], SH);
  out += f([180, 286, 186, 280, 196, 330, 190, 344], '#d86a40') + crack('M296 290L304 350M320 292L330 350', 1.6, '#5a3038');
  out += f([-20, 296, 40, 304, 100, 322, 150, 340, 184, 354, -20, 354], GR);
  out += f([-20, 318, 60, 330, 120, 346, 60, 340, -20, 332], '#e99c3c', { opacity: 0.7 });
  // the second block, lower and to the right, mostly in shadow
  out += f([328, 262, 390, 276, 452, 288, 468, 292, 476, 340, 484, 376, 500, 410, 516, 442, 360, 442, 345, 350], DP, edge);
  out += f([328, 262, 390, 276, 396, 300, 384, 362, 352, 384, 345, 350], SH);
  out += f([396, 274, 428, 281, 426, 330, 412, 354, 400, 322], '#f08845') + f([438, 284, 464, 291, 471, 340, 476, 388, 460, 394, 446, 332], '#e97c48');
  out += f([452, 288, 468, 292, 476, 340, 470, 340, 464, 296], '#fda25a');
  out += crack('M352 270L362 330M376 276L372 350M432 284L440 360L436 430M408 356L404 430M462 396L474 440', 1.6, '#4c3440');
  // the slope under it, in shade, down to the plain
  out += f([252, 398, 300, 392, 404, 392, 516, 442, 560, 452, 650, 490, 672, 530, 704, 548, 706, 568, 560, 558, 400, 542, 300, 517, 258, 442], SL);
  // the small sunlit dome and the cream ledges stepping down
  out += path(dSmooth([290, 394, 300, 366, 322, 350, 346, 348, 372, 358, 396, 378, 406, 394]) + 'Z', { fill: '#f79548' });
  out += f([306, 364, 322, 352, 346, 350, 368, 358, 384, 370, 344, 362], '#fdb650');
  out += f([296, 386, 440, 388, 444, 402, 300, 400], CR) + f([440, 388, 490, 396, 502, 412, 444, 402], CRS);
  out += f([300, 400, 444, 402, 502, 412, 506, 422, 440, 414, 300, 411], '#ef7d4f');
  out += f([262, 404, 298, 408, 300, 428, 266, 424], CR) + f([252, 399, 264, 404, 268, 424, 256, 420], CRS) + f([298, 408, 322, 410, 326, 430, 300, 428], CRS)
    + f([322, 410, 352, 412, 356, 432, 326, 430], CR) + f([352, 412, 400, 418, 470, 438, 478, 450, 400, 432, 356, 432], '#fbb85a');
  out += crack('M276 406L278 424M336 412L338 430M312 388L314 400M380 389L381 401M420 389L422 402', 1.4, '#7a5a50');
  // sunlit faces and streaks on the shaded slope
  out += f([338, 430, 408, 432, 432, 462, 440, 486, 418, 496, 392, 474, 370, 452], RED) + f([372, 436, 384, 436, 410, 480, 400, 482], SL, { opacity: 0.6 });
  out += f([440, 492, 462, 498, 480, 516, 470, 526, 450, 514], '#f68d58') + f([478, 452, 510, 470, 516, 481, 540, 500, 560, 530, 520, 528, 500, 500, 484, 474], RED)
    + f([400, 500, 440, 506, 470, 530, 500, 545, 440, 540, 410, 524], '#e2734e') + f([620, 523, 660, 530, 690, 550, 640, 552], '#e2734e');
  out += f([300, 430, 336, 432, 350, 470, 366, 506, 330, 512, 312, 470], '#63505a') + f([500, 476, 520, 484, 548, 528, 534, 528], '#63505a');
  // the grassy bench with its pines, and the low cliff under it
  out += f([470, 436, 516, 442, 560, 452, 600, 466, 650, 490, 640, 497, 596, 478, 550, 466, 510, 470, 480, 452], '#f9a04c');
  out += f([510, 470, 550, 466, 558, 480, 532, 487, 516, 481], '#f88d56') + f([570, 488, 596, 484, 606, 520, 582, 525], RED) + f([612, 496, 634, 500, 642, 525, 620, 523], RED)
    + f([548, 530, 590, 530, 600, 557, 556, 553], '#f58e60') + f([688, 538, 706, 546, 706, 566, 694, 562], '#f3945a');
  out += f([558, 474, 600, 480, 650, 492, 655, 499, 600, 488, 558, 481], CR);
  out += crack('M560 482L566 520M610 490L606 528M650 496L668 534', 1.6, '#4c3440');
  // the talus dome at the foot of the cliff
  out += path(dSmooth([192, 478, 200, 450, 216, 432, 246, 424, 286, 430, 306, 446, 314, 472, 324, 514]) + 'L300 517L196 480Z', { fill: '#f2823f' });
  out += f([296, 438, 306, 446, 314, 472, 324, 514, 306, 508, 302, 470], '#a8574a') + f([214, 437, 246, 426, 284, 431, 264, 435, 232, 441], '#fb9a4c');
  // the cream-topped cliff on the left
  out += f([-20, 350, 90, 350, 200, 358, 240, 380, 256, 400, 258, 442, 200, 482, 100, 457, -20, 416], RED, edge);
  out += f([134, 374, 222, 386, 256, 404, 258, 442, 200, 482, 150, 468, 140, 420], SH) + f([88, 371, 106, 372, 108, 456, 92, 450], SH);
  out += f([110, 374, 130, 374, 128, 440, 116, 452], '#e27042');
  out += f([-20, 350, 90, 350, 200, 358, 240, 380, 256, 400, 250, 405, 222, 389, 196, 379, 90, 372, -20, 372], CR);
  out += f([90, 350, 106, 351, 106, 373, 90, 372], CRS) + f([132, 352, 150, 354, 160, 377, 136, 375], CRS) + f([200, 358, 240, 380, 256, 400, 250, 405, 222, 389, 206, 381], CRS)
    + f([160, 377, 166, 386, 174, 378, 182, 388, 190, 379, 196, 379], CRS);
  out += crack('M14 352L10 372M50 351L52 370M70 352L64 372M20 376L16 410M60 376L64 428M176 390L170 470M212 392L226 462M238 400L244 448', 1.6, '#5a3038');
  // pines: thick along every bench
  out += firs([6, 318, 70, 30, 312, 62, 55, 318, 64, 76, 322, 70, 100, 332, 74, 122, 346, 42, 145, 342, 52, 162, 348, 38, 180, 352, 36, 198, 356, 46, 215, 362, 32, 230, 366, 32,
    243, 376, 54, 262, 388, 44, 276, 398, 58, 292, 402, 52, 306, 406, 34, 322, 410, 30, 340, 412, 28, 18, 346, 30, 55, 348, 28, 86, 350, 26,
    304, 400, 30, 318, 402, 26, 334, 400, 24, 346, 402, 28, 372, 400, 26, 388, 402, 20], p, 3);
  out += firs([105, 456, 46, 126, 463, 33, 150, 470, 52, 166, 476, 28, 186, 482, 42, 210, 496, 30, 226, 499, 29, 256, 504, 39, 276, 510, 30, 300, 516, 26, 316, 520, 20, 340, 526, 21,
    520, 452, 27, 535, 455, 24, 548, 462, 46, 562, 466, 26, 576, 471, 26, 590, 479, 19, 606, 484, 18, 620, 491, 21,
    404, 520, 24, 420, 524, 28, 436, 528, 22, 524, 548, 20, 540, 550, 18, 668, 524, 16, 684, 530, 18, 700, 536, 14], p, 5);
  return out;
}

export interface VistaOptions {
  /** How far right the land is drawn, for views that shrink it. */
  xMax?: number;
  yMax?: number;
  /** Moves the red butte sideways, for views that frame it differently. */
  butteDx?: number;
  /** false leaves out the far ranges, mesas and butte, for a screen that draws its own. */
  far?: boolean;
  /** Where the plain's flat colour starts (default 548); lower lets a screen's own haze show behind the town. */
  plainTop?: number;
  /** The turquoise marker over the town. */
  waypoint?: boolean;
}

/** The town on the plain: small, muted, in the haze; false fronts, the white steeple and the water tower. Fixed riding-screen position. */
function town(): string {
  const dark = '#4d3d44', roof = '#77686c', cream = '#ecdcbc', B = 582;
  const st = { stroke: dark, 'stroke-width': 0.8, 'stroke-linejoin': 'round' } as const;
  const wins = (x: number, w: number, y: number, h: number) => {
    let o = '';
    const k = Math.max(2, Math.round(w / 9));
    for (let i = 0; i < k; i++) o += rect(x + (w * (i + 0.5)) / k - 1.1, y, 2.2, h, { fill: dark });
    return o;
  };
  const gable = (x: number, w: number, wallTop: number, ridge: number, wall: string) => rect(x, wallTop, w, B - wallTop, { fill: wall, ...st })
    + poly([x - 3, wallTop, x + w * 0.22, ridge, x + w * 0.78, ridge, x + w + 3, wallTop], { fill: roof, ...st }) + wins(x, w, wallTop + (B - wallTop) * 0.3, (B - wallTop) * 0.36);
  const front = (x: number, w: number, top: number, wall: string) => rect(x, top, w, B - top, { fill: wall, ...st }) + rect(x - 1.5, top - 2.5, w + 3, 3.5, { fill: dark })
    + wins(x, w, top + 5, 5) + rect(x - 2, top + (B - top) * 0.54, w + 4, 2.6, { fill: '#6a5058' }) + rect(x + 2, top + (B - top) * 0.54 + 2.6, w - 4, (B - top) * 0.46 - 2.6, { fill: '#8a6a5c', opacity: 0.7 });
  let out = '';
  // dusty trees behind and between the houses
  out += path('M876 582C878 570 890 566 898 572C902 562 914 564 918 572L918 582ZM938 580C942 566 956 562 966 568C974 560 990 562 996 572L996 582ZM1040 580C1046 566 1060 564 1070 572L1072 582Z'
    + 'M1150 580C1160 568 1176 566 1186 574L1186 582ZM1244 582C1248 572 1258 570 1264 576L1264 582ZM1340 582C1344 572 1356 570 1362 578L1362 582Z', { fill: '#62666a' });
  out += gable(912, 46, 571, 562, cream) + rect(964, 574, 30, 8, { fill: '#b9806a', ...st }) + rect(962, 572, 34, 2.6, { fill: roof });
  out += gable(998, 50, 566, 556, cream) + rect(998, 575, 50, 7, { fill: '#b8a48e', opacity: 0.8 });
  out += front(1074, 25, 551, '#dba066') + front(1101, 22, 555, '#b47a5a') + front(1125, 16, 566, '#d9a070');
  // the church
  out += gable(1152, 36, 567, 559, '#d8cdb8');
  out += rect(1142, 548, 11, 34, { fill: '#f1e6cc', ...st }) + poly([1140, 548, 1147.5, 527, 1155, 548], { fill: '#e4d8be', ...st }) + rect(1146, 553, 3, 6, { fill: dark });
  out += gable(1188, 62, 562, 551, '#f0e4c8') + wins(1188, 62, 574, 4);
  // water tower
  out += path('M1262 582L1268 545M1292 582L1286 545M1277 582L1277 545M1263 572L1291 572M1265 560L1289 560M1264 572L1288 560M1290 572L1266 560', { fill: 'none', stroke: dark, 'stroke-width': 1.5 })
    + rect(1263, 526, 28, 19, { fill: '#a4634a', ...st }) + poly([1260, 526, 1277, 518, 1294, 526], { fill: roof, ...st }) + rect(1263, 533, 28, 1.8, { fill: dark, opacity: 0.6 })
    + rect(1283, 527, 8, 18, { fill: '#7a4a44', opacity: 0.7 });
  out += gable(1298, 46, 573, 563, '#c9a47c');
  out += f([872, 582, 1366, 582, 1376, 587, 864, 587], '#8a6a66', { opacity: 0.55 });
  return out;
}

/** The arched timber viaduct with the train crossing it. Fixed riding-screen position. */
function bridge(): string {
  const deck = (x: number) => (x < 1440 ? 560 + 13 * ((1440 - x) / 95) ** 2 : x > 1700 ? 560 + 3 * ((x - 1700) / 110) ** 2 : 560);
  const T2 = '#5a4a58';
  let piers = '', arches = '', rail = `M1345 ${n(deck(1345))}`;
  for (let x = 1355; x <= 1812; x += 12) rail += `L${x} ${n(deck(x))}`;
  for (let x = 1362; x <= 1796; x += 26) {
    const top = deck(x), u = Math.max(0, Math.min(1, (x - 1340) / 470)), depth = 7 + 21 * Math.sin(u * Math.PI);
    piers += `M${x} ${n(top)}L${n(x - 1.5)} ${n(top + depth)}L${n(x + 6.5)} ${n(top + depth)}L${n(x + 5)} ${n(top)}Z`;
    if (x + 26 <= 1796) {
      const t2 = deck(x + 26), rise = Math.min(9, depth * 0.45);
      arches += `M${n(x + 5)} ${n(top + rise + 2)}Q${n(x + 15.5)} ${n((top + t2) / 2 - 1)} ${n(x + 26)} ${n(t2 + rise + 2)}`;
      if (depth > 18) arches += `M${n(x + 5)} ${n(top + depth * 0.72)}L${n(x + 26)} ${n(t2 + depth * 0.72)}`;
    }
  }
  let out = path(piers, { fill: T2 }) + path(arches, { fill: 'none', stroke: T2, 'stroke-width': 2 })
    + path(rail, { fill: 'none', stroke: T2, 'stroke-width': 4.2 });
  // smoke trailing back to the right
  out += path('M1541 544C1534 534 1542 523 1552 527C1552 514 1568 508 1578 516C1584 503 1604 503 1610 511C1622 501 1642 503 1648 509C1658 503 1674 502 1684 505'
    + 'C1676 512 1662 516 1650 516C1642 524 1624 525 1614 521C1604 531 1586 531 1576 527C1570 539 1552 548 1541 544Z', { fill: '#f8e6c4' });
  out += path('M1690 504C1698 500 1710 500 1716 502C1708 507 1698 508 1690 504ZM1722 501C1727 499 1734 499 1738 500C1733 503 1727 504 1722 501Z', { fill: '#f8e6c4' });
  out += path('M1556 528C1566 522 1580 524 1590 520C1604 524 1622 518 1640 514C1626 522 1610 526 1596 526C1582 532 1566 532 1556 528Z', { fill: '#e2c4a6', opacity: 0.7 });
  // locomotive and cars, on the deck
  const y = 558, k = '#33262c';
  out += rect(1534, y - 11, 22, 10, { fill: k, rx: 2 }) + rect(1550, y - 17, 12, 16, { fill: k }) + rect(1538, y - 18, 4, 8, { fill: k })
    + poly([1536, y - 18, 1544, y - 18, 1543, y - 21, 1537, y - 21], { fill: k }) + poly([1534, y - 3, 1528, y - 1, 1534, y - 1], { fill: k });
  out += rect(1565, y - 14, 24, 13, { fill: '#4a3a40' }) + rect(1592, y - 14, 24, 13, { fill: '#6a4a44' }) + rect(1619, y - 14, 24, 13, { fill: '#5a4046' }) + rect(1565, y - 16, 78, 2.4, { fill: k });
  out += rect(1569, y - 11, 16, 4, { fill: '#8a7a70' }) + rect(1596, y - 11, 16, 4, { fill: k }) + rect(1623, y - 11, 16, 4, { fill: '#8a7a70' });
  return out;
}

/** Everything from the far ranges to the plain, river and town. Riding-screen coordinates. */
export function vistaLand(p: SkyPalette = EVENING, o: VistaOptions = {}): string {
  const X = o.xMax ?? 2000, Y = o.yMax ?? 1131;
  let out = '';
  // the snowy range on the left, the pale range across the right
  out += f([430, 560, 430, 396, 470, 374, 500, 354, 520, 350, 548, 360, 580, 366, 620, 372, 660, 366, 700, 356, 728, 350, 760, 354, 800, 366, 850, 374, 917, 386, 1000, 396, 1100, 404, 1180, 410, 1180, 560], T.far);
  out += f([478, 368, 500, 354, 520, 350, 548, 360, 572, 366, 552, 366, 538, 360, 530, 371, 516, 360, 502, 373, 492, 364], T.snow)
    + f([640, 372, 664, 365, 700, 356, 728, 350, 760, 354, 790, 364, 766, 362, 750, 358, 744, 369, 726, 358, 708, 371, 692, 364, 668, 375], T.snow)
    + f([560, 372, 580, 367, 600, 372, 584, 372, 572, 377], T.snow, { opacity: 0.8 }) + f([776, 368, 800, 367, 830, 374, 806, 373, 790, 378], T.snow, { opacity: 0.8 });
  out += f([1090, 560, 1090, 400, 1120, 392, 1150, 388, 1200, 392, 1265, 398, 1340, 392, 1420, 400, 1500, 394, 1560, 398, 1640, 394, 1720, 398, 1800, 396, 1880, 392, 1960, 396, 2040, 400, 2200, 396, X, 398, X, 560], T.farPale);
  // a middle range in soft blue, then the purple ranges in front of it
  out += path(dSmooth([900, 438, 960, 430, 1040, 428, 1120, 430, 1200, 424, 1250, 426, 1330, 432, 1400, 440, 1450, 452, 1520, 462, 1600, 468, 1700, 470, 1900, 468, X, 470]) + `L${X} 560L900 560Z`, { fill: '#a1aacb' });
  out += path(dSmooth([1196, 430, 1250, 428, 1330, 434, 1400, 442, 1446, 456]) + 'L1440 462L1330 446L1200 440Z', { fill: '#9296bc' });
  out += path(dSmooth([1840, 452, 1900, 438, 1960, 430, 2000, 428, 2100, 432, X, 430]) + `L${X} 480L1840 480Z`, { fill: '#8f8eb4' });
  out += path(dSmooth([430, 392, 500, 402, 560, 414, 640, 426, 700, 432, 760, 452, 800, 470]) + 'L800 560L430 560Z', { fill: T.range });
  let teeth = '';
  for (let i = 0; i < 16; i++) { const x = 524 + i * 11 + (i % 3) * 2, y = 407 + (x - 524) * 0.15; teeth += `M${n(x - 3)} ${n(y + 3)}L${n(x)} ${n(y - 6 - (i % 4))}L${n(x + 3)} ${n(y + 3)}Z`; }
  out += path(teeth, { fill: '#6f6787' });
  out += path(dSmooth([700, 472, 800, 462, 900, 458, 1000, 456, 1100, 460, 1200, 462, 1300, 470, 1400, 476, 1460, 482, 1560, 490, 1700, 494, 1800, 492, 2000, 492, X, 490]) + `L${X} 560L700 560Z`, { fill: '#8c8aad' });
  // the far mesa: bright cliff, dark rim of trees, pale skirts of talus
  out += f([636, 474, 668, 452, 690, 446, 925, 446, 950, 458, 990, 482, 900, 478, 760, 480], '#a98aa6');
  out += f([688, 446, 692, 428, 720, 424, 760, 422, 840, 420, 915, 424, 922, 432, 926, 446], '#f29a7e');
  out += f([700, 427, 712, 425, 712, 446, 700, 446], '#d98a86') + f([742, 423, 750, 423, 752, 446, 744, 446], '#d98a86') + f([790, 421, 800, 421, 800, 446, 792, 446], '#d98a86')
    + f([840, 420, 846, 420, 848, 446, 842, 446], '#d98a86') + f([872, 422, 880, 422, 882, 446, 874, 446], '#d98a86') + f([904, 423, 915, 424, 922, 432, 926, 446, 908, 446], '#b9808e');
  out += f([692, 428, 720, 424, 760, 422, 840, 420, 915, 424, 913, 427, 840, 424, 760, 426, 720, 428, 694, 432], '#7d7896');
  out += f([820, 452, 900, 452, 940, 462, 880, 460], '#e9a39a') + f([690, 452, 760, 450, 800, 456, 720, 458], '#dc9a9c') + f([700, 470, 800, 468, 900, 474, 1000, 492, 900, 488, 780, 480], '#cc8e98');
  // the second far mesa, behind the town
  out += f([1180, 492, 1210, 474, 1225, 464, 1400, 462, 1420, 472, 1448, 492], '#b893b0');
  out += f([1222, 472, 1226, 459, 1250, 455, 1330, 453, 1395, 456, 1404, 463, 1408, 474], '#d39bac');
  out += f([1226, 459, 1250, 455, 1330, 453, 1395, 456, 1398, 460, 1330, 457, 1250, 459, 1228, 463], '#eab4ae');
  out += f([1256, 460, 1264, 460, 1264, 474, 1256, 474], '#b08fb0') + f([1300, 458, 1308, 458, 1310, 474, 1302, 474], '#b08fb0') + f([1346, 458, 1352, 458, 1354, 474, 1348, 474], '#b08fb0')
    + f([1384, 458, 1395, 456, 1404, 463, 1408, 474, 1390, 474], '#a488ac');
  // the dark purple band in front of them
  out += path(dSmooth([420, 478, 520, 470, 600, 480, 700, 484, 800, 480, 900, 488, 1000, 498, 1060, 510, 1110, 524]) + 'L1110 560L420 560Z', { fill: '#85819d' });
  out += f([905, 494, 960, 488, 1010, 497, 1032, 506, 990, 505, 950, 500], '#c9909c', { opacity: 0.8 });
  out += path(dSmooth([1290, 514, 1340, 499, 1400, 493, 1460, 497, 1516, 512]) + 'Z', { fill: '#7f7791' });
  out += f([1900, 484, 1912, 464, 1930, 457, 2000, 455, X, 457, X, 484], '#cd959e') + f([1930, 457, 2000, 455, X, 457, X, 461, 2000, 459, 1932, 461], '#ecb6ae');
  // the butte on the right: spires, a pale stripe, skirts of talus
  const lit = '#f58d6a', shade = '#897286';
  let butte = f([1440, 503, 1500, 489, 1560, 473, 1588, 459, 1612, 457, 1640, 447, 1670, 433, 1690, 421, 1832, 430, 1860, 446, 1900, 454, 1960, 472, 2000, 482, 2060, 494, X, 500, X, 507, 1440, 507], '#f39077');
  butte += f([1688, 425, 1696, 390, 1704, 358, 1724, 352, 1744, 359, 1760, 355, 1776, 362, 1778, 392, 1781, 386, 1798, 385, 1801, 396, 1804, 381, 1828, 380, 1832, 400, 1835, 433], lit);
  butte += f([1752, 357, 1760, 355, 1776, 362, 1778, 392, 1780, 430, 1756, 430], shade) + f([1790, 385, 1798, 385, 1801, 396, 1802, 431, 1790, 431], shade)
    + f([1816, 380, 1828, 380, 1832, 400, 1835, 433, 1818, 433], shade);
  butte += path('M1712 362L1708 420M1728 356L1726 424M1742 362L1744 426M1808 386L1809 428', { fill: 'none', stroke: '#d9705a', 'stroke-width': 1.6 });
  butte += f([1586, 459, 1590, 436, 1596, 431, 1606, 432, 1610, 440, 1613, 458], lit) + f([1601, 432, 1606, 432, 1610, 440, 1613, 458, 1602, 458], shade);
  butte += f([1640, 447, 1670, 438, 1700, 440, 1790, 442, 1800, 449, 1700, 447, 1650, 451], T.stripe) + f([1790, 442, 1836, 440, 1852, 446, 1800, 449], '#a8929a');
  butte += f([1794, 449, 1852, 446, 1900, 454, 1960, 472, 2000, 482, 2060, 494, X, 500, X, 507, 1880, 507, 1840, 480], '#877790');
  butte += f([1560, 477, 1640, 466, 1720, 464, 1790, 468, 1720, 472, 1640, 474, 1580, 483], '#b47684') + f([1500, 493, 1600, 485, 1700, 484, 1780, 488, 1840, 493, 1700, 495, 1600, 495, 1520, 501], '#a07088');
  butte += f([1660, 451, 1790, 450, 1800, 457, 1700, 456], '#f9ab8a') + f([1850, 470, 1900, 474, 1930, 485, 1880, 483], '#f39077') + f([1880, 492, 1960, 492, 2000, 500, 1900, 500], '#e58a7c');
  out += o.butteDx ? g({ transform: `translate(${n(o.butteDx)} 0)` }, butte) : butte;
  out += f([1380, 560, 1380, 514, 1440, 505, 1560, 501, 1700, 503, 1800, 501, 1900, 505, X, 505, X, 560], '#887e98');
  // the low mesa at the far right
  out += f([1730, 550, 1770, 531, 1806, 517, 1850, 513, 1950, 515, 2000, 513, 2100, 517, X, 515, X, 552], '#f19075');
  out += f([1806, 517, 1850, 513, 1950, 515, 2000, 513, 2100, 517, X, 515, X, 520, 1950, 520, 1850, 518, 1810, 521], T.stripe);
  out += f([1880, 530, 2000, 528, X, 530, X, 552, 1860, 552], '#c58782') + path('M1840 520L1842 540M1900 521L1898 536M1960 521L1962 534', { fill: 'none', stroke: '#c96a5c', 'stroke-width': 1.6 });
  // haze, then the plain
  out += f([1040, 538, 1070, 520, 1340, 518, 1380, 538], '#a69cab', { opacity: 0.8 });
  out += rect(-20, 536, X + 20, 18, { fill: '#cc9e90', opacity: 0.9 });
  if (o.far === false) out = '';
  const top = o.plainTop ?? 548;
  out += rect(-20, top, X + 20, Y - top, { fill: T.plain });
  // rolling folds in the plain
  out += f([700, 556, 1100, 562, 1500, 558, 1900, 566, X, 562, X, 598, 1700, 604, 1300, 596, 900, 600, 700, 590], T.plainLit);
  out += path(dSmooth([1480, 652, 1600, 640, 1700, 632, 1790, 660, 1796, 684, 1700, 690, 1560, 694, 1480, 690]) + 'Z', { fill: '#eea550' });
  out += path(dSmooth([1560, 760, 1700, 742, 1850, 716, 2000, 700, X, 700]) + `L${X} 760L2000 800L1700 790Z`, { fill: T.plainLit, opacity: 0.8 });
  out += path(dSmooth([1010, 668, 1200, 660, 1400, 672, 1560, 690]) + 'L1400 690L1200 676L1010 680Z', { fill: '#eca348', opacity: 0.8 });
  out += path(dSmooth([1800, 610, 1900, 618, 2000, 632, X, 636]) + `L${X} 650L1900 632Z`, { fill: '#eca348', opacity: 0.8 });
  // cloud shadows lying on the plain: ragged mauve shapes
  const sh = '#765c5a';
  out += f([420, 584, 470, 573, 520, 574, 560, 568, 640, 572, 684, 580, 650, 588, 660, 594, 600, 600, 560, 594, 520, 598, 470, 600, 450, 592], sh);
  out += f([1005, 626, 1040, 613, 1100, 607, 1180, 601, 1192, 595, 1300, 600, 1400, 606, 1470, 612, 1500, 622, 1482, 640, 1500, 650, 1450, 658, 1380, 655, 1300, 668,
    1200, 649, 1240, 641, 1300, 636, 1296, 630, 1220, 630, 1150, 634, 1100, 641, 1010, 637, 1030, 630], sh);
  out += f([1480, 624, 1560, 628, 1626, 641, 1560, 650, 1500, 650], sh);
  out += f([1770, 739, 1800, 729, 1860, 726, 1960, 732, 2000, 738, X, 738, X, 782, 1960, 790, 1840, 784, 1700, 778, 1690, 768, 1760, 753, 1850, 746, 1846, 740], sh);
  out += f([1060, 596, 1120, 592, 1180, 596, 1110, 600], sh, { opacity: 0.6 });
  // town, bridge and train
  out += town() + bridge();
  if (o.waypoint !== false) out += attention(1158, 506, 15);
  // far tree lines beyond the river
  out += trees([1690, 598, 12, 1716, 598, 14, 1745, 597, 13, 1772, 598, 11, 1796, 599, 8, 1915, 597, 10, 1940, 596, 12, 1966, 596, 11, 1990, 596, 12,
    1590, 601, 5, 1606, 601, 6, 1622, 601, 5, 1640, 601, 6, 1656, 601, 5], 9);
  // the river: one S-curve. A thin channel comes down from the bridge, swings round at the right edge and runs back left as a broad reach
  const xr = X + 10, yr = 659 + (xr - 1940) * 0.16;
  const farBank = [1492, 600, 1575, 604, 1625, 611, 1700, 621, 1750, 629, 1800, 635, 1875, 645, 1940, 659, xr, yr];
  const nearBank = [xr, yr + 16, 1940, 683, 1870, 692, 1800, 707, 1725, 717, 1650, 727, 1575, 737, 1500, 745, 1420, 749, 1352, 750, 1300, 739, 1256, 727, 1246, 715];
  const spit = [1310, 705, 1404, 698, 1500, 694, 1550, 691, 1625, 687, 1700, 682, 1762, 676, 1792, 667, 1780, 655, 1750, 642, 1700, 630, 1625, 616, 1560, 608];
  // the sandy shore of the spit and of the far bank, then the water with a pale line where it meets the sand
  out += path(dSmooth([1246, 713, 1310, 703, 1404, 696, 1500, 692, 1625, 685, 1700, 680, 1762, 674, 1790, 666]), { fill: 'none', stroke: '#e3905c', 'stroke-width': 9, 'stroke-linecap': 'round' });
  out += path(dSmooth(farBank.slice(4).map((v, i) => (i % 2 ? v - 3 : v))), { fill: 'none', stroke: '#ea9a66', 'stroke-width': 7, 'stroke-linecap': 'round' });
  out += path(dSmooth([...farBank, ...nearBank, ...spit], true), { fill: '#8fa1bb' });
  out += path(dSmooth([1246, 714, ...spit.slice(0, 16)]), { fill: 'none', stroke: '#f1dfc0', 'stroke-width': 2.4, 'stroke-linecap': 'round' })
    + path(dSmooth(farBank.slice(4)), { fill: 'none', stroke: '#e6d8c0', 'stroke-width': 2, 'stroke-linecap': 'round' });
  // the banks mirrored darker in the water
  out += f([1300, 709, 1404, 702, 1500, 698, 1625, 691, 1700, 686, 1770, 679, 1700, 692, 1600, 699, 1500, 704, 1400, 708, 1310, 713], '#7c8da8', { opacity: 0.8 })
    + f([1560, 734, 1650, 723, 1725, 713, 1800, 703, 1870, 689, 1800, 698, 1725, 706, 1650, 715, 1570, 727], '#7c8da8', { opacity: 0.7 })
    + f([1800, 640, 1875, 650, 1940, 663, 1990, 672, 1930, 668, 1870, 657], '#7c8da8', { opacity: 0.7 });
  const glint = (x: number, y: number, w: number) => `M${n(x)} ${n(y)}Q${n(x + w * 0.5)} ${n(y - w * 0.09 - 1)} ${n(x + w)} ${n(y)}Q${n(x + w * 0.5)} ${n(y + w * 0.09 + 1)} ${n(x)} ${n(y)}Z`;
  let gl = '';
  const spots = [1290, 721, 34, 1330, 726, 44, 1352, 736, 36, 1390, 720, 40, 1400, 732, 56, 1440, 741, 40, 1452, 722, 50, 1470, 732, 44, 1500, 716, 40, 1516, 728, 50, 1540, 736, 30,
    1560, 712, 60, 1580, 722, 54, 1610, 704, 50, 1626, 714, 64, 1650, 722, 30, 1664, 700, 56, 1690, 708, 60, 1716, 696, 50, 1730, 704, 40, 1760, 690, 60, 1770, 700, 36,
    1800, 682, 60, 1810, 692, 50, 1826, 672, 50, 1850, 684, 56, 1860, 668, 44, 1880, 676, 50, 1900, 664, 40, 1920, 672, 50, 1950, 668, 40, 1800, 660, 30, 1780, 646, 26,
    1740, 636, 24, 1690, 626, 20, 1640, 617, 18, 1580, 608, 16, 1530, 604, 14, 1836, 646, 22, 1880, 654, 24];
  for (let i = 0; i < spots.length; i += 3) gl += glint(spots[i]!, spots[i + 1]!, spots[i + 2]!);
  out += path(gl, { fill: '#f6e6c2' });
  // trees along the banks, one by one
  out += trees([1800, 624, 5, 1830, 630, 6, 1862, 635, 6, 1895, 641, 7, 1930, 648, 6, 1965, 654, 8, 1992, 658, 7, 1690, 618, 7, 1672, 615, 6], 21);
  out += trees([1518, 688, 6, 1545, 687, 7, 1575, 685, 7, 1614, 682, 9, 1640, 672, 12, 1668, 676, 11, 1702, 670, 14, 1728, 664, 13, 1758, 664, 15], 5);
  out += trees([1340, 701, 6, 1362, 700, 7, 1403, 697, 9, 1440, 695, 7, 1465, 694, 6, 1490, 692, 7, 1886, 694, 14, 1912, 692, 15, 1950, 686, 17, 1984, 684, 15], 7);
  out += trees([1050, 714, 11, 1075, 716, 13, 1113, 725, 22, 1140, 728, 14, 1175, 735, 24, 1205, 738, 13, 1230, 748, 19, 1262, 750, 12, 1280, 752, 10], 3);
  out += trees([1490, 748, 10, 1585, 742, 13, 1617, 738, 11, 1673, 733, 16, 1365, 765, 18, 1420, 760, 21, 1456, 762, 14, 1488, 764, 13], 13);
  out += trees([1540, 772, 6, 1520, 772, 5, 1624, 778, 19, 1673, 783, 17, 1760, 792, 7, 1823, 802, 19, 1870, 802, 8, 1900, 804, 15, 1970, 806, 8], 15);
  return out;
}

/** A boulder built from flat facets: an outline, a lit top, a shaded face. */
export function boulder(outline: number[], top: number[], shadeFace: number[], lit = T.stone, w = 2.2): string {
  return poly(outline, { fill: lit, stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' }) + f(top, T.stoneLit) + f(shadeFace, T.stoneShade)
    + poly(outline, { fill: 'none', stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' });
}

/** A small stone on the ground: x, y of its left base, width. */
export function pebble(x: number, y: number, w: number): string {
  const h = w * 0.42;
  return f([x + w * 0.3, y, x + w * 1.5, y - h * 0.1, x + w * 1.4, y + h * 0.25, x + w * 0.2, y + h * 0.2], '#b06a48', { opacity: 0.8 })
    + boulder([x, y, x + w * 0.12, y - h * 0.6, x + w * 0.4, y - h, x + w * 0.72, y - h * 0.85, x + w, y - h * 0.2, x + w * 0.96, y],
      [x + w * 0.14, y - h * 0.6, x + w * 0.4, y - h * 0.95, x + w * 0.7, y - h * 0.82, x + w * 0.5, y - h * 0.5], [x + w * 0.62, y, x + w * 0.6, y - h * 0.5, x + w * 0.72, y - h * 0.84, x + w, y - h * 0.2, x + w * 0.96, y], '#d9a183', 1.4);
}

/** Wind-leant grass: tufts scattered over a four-cornered patch, taller toward its lower edge. */
export function sward(quad: number[], count: number, hFar: number, hNear: number, fills: string[], seed: number, lean = 0.7): string {
  const r = rng(seed * 2909 + 13);
  const [ax, ay, bx, by, cx, cy, dx, dy] = quad as [number, number, number, number, number, number, number, number];
  const items: [number, string][] = [];
  for (let i = 0; i < count; i++) {
    const u = r(), v = Math.pow(r(), 0.85);
    const tx = ax + (bx - ax) * u, ty = ay + (by - ay) * u, ux = dx + (cx - dx) * u, uy = dy + (cy - dy) * u;
    const x = tx + (ux - tx) * v, y = ty + (uy - ty) * v, h = (hFar + (hNear - hFar) * v) * (0.7 + r() * 0.6);
    const fill = fills[Math.floor(r() * fills.length)]!;
    let d = '';
    const k = 5 + Math.floor(r() * 4);
    for (let b = 0; b < k; b++) {
      const bxx = x + (b - k / 2) * h * 0.13, len = h * (0.55 + r() * 0.55), ln = lean * (0.5 + r() * 0.9) + (b - k / 2) * 0.06;
      const tipX = bxx + len * ln, tipY = y - len, w = h * 0.038;
      d += `M${n(bxx - w)} ${n(y)}Q${n(bxx - w + len * ln * 0.2)} ${n(y - len * 0.6)} ${n(tipX)} ${n(tipY)}Q${n(bxx + w + len * ln * 0.45)} ${n(y - len * 0.45)} ${n(bxx + w)} ${n(y)}Z`;
    }
    items.push([y, path(d, { fill })]);
  }
  items.sort((a, b) => a[0] - b[0]);
  return items.map((it) => it[1]).join('');
}

/** Sagebrush: upright feathery plumes with soft scalloped edges, pale grey-olive outside and dark within. `x,y` is the middle of its foot, `s` its width. */
export function sagebrush(x: number, y: number, s: number, seed: number): string {
  const r = rng(seed * 53 + 9);
  // one plume: a tapering spray whose sides swell out in rounded leaf clusters
  const plume = (bx: number, by: number, ang: number, len: number, wid: number) => {
    const ux = Math.sin(ang), uy = -Math.cos(ang), vx = -uy, vy = ux, k = 5;
    const at = (t: number, w: number) => `${n(bx + ux * len * t + vx * w)} ${n(by + uy * len * t + vy * w)}`;
    let d = `M${at(0, -wid * 0.3)}`;
    for (let i = 0; i < k; i++) {
      const t0 = i / k, t1 = (i + 1) / k, w = wid * (1.15 - t0 * 0.8) * (0.8 + r() * 0.4);
      d += `Q${at(t0 + 0.05, -w * 1.5)} ${at(t1 - 0.03, -w * 1.05)}L${at(t1 - 0.06, -w * 0.5)}`;
    }
    d += `Q${at(1.02, -wid * 0.3)} ${at(1.08, 0)}Q${at(1.02, wid * 0.3)} ${at(1 - 0.06, wid * 0.2)}`;
    for (let i = k - 1; i >= 0; i--) {
      const t0 = i / k, t1 = (i + 1) / k, w = wid * (1.15 - t0 * 0.8) * (0.8 + r() * 0.4);
      d += `L${at(t1 - 0.03, w * 1.05)}Q${at(t0 + 0.05, w * 1.5)} ${at(t0 + 0.02, w * 0.4)}`;
    }
    return d + 'Z';
  };
  // plumes set around a rounded crown, each pointing outward: `rad` is how far out they start, `len` how long they are
  const ring = (count: number, rad: number, len: number, wid: number, dx: number, dy: number, arc = 1.35) => {
    let d = '';
    for (let i = 0; i < count; i++) {
      const a = ((i + 0.5) / count - 0.5) * 2 * arc + (r() - 0.5) * 0.16, k = 0.8 + r() * 0.4;
      d += plume(x + dx * s + Math.sin(a) * s * rad * 1.35, y + (dy - 0.1) * s - Math.cos(a) * s * rad, a * 0.8 + 0.08, s * len * k, s * wid);
    }
    return d;
  };
  let twigs = '';
  for (let i = 0; i < 4; i++) {
    const tx = x - s * (0.22 - i * 0.13), a = -0.3 + i * 0.16 + (r() - 0.5) * 0.2, len = s * (0.5 + r() * 0.1);
    twigs += `M${n(tx)} ${n(y - s * 0.3)}L${n(tx + Math.sin(a) * len)} ${n(y - s * 0.1 - Math.cos(a) * len)}`;
  }
  const pale = '#b5a372', dark = '#5e513d';
  const dome = (w: number, h: number, dx = 0) => `M${n(x + s * (dx - w))} ${n(y)}C${n(x + s * (dx - w * 1.1))} ${n(y - s * h)} ${n(x + s * (dx + w * 1.1))} ${n(y - s * h)} ${n(x + s * (dx + w))} ${n(y)}Z`;
  return path(twigs, { fill: 'none', stroke: '#4a3d2e', 'stroke-width': n(Math.max(1, s / 160)), 'stroke-linecap': 'round' })
    + path(ring(11, 0.3, 0.26, 0.05, -0.03, 0.02) + dome(0.5, 0.56, -0.02), { fill: dark })
    + path(ring(12, 0.3, 0.26, 0.045, 0.02, -0.02) + dome(0.46, 0.56, 0.02), { fill: pale })
    + path(ring(10, 0.22, 0.15, 0.05, -0.05, 0.02) + ring(8, 0.12, 0.14, 0.05, 0.06, 0.03) + ring(7, 0.31, 0.12, 0.035, 0.05, 0) + dome(0.44, 0.24, -0.03), { fill: dark })
    + path(ring(7, 0.15, 0.1, 0.03, 0.03, 0) + ring(4, 0.03, 0.08, 0.028, -0.1, 0.02, 1), { fill: pale });
}

/** Long wind-bent blades: tufts over a four-cornered patch, each blade rising then curling over toward the lee. */
function blades(quad: number[], count: number, hFar: number, hNear: number, fills: string[], seed: number, lean = 0.7): string {
  const r = rng(seed * 1873 + 7);
  const [ax, ay, bx, by, cx, cy, dx, dy] = quad as [number, number, number, number, number, number, number, number];
  const items: [number, string][] = [];
  for (let i = 0; i < count; i++) {
    const u = r(), v = r();
    const tx = ax + (bx - ax) * u, ty = ay + (by - ay) * u, ux = dx + (cx - dx) * u, uy = dy + (cy - dy) * u;
    const x = tx + (ux - tx) * v, y = ty + (uy - ty) * v, h = (hFar + (hNear - hFar) * v) * (0.75 + r() * 0.5);
    const fill = fills[Math.floor(r() * fills.length)]!;
    let d = '';
    const k = 3 + Math.floor(r() * 3);
    for (let b = 0; b < k; b++) {
      const x0 = x + (b - k / 2) * h * 0.12, len = h * (0.6 + r() * 0.5), ln = lean * (0.15 + r() * 1.25) + (b - k / 2) * 0.08, w = h * 0.036;
      const tipX = x0 + len * ln, tipY = y - len * (1 - 0.22 * Math.min(1.4, Math.abs(ln)));
      d += `M${n(x0)} ${n(y)}C${n(x0 - w * 2.4)} ${n(y - len * 0.4)} ${n(x0 + len * ln * 0.35 - w)} ${n(y - len * 0.92)} ${n(tipX)} ${n(tipY)}C${n(x0 + len * ln * 0.5)} ${n(y - len * 0.78)} ${n(x0 + w * 2.8)} ${n(y - len * 0.4)} ${n(x0)} ${n(y)}Z`;
    }
    items.push([y, path(d, { fill })]);
  }
  items.sort((a, b) => a[0] - b[0]);
  return items.map((it) => it[1]).join('');
}

/** The left hillside under the mesa, with pines and boulders. Riding-screen coordinates. */
export function vistaHillside(p: SkyPalette = EVENING): string {
  let out = '';
  out += path(dSmooth([-20, 414, 100, 455, 196, 476, 300, 515, 400, 540, 480, 548, 590, 557, 700, 564, 860, 640, 1020, 730, 880, 830, 700, 960, 480, 1140, -20, 1140]) + 'Z', { fill: T.plain });
  out += f([-20, 430, 90, 458, 194, 486, 326, 524, 300, 540, 160, 520, 40, 486, -20, 480], T.plainLit);
  out += f([-20, 560, 120, 600, 300, 640, 520, 680, 700, 700, 560, 712, 300, 690, 100, 650, -20, 620], T.plainDark, { opacity: 0.7 });
  out += f([300, 600, 520, 610, 700, 622, 820, 650, 700, 640, 500, 626, 320, 616], '#eca348', { opacity: 0.7 });
  // low dark scrub along the foot of the cliffs
  out += path('M306 552C310 544 320 542 326 548C332 540 344 542 348 549C356 543 366 545 370 551C380 545 392 547 396 553C406 548 418 550 424 556C432 551 444 553 450 559L450 562L306 556Z'
    + 'M480 560C486 554 496 554 502 559C510 555 520 556 526 561L526 564L480 563ZM560 562C566 557 576 558 582 563C590 559 600 561 604 566L560 566ZM640 566C646 561 656 562 660 567L640 568Z', { fill: '#4a4a34' });
  out += f([430, 572, 480, 566, 540, 570, 600, 566, 650, 574, 700, 580, 640, 590, 600, 598, 540, 592, 500, 600, 460, 590], '#8a6756');
  // pines scattered down the slope
  out += firs([42, 534, 150, 12, 470, 80, 92, 560, 104, 122, 566, 40, 155, 568, 86, 196, 580, 50, 240, 600, 96, 214, 590, 46, 268, 600, 46, 300, 580, 30,
    300, 606, 34, 330, 602, 28, 352, 608, 38, 380, 606, 26, 410, 610, 30, 440, 604, 20, 480, 608, 24, 520, 606, 18, 560, 606, 16, 600, 602, 14, 494, 676, 26, 150, 500, 34, 60, 448, 40,
    18, 500, 70, 70, 520, 56, 112, 540, 60, 10, 560, 80, 136, 500, 30, 176, 512, 28, 216, 528, 30, 250, 538, 26, 286, 548, 28, 470, 566, 20, 500, 568, 24, 540, 570, 18, 580, 572, 20, 620, 574, 16, 350, 556, 22, 372, 558, 26, 396, 560, 20, 430, 562, 22, 620, 610, 12, 660, 616, 12], p, 8);
  // the boulder pile
  out += boulder([40, 606, 50, 572, 84, 552, 130, 546, 176, 556, 206, 580, 222, 606, 226, 630, 60, 632], [52, 572, 84, 553, 130, 548, 174, 558, 150, 576, 90, 580], [150, 576, 176, 557, 206, 580, 222, 606, 226, 630, 170, 630]);
  out += boulder([-6, 600, 4, 566, 40, 556, 60, 574, 66, 604, 30, 612], [4, 566, 40, 557, 58, 574, 30, 580], [44, 582, 60, 574, 66, 604, 46, 608], '#d9a183', 1.8);
  out += path('M96 580L104 628M128 578L140 604', { fill: 'none', stroke: INK, 'stroke-width': 1.6 });
  out += pebble(250, 644, 50) + pebble(404, 664, 84) + pebble(520, 678, 30) + pebble(336, 650, 26);
  return out;
}

/** The trail, the tall grass, sagebrush and rocks nearest the camera. Riding-screen coordinates. */
export function vistaForeground(p: SkyPalette = EVENING): string {
  void p;
  const G = T.blade, L = T.bladeLit, M = T.bladeMid, D = T.bladeDark, DD = T.bladeDeep;
  let out = '';
  // right-hand field
  out += path(dSmooth([1036, 734, 1200, 748, 1500, 770, 2010, 814, 2010, 1140, 1300, 1140, 1110, 900, 1050, 790]) + 'Z', { fill: G });
  // trail: worn ground winding up to the town, wheel ruts, the horse's shadow, stones
  out += path(dSmooth([200, 1140, 340, 1000, 420, 940, 480, 900, 560, 850, 660, 810, 800, 790, 900, 780, 960, 768, 1000, 750, 1034, 736, 1052, 738, 1030, 764, 1024, 790, 1050, 820, 1099, 870, 1150, 910, 1228, 979,
    1290, 1050, 1300, 1107, 1330, 1140]) + 'Z', { fill: T.trail });
  out += f([560, 960, 660, 930, 760, 900, 700, 940, 600, 980, 520, 1000], T.trailDark, { opacity: 0.55 }) + f([1060, 850, 1110, 890, 1200, 960, 1150, 950, 1090, 900], T.trailDark, { opacity: 0.55 })
    + f([1180, 1060, 1260, 1070, 1296, 1100, 1220, 1090], T.trailDark, { opacity: 0.6 }) + f([640, 1060, 760, 1040, 720, 1070, 600, 1090], T.trailLit, { opacity: 0.6 });
  out += path('M830 1140C880 1070 930 1010 960 950M985 900C1000 850 1012 810 1030 775M1090 1140C1096 1090 1090 1040 1080 1000M1050 940C1046 900 1040 850 1038 800', { fill: 'none', stroke: T.trailDark, 'stroke-width': 3.2, opacity: 0.6, 'stroke-linecap': 'round' });
  out += f([380, 1000, 470, 930, 540, 890, 620, 880, 560, 930, 470, 990, 400, 1030], '#f3a86c', { opacity: 0.7 }) + f([1130, 930, 1200, 985, 1262, 1040, 1280, 1080, 1220, 1040, 1150, 980], '#f3a86c', { opacity: 0.7 });
  out += f([956, 962, 1010, 950, 1060, 946, 1110, 950, 1100, 964, 1066, 972, 1044, 990, 1000, 1008, 950, 1012, 930, 1000, 960, 984], '#74494a');
  out += path('M1070 830L1084 833M1060 876L1076 878M1110 930L1130 934M1150 990L1172 992M1236 1030L1256 1036M1016 902L1030 904M1040 1030L1064 1034M1130 1100L1156 1102M600 990L622 986M680 960L700 956M760 1010L784 1008'
    + 'M560 1050L590 1048M860 1090L884 1090M900 990L916 988M990 846L1002 848M700 1100L730 1100', { fill: 'none', stroke: '#a85c3c', 'stroke-width': 3, 'stroke-linecap': 'round' });
  out += pebble(1129, 1004, 40) + pebble(1179, 1052, 78) + pebble(1030, 1082, 70) + pebble(1098, 1078, 30) + pebble(1045, 862, 26) + pebble(1090, 948, 22)
    + pebble(700, 990, 36) + pebble(498, 1012, 40) + pebble(770, 912, 20) + pebble(1010, 806, 16) + pebble(1058, 830, 14) + pebble(1180, 986, 20);
  // grass on the left slope: flat gold, with the shadowed undersides of the tufts showing in bands from far to near
  out += sward([330, 636, 980, 700, 900, 786, 120, 700], 150, 7, 15, [G, M, G, L, M], 1);
  out += sward([220, 740, 880, 790, 800, 836, 200, 800], 90, 22, 40, [M, D, M, DD], 2);
  out += sward([210, 760, 880, 800, 800, 850, 190, 820], 130, 22, 44, [G, G, G, M], 22);
  out += blades([150, 656, 700, 716, 640, 790, 120, 740], 46, 30, 56, [M, D, M], 35, 0.8);
  out += sagebrush(84, 850, 290, 1);
  // the deep shade under the tall grass, left of the trail
  out += f([170, 850, 230, 800, 330, 808, 430, 800, 500, 820, 520, 850, 500, 900, 520, 940, 480, 966, 400, 950, 320, 900, 240, 880], D, { opacity: 0.92 });
  out += blades([200, 812, 520, 824, 520, 850, 190, 850], 60, 40, 60, [D, D, DD], 31, 0.5);
  out += f([380, 900, 440, 880, 500, 900, 520, 940, 480, 966, 410, 950], DD, { opacity: 0.8 });
  out += sward([540, 950, 800, 850, 812, 862, 552, 962], 44, 26, 50, [D, M, D, DD, G], 12);
  out += blades([240, 830, 560, 850, 470, 970, 330, 940], 46, 50, 80, [G, G, D, G, DD], 32, 0.5);
  out += blades([-20, 800, 240, 840, 330, 960, -20, 960], 70, 80, 130, [D, DD, M], 33, 0.6);
  out += blades([-20, 830, 250, 860, 350, 1010, -20, 1010], 110, 90, 150, [G, G, D, G, G, D, M], 34, 0.5);
  // grass on the right field
  out += sward([1060, 752, 2010, 824, 2010, 880, 1070, 820], 150, 7, 16, [G, M, G, L, M], 5);
  out += sagebrush(1176, 800, 62, 2);
  out += sward([1100, 836, 2010, 866, 2010, 892, 1120, 872], 130, 22, 38, [M, D, M, M], 6);
  out += sward([1100, 846, 2010, 876, 2010, 910, 1130, 890], 170, 20, 40, [G, G, G, M], 16);
  out += sward([1030, 790, 1240, 985, 1262, 985, 1050, 790], 44, 16, 46, [D, M, D, DD, G], 11);
  out += blades([1200, 900, 2010, 920, 2010, 980, 1260, 972], 90, 50, 80, [M, D, M, DD], 41, 0.55);
  out += blades([1200, 912, 2010, 932, 2010, 1010, 1270, 1000], 200, 50, 90, [G, G, G, M, G, D], 42, 0.5);
  out += sagebrush(1664, 1058, 310, 3);
  // the big rock beside the trail: pale left facet, warm face, shaded right side
  out += f([1280, 1104, 1330, 1090, 1600, 1100, 1640, 1124, 1290, 1128], DD, { opacity: 0.7 });
  out += boulder([1297, 1100, 1318, 1066, 1354, 1023, 1426, 970, 1470, 958, 1514, 953, 1552, 966, 1590, 981, 1606, 1010, 1612, 1040, 1606, 1124, 1300, 1124],
    [1426, 972, 1470, 960, 1514, 955, 1550, 967, 1530, 986, 1470, 992, 1440, 1002], [1530, 986, 1552, 967, 1590, 981, 1606, 1010, 1612, 1040, 1606, 1124, 1560, 1124, 1548, 1040], '#d69c6b', 3);
  out += f([1318, 1066, 1354, 1023, 1426, 972, 1440, 1002, 1404, 1050, 1372, 1124, 1302, 1124, 1299, 1100], '#f2b578')
    + path('M1440 1002L1470 992M1404 1050L1392 1100M1440 1002L1404 1050M1480 1050L1500 1100M1340 1060L1360 1046', { fill: 'none', stroke: '#66493c', 'stroke-width': 2, 'stroke-linecap': 'round' });
  // the nearest blades, sweeping across the bottom corners
  out += f([1640, 1090, 1800, 1050, 2010, 1030, 2010, 1140, 1600, 1140], D, { opacity: 0.85 });
  out += blades([1640, 1070, 2010, 1040, 2010, 1140, 1600, 1140], 40, 80, 130, [DD, D, D], 43, 0.8);
  out += blades([1650, 1090, 2010, 1060, 2010, 1150, 1600, 1150], 50, 80, 150, [G, G, D, G, G, DD, G], 8, 0.65);
  out += blades([1300, 1128, 1620, 1124, 1620, 1150, 1290, 1150], 22, 40, 80, [G, G, D, G], 9, 0.6);
  out += blades([-20, 1010, 330, 1010, 260, 1140, -20, 1140], 40, 100, 150, [G, G, DD, G, D], 10, 0.4);
  return out;
}

/** Wraps riding-screen drawings so they sit elsewhere at another size. */
export function place(dx: number, dy: number, s: number, ...children: string[]): string {
  return g({ transform: `translate(${n(dx)} ${n(dy)}) scale(${n(s)})` }, ...children);
}
