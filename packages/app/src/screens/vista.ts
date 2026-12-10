// The open-country view shared by the riding screen, the main menu and the pause screen:
// banded evening sky, far ranges, the big mesa on the left, the plain, the river and the town.
import {
  EVENING, INK, attention, cloud, distantTown, distantTrain, dSmooth, g, grass, hills, n, path, patch, pines, poly,
  rect, ridge, rock, sage, shrubs, skyBands, trestle,
} from '@dustline/render';
import type { SkyPalette } from '@dustline/render';

/** Sky and clouds, in canvas pixels. */
export function vistaSky(p: SkyPalette = EVENING, edges?: number[], clouds = true): string {
  let out = skyBands(p, edges);
  if (clouds) {
    out += cloud(420, 196, 430, 78, p, 3) + cloud(1010, 292, 900, 190, p, 5) + cloud(1230, 344, 200, 14, p, 8)
      + cloud(1580, 366, 110, 16, p, 9) + cloud(1840, 362, 110, 16, p, 12);
  }
  return out;
}

/** One stepped cliff band of the mesa: lit face, pale stripe, shadow pockets. */
function cliff(top: number[], base: number[], p: SkyPalette, seed: number): string {
  const face = [...top];
  for (let i = base.length - 2; i >= 0; i -= 2) face.push(base[i]!, base[i + 1]!);
  let out = poly(face, { fill: p.rockLit, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  const m = top.length / 2;
  let stripe = '', cracks = '', shade = '';
  for (let i = 0; i < m - 1; i++) {
    const x0 = top[i * 2]!, y0 = top[i * 2 + 1]!, x1 = top[i * 2 + 2]!, y1 = top[i * 2 + 3]!;
    const bx0 = base[Math.min(i, base.length / 2 - 1) * 2]!, by0 = base[Math.min(i, base.length / 2 - 1) * 2 + 1]!;
    const bx1 = base[Math.min(i + 1, base.length / 2 - 1) * 2]!, by1 = base[Math.min(i + 1, base.length / 2 - 1) * 2 + 1]!;
    const at = (t: number, k: number) => [x0 + (x1 - x0) * t + ((bx0 + (bx1 - bx0) * t) - (x0 + (x1 - x0) * t)) * k, y0 + (y1 - y0) * t + ((by0 + (by1 - by0) * t) - (y0 + (y1 - y0) * t)) * k];
    const a = at(0, 0.42), b = at(1, 0.42), c = at(1, 0.52), d = at(0, 0.52);
    stripe += `M${n(a[0]!)} ${n(a[1]!)}L${n(b[0]!)} ${n(b[1]!)}L${n(c[0]!)} ${n(c[1]!)}L${n(d[0]!)} ${n(d[1]!)}Z`;
    const steps = Math.max(1, Math.round((x1 - x0) / 34));
    for (let k = 0; k < steps; k++) {
      const t = (k + 0.5 + ((seed * 7 + i * 3 + k * 5) % 5) / 10) / steps;
      const u = at(Math.min(1, t), 0.04), v = at(Math.min(1, t), 0.36 + ((k + seed) % 3) * 0.1);
      cracks += `M${n(u[0]!)} ${n(u[1]!)}L${n(v[0]! + 2)} ${n(v[1]!)}`;
    }
    if (i % 2 === (seed % 2)) {
      const e = at(0.55, 0), f = at(1, 0), h = at(1, 1), j = at(0.7, 1);
      shade += `M${n(e[0]!)} ${n(e[1]!)}L${n(f[0]!)} ${n(f[1]!)}L${n(h[0]!)} ${n(h[1]!)}L${n(j[0]!)} ${n(j[1]!)}Z`;
    }
  }
  out += path(shade, { fill: p.rockSide }) + path(stripe, { fill: p.rockStripe, opacity: 0.85 })
    + path(cracks, { fill: 'none', stroke: p.rockShadow, 'stroke-width': 2, opacity: 0.7 });
  return out;
}

/** The big stepped mesa on the left with its pines. Riding-screen coordinates. */
export function bigMesa(p: SkyPalette = EVENING): string {
  let out = '';
  // wooded shoulder behind the top
  out += poly([-20, 128, 40, 140, 96, 168, 110, 200, -20, 230], { fill: p.tree });
  out += pines(0, 150, 100, 172, 9, 40, p, 2);
  // top block
  out += cliff([-20, 212, 70, 186, 150, 153, 236, 158, 312, 176, 330, 262, 354, 336],
    [-20, 356, 60, 350, 150, 338, 236, 344, 312, 356, 344, 380, 372, 400], p, 1);
  out += poly([70, 186, 150, 153, 236, 158, 312, 176, 300, 184, 230, 168, 152, 164, 80, 194], { fill: p.rockStripe });
  // right shoulder in shade
  out += cliff([330, 262, 400, 276, 462, 290, 486, 372, 512, 436], [344, 380, 410, 392, 470, 410, 500, 440, 520, 470], { ...p, rockLit: p.rockSide, rockSide: p.rockShadow }, 2);
  // grassy bench under the top block
  out += poly([-20, 330, 80, 322, 200, 336, 340, 372, 420, 396, 520, 440, 520, 470, -20, 470], { fill: p.groundShade });
  out += pines(0, 318, 330, 372, 16, 46, p, 4);
  // second cliff band
  out += cliff([-20, 352, 60, 346, 150, 356, 250, 392, 330, 404, 420, 428, 520, 452, 600, 492, 660, 520],
    [-20, 440, 60, 436, 150, 446, 250, 470, 330, 486, 420, 506, 520, 528, 600, 546, 690, 556], p, 3);
  out += poly([-20, 352, 60, 346, 150, 356, 250, 392, 330, 404, 330, 396, 250, 382, 150, 346, 60, 336, -20, 342], { fill: p.rockStripe });
  out += pines(340, 404, 650, 512, 12, 34, p, 6);
  // talus and the lowest band
  out += poly([-20, 440, 150, 446, 330, 486, 520, 528, 690, 556, 760, 566, -20, 566], { fill: p.rockShadow });
  out += cliff([180, 452, 280, 440, 360, 470, 470, 500, 580, 520, 680, 548], [190, 500, 290, 500, 370, 520, 480, 540, 590, 552, 720, 562], p, 5);
  return out;
}

export interface VistaOptions {
  /** How far right the land is drawn, for views that shrink it. */
  xMax?: number;
  yMax?: number;
  /** The turquoise marker over the town. */
  waypoint?: boolean;
}

/** Everything from the far ranges to the plain, river and town. Riding-screen coordinates. */
export function vistaLand(p: SkyPalette = EVENING, o: VistaOptions = {}): string {
  const X = o.xMax ?? 2000, Y = o.yMax ?? 1131;
  const [d0, d1, d2, d3] = p.distant as [string, string, string, string];
  let out = '';
  // far ranges
  out += ridge([470, 380, 520, 350, 548, 360, 580, 356, 640, 374, 690, 360, 740, 351, 780, 362, 860, 386, 960, 394, 1100, 388, 1250, 400, 1400, 394, 1550, 404, 1700, 398, 1900, 394, 2100, 402, X, 396], 580, d0);
  out += poly([500, 362, 520, 350, 548, 360, 536, 366, 522, 360, 510, 370], { fill: p.cloudLit }) + poly([700, 364, 740, 351, 780, 362, 762, 366, 744, 360, 722, 370], { fill: p.cloudLit });
  out += hills(470, X, 424, 9, 580, d1, 4, 90);
  out += ridge([470, 440, 640, 446, 900, 474, 1090, 520, 1300, 520, 1480, 486, 1700, 470, 2000, 446, X, 440], 580, d2);
  // mid mesas
  const mesa = (x0: number, x1: number, top: number, base: number) =>
    poly([x0 - 26, base, x0, top + 4, x0 + 30, top, x1 - 20, top, x1, top + 6, x1 + 34, base], { fill: p.rockLit })
    + poly([x0 - 10, top + (base - top) * 0.38, x1 + 14, top + (base - top) * 0.38, x1 + 20, top + (base - top) * 0.52, x0 - 16, top + (base - top) * 0.52], { fill: p.rockStripe })
    + poly([x0 - 26, base, x0 - 14, top + (base - top) * 0.62, x1 + 22, top + (base - top) * 0.62, x1 + 34, base], { fill: p.rockSide })
    + poly([x1 - 60, top, x1 - 20, top, x1, top + 6, x1 + 34, base, x1 - 30, base], { fill: p.rockShadow, opacity: 0.45 });
  out += mesa(676, 922, 421, 472) + mesa(1214, 1416, 458, 492);
  out += ridge([560, 470, 760, 478, 1000, 520, 1120, 540, 560, 540], 560, d3) + ridge([1330, 524, 1500, 500, 1700, 492, X, 480], 560, d3, { opacity: 0.8 });
  // the butte on the right
  out += poly([1500, 508, 1600, 482, 1660, 468, 1688, 450, 1692, 382, 1706, 356, 1732, 352, 1760, 362, 1768, 396, 1778, 384, 1792, 390, 1796, 380, 1822, 382, 1830, 432, 1850, 462, 1900, 474, 2000, 504, X, 520, X, 540, 1500, 540], { fill: p.rockLit });
  out += poly([1740, 354, 1760, 362, 1768, 396, 1778, 384, 1792, 390, 1796, 380, 1822, 382, 1830, 432, 1850, 462, 1760, 462, 1750, 400], { fill: p.rockSide });
  out += poly([1640, 474, 1688, 450, 1850, 462, 1900, 474, 1880, 482, 1660, 482], { fill: p.rockStripe });
  out += poly([1500, 508, 1600, 490, 1900, 490, 2000, 504, X, 520, X, 540, 1500, 540], { fill: p.rockSide }) + poly([1588, 470, 1592, 436, 1606, 432, 1612, 470], { fill: p.rockLit });
  out += poly([1560, 520, 1700, 506, 1900, 508, X, 524, X, 546, 1500, 546], { fill: d3, opacity: 0.75 });
  // haze and plain
  out += rect(-20, 536, X + 20, 34, { fill: '#e0a487' }) + rect(-20, 552, X + 20, Y - 552, { fill: p.ground });
  out += patch([760, 560, 1100, 566, 1500, 562, 1900, 572, X, 566, X, 600, 1700, 610, 1300, 600, 900, 604, 700, 590], p.groundLit);
  out += patch([430, 578, 560, 570, 700, 582, 660, 600, 520, 604, 440, 596], p.shadow, 0.85);
  out += patch([1010, 626, 1200, 612, 1420, 618, 1590, 636, 1470, 662, 1280, 656, 1210, 640, 1100, 644], p.shadow, 0.85);
  out += patch([1700, 742, 1860, 730, X, 734, X, 784, 1800, 780], p.shadow, 0.8);
  out += patch([1100, 690, 1500, 672, 1800, 690, X, 700, X, 760, 1500, 770, 1200, 740], p.groundLit, 0.7);
  // town, bridge and train
  out += distantTown(920, 582, 1.08) + trestle(1340, 1832, 560, 22) + distantTrain(1540, 556, 0.95);
  out += shrubs(870, 584, 1340, 590, 26, 7, p.treeLit, undefined, 3);
  if (o.waypoint !== false) out += attention(1158, 506, 15);
  // river
  out += path(dSmooth([1236, 724, 1400, 702, 1600, 692, 1790, 672, 1900, 652, 1944, 636, 1800, 620, 1620, 604, 1540, 598, 1640, 612, 1790, 632, 1870, 648, 1830, 668, 1700, 690, 1560, 714, 1420, 740, 1270, 748], true), { fill: p.water });
  out += path('M1320 724L1480 708M1520 716L1700 694M1560 700L1760 682M1700 640L1840 652M1420 728L1540 720M1750 664L1850 656', { fill: 'none', stroke: p.waterLit, 'stroke-width': 4, 'stroke-linecap': 'round' });
  out += shrubs(960, 700, 1250, 726, 12, 15, p.tree, p.treeLit, 5) + shrubs(1250, 748, 1500, 744, 9, 13, p.tree, p.treeLit, 7)
    + shrubs(1600, 664, 1790, 650, 8, 10, p.tree, p.treeLit, 9) + shrubs(1660, 606, 1960, 584, 12, 7, p.tree, p.treeLit, 11)
    + shrubs(1880, 680, 2000, 672, 5, 11, p.tree, p.treeLit, 13) + shrubs(1600, 770, 1900, 800, 6, 12, p.tree, p.treeLit, 15);
  return out;
}

/** The left hillside under the mesa, with pines and boulders. Riding-screen coordinates. */
export function vistaHillside(p: SkyPalette = EVENING): string {
  let out = '';
  out += path(dSmooth([-20, 420, 120, 470, 300, 530, 480, 548, 700, 560, 860, 640, 1020, 730, 880, 830, 700, 960, 480, 1140, -20, 1140]) + 'Z', { fill: p.ground });
  out += patch([-20, 440, 120, 480, 300, 545, 200, 570, 60, 540, -20, 520], p.groundLit);
  out += pines(0, 470, 250, 590, 9, 90, p, 8) + pines(280, 590, 380, 612, 3, 44, p, 9) + pines(100, 440, 280, 480, 5, 40, p, 10);
  out += rock(40, 628, 180, 78, p, { lit: '#d79a8a', side: '#9a6a72' }) + rock(-10, 590, 60, 30, p, { lit: '#d79a8a', side: '#9a6a72' })
    + rock(416, 662, 76, 34, p, { lit: '#d79a8a', side: '#9a6a72' }) + rock(256, 648, 46, 20, p, { lit: '#d79a8a', side: '#9a6a72' });
  return out;
}

/** The trail, the tall grass, sagebrush and rocks nearest the camera. Riding-screen coordinates. */
export function vistaForeground(p: SkyPalette = EVENING): string {
  const blades = ['#c88a2a', '#dba032', '#f3c250', '#b87a26', '#f8d468'];
  let out = '';
  // right-hand field
  out += path(dSmooth([1036, 736, 1200, 752, 1500, 780, 2010, 800, 2010, 1140, 1300, 1140, 1110, 900, 1060, 790]) + 'Z', { fill: p.ground });
  out += patch([1100, 790, 1400, 800, 1800, 850, 2010, 900, 2010, 1000, 1600, 960, 1250, 900], p.groundLit, 0.8);
  // trail
  out += path(dSmooth([470, 1140, 700, 960, 880, 830, 1000, 756, 1040, 734, 1078, 736, 1064, 786, 1104, 900, 1210, 1040, 1300, 1140]) + 'Z', { fill: p.trail });
  out += path(dSmooth([700, 1140, 860, 950, 990, 800, 1050, 740, 1058, 800, 1040, 950, 1050, 1140]) + 'Z', { fill: '#eeb074', opacity: 0.7 });
  const pebbles: number[] = [640, 962, 14, 760, 870, 10, 930, 890, 9, 1010, 804, 7, 1094, 905, 10, 1150, 1000, 12, 520, 1078, 13, 1180, 930, 8, 1010, 1090, 12];
  for (let i = 0; i < pebbles.length; i += 3) out += rock(pebbles[i]!, pebbles[i + 1]!, pebbles[i + 2]! * 2, pebbles[i + 2]! * 0.8, p, { lit: '#d79a8a', side: '#9a6a72' });
  // grass
  out += grass([300, 600, 860, 640, 620, 1000, -20, 800], 150, 120, blades, 1, 22);
  out += grass([-20, 800, 620, 1000, 460, 1140, -20, 1140], 60, 190, blades, 2, 120);
  out += grass([1080, 760, 2010, 800, 2010, 1000, 1140, 920], 150, 100, blades, 3, 20);
  out += grass([1160, 930, 2010, 1000, 2010, 1140, 1330, 1140], 90, 210, blades, 4, 110);
  out += sage(86, 800, 130, 1) + sage(1176, 794, 46, 2) + sage(1660, 1010, 150, 3);
  out += rock(1300, 1100, 300, 150, p, { lit: '#eeb47c', side: '#b9785c' }) + rock(1170, 1056, 96, 34, p, { lit: '#d79a8a', side: '#9a6a72' });
  out += grass([1500, 1060, 2010, 1040, 2010, 1140, 1560, 1140], 26, 230, blades, 6, 180) + grass([-20, 980, 380, 1060, 300, 1140, -20, 1140], 22, 230, blades, 7, 180);
  return out;
}

/** Wraps riding-screen drawings so they sit elsewhere at another size. */
export function place(dx: number, dy: number, s: number, ...children: string[]): string {
  return g({ transform: `translate(${n(dx)} ${n(dy)}) scale(${n(s)})` }, ...children);
}
