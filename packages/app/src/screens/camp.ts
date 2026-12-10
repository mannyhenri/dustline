// Camp at night: the saddlebags, the horse's needs and the rest button around a campfire.
// Design: Same-art-direction-as-the-reference-exac6.png
import {
  INK, PAPER_LIGHT, circle, compass, dSmooth, ellipse, g, horseHead, line, logoPlaque, n, objectiveCard, paper, path,
  poly, polyline, rect, rng, rule, svgDoc, text, tuft,
} from '@dustline/render';

/** The night outline: near black with a little violet in it. */
const OUT = '#1d1524';
const TREE = '#1f1828';
const SCRUB = '#2a2146';

const ol = (w: number) => ({ stroke: OUT, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }) as const;
/** A smooth closed shape with an outline. */
const blob = (p: number[], fill: string, w = 3) => path(dSmooth(p, true), { fill, ...ol(w) });
/** A smooth closed shape without an outline. */
const flat = (p: number[], fill: string, opacity?: number) => path(dSmooth(p, true), { fill, opacity });
/** An angular shape with an outline. */
const cut = (p: number[], fill: string, w = 3) => poly(p, { fill, ...ol(w) });
/** Ink lines. */
const ink = (d: string, w = 2.5, stroke: string = OUT, opacity?: number) =>
  path(d, { fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity });

/** Points of a ragged clump: foliage, a puff of the Milky Way. */
function clump(cx: number, cy: number, rx: number, ry: number, seed: number, count = 20, rag = 0.3, rot = 0): number[] {
  const r = rng(seed * 613 + 29);
  const p: number[] = [];
  const c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const k = (i % 2 ? 1 - rag : 1) * (0.86 + r() * 0.28);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    p.push(cx + x * c - y * s, cy + x * s + y * c);
  }
  return p;
}

/** Leafy juniper foliage: a ragged dark mass. */
const leaves = (cx: number, cy: number, rx: number, ry: number, seed: number, fill: string = TREE) =>
  poly(clump(cx, cy, rx, ry, seed, Math.max(16, Math.round((rx + ry) / 3.2)), 0.2), { fill, stroke: fill, 'stroke-width': 4, 'stroke-linejoin': 'round' });

/** Flame tongues through alternating valley and tip points along the top, closed along the base. */
function flame(p: number[], fill: string): string {
  let d = `M${n(p[0]!)} ${n(p[1]!)}`;
  for (let i = 2; i < p.length; i += 2) {
    const x0 = p[i - 2]!, y0 = p[i - 1]!, x1 = p[i]!, y1 = p[i + 1]!;
    const up = y1 < y0;
    // rising edges belly outward, falling edges cut back in, which gives the licking shape
    const qx = up ? x0 + (x1 - x0) * 0.05 : x1 - (x1 - x0) * 0.05;
    const qy = up ? y0 + (y1 - y0) * 0.72 : y1 + (y0 - y1) * 0.72;
    d += `Q${n(qx)} ${n(qy)} ${n(x1)} ${n(y1)}`;
  }
  return path(d + 'Z', { fill });
}

/** A loose flame floating above the fire. */
const spark = (x: number, y: number, s: number, fill: string) =>
  path(`M${n(x)} ${n(y)}q${n(-9 * s)} ${n(-14 * s)} ${n(4 * s)} ${n(-34 * s)}q${n(2 * s)} ${n(14 * s)} ${n(8 * s)} ${n(20 * s)}q${n(2 * s)} ${n(12 * s)} ${n(-12 * s)} ${n(14 * s)}Z`, { fill });

/** A flat-bottomed night cloud. */
function nightCloud(x: number, y: number, w: number, h: number, seed: number, fill = '#8570c4', under = '#6f5cb4'): string {
  const r = rng(seed * 59 + 3);
  const m = Math.max(4, Math.round(w / 46));
  let d = `M${n(x)} ${n(y)}`;
  for (let i = 0; i < m; i++) {
    const t = (i + 0.5) / m;
    const x1 = x + (w * (i + 1)) / m;
    const peak = h * Math.sin(Math.PI * t) * (0.6 + r() * 0.5) + h * 0.12;
    const x0 = x + (w * i) / m;
    d += `C${n(x0 + 4)} ${n(y - peak)} ${n(x1 - 4)} ${n(y - peak)} ${n(x1)} ${n(y - peak * 0.25 * (i === m - 1 ? 0 : 1))}`;
  }
  return poly([x - w * 0.12, y, x + w * 1.14, y, x + w * 0.9, y + h * 0.16, x + w * 0.2, y + h * 0.13], { fill: under })
    + path(d + `L${n(x + w)} ${n(y)}Z`, { fill });
}

/** Sky bands, the Milky Way, stars, the moon and the clouds. */
function sky(): string {
  let out = '';
  const bands: [number, string][] = [[0, '#2f2661'], [70, '#33296b'], [170, '#372c74'], [270, '#3c307e'], [350, '#433588'], [410, '#4c3e96'], [446, '#6f6fc8']];
  bands.forEach(([y, fill], i) => { out += rect(0, y, 2000, (bands[i + 1]?.[0] ?? 720) - y + 1, { fill }); });
  // the Milky Way runs from above the fire up to the top right
  const ax = 640, ay = 440, bx = 1560, by = -30;
  const rot = Math.atan2(by - ay, bx - ax);
  const r = rng(77);
  const layer = (count: number, spread: number, rx: number, ry: number, fill: string, seed: number, t0 = 0, t1 = 1, opacity = 1) => {
    let o = '';
    for (let i = 0; i < count; i++) {
      const t = t0 + ((t1 - t0) * (i + r() * 0.7)) / count;
      const off = (r() - 0.5) * spread;
      const cx = ax + (bx - ax) * t - Math.sin(rot) * off, cy = ay + (by - ay) * t + Math.cos(rot) * off;
      const k = 0.6 + r() * 0.7;
      o += poly(clump(cx, cy, rx * k, ry * k, seed + i, 16, 0.22, rot), { fill, opacity });
    }
    return o;
  };
  out += layer(24, 90, 140, 74, '#46369a', 100, -0.04, 1.05);
  out += layer(30, 90, 100, 48, '#5a44a8', 200, -0.02, 1.05);
  out += layer(34, 80, 70, 32, '#7357b3', 300, 0.02, 1);
  out += layer(28, 64, 50, 20, '#9477c6', 400, 0.08, 0.9);
  out += layer(20, 44, 34, 12, '#b596dc', 500, 0.14, 0.8);
  // the dark lane through its middle
  out += layer(9, 30, 50, 9, '#3c307e', 600, 0.3, 0.95, 0.75);
  // stars: a thin scatter everywhere, thick along the Milky Way
  const s = rng(4242);
  for (let i = 0; i < 230; i++) {
    const x = s() * 2000, y = s() * 430, rr = 0.9 + s() * s() * 2.4;
    out += circle(x, y, rr, { fill: '#f7ecd0', opacity: 0.6 + s() * 0.4 });
  }
  for (let i = 0; i < 620; i++) {
    const t = 0.0 + s() * 0.98;
    const off = (s() + s() + s() - 1.5) * 130;
    const x = ax + (bx - ax) * t - Math.sin(rot) * off, y = ay + (by - ay) * t + Math.cos(rot) * off;
    if (y > 432) continue;
    out += circle(x, y, 0.8 + s() * s() * 2.3, { fill: s() > 0.2 ? '#fbf1dc' : '#d9c2f2', opacity: 0.65 + s() * 0.35 });
  }
  // crescent moon
  out += circle(441, 124, 41, { fill: '#f9e8c9' }) + circle(463, 107, 40, { fill: '#33296b' });
  // clouds
  out += nightCloud(488, 366, 150, 30, 1) + nightCloud(806, 396, 270, 34, 2) + nightCloud(1270, 264, 250, 62, 3)
    + nightCloud(1160, 288, 130, 14, 4) + nightCloud(1500, 262, 46, 10, 5, '#7a66bc');
  return out;
}

/** The far ranges, the mesa and the dark scrubland down to the camp. */
function land(): string {
  let out = '';
  // far flat-topped ranges against the pale band
  out += poly([-10, 470, 200, 462, 420, 468, 640, 458, 836, 462, 850, 454, 1000, 454, 1016, 466, 1200, 470, 1500, 452, 1800, 440, 2010, 446, 2010, 560, -10, 560], { fill: '#5d5cb6' });
  out += poly([-10, 500, 180, 486, 420, 492, 700, 482, 980, 490, 1100, 500, 2010, 500, 2010, 600, -10, 600], { fill: '#5352a8' });
  // the mesa
  out += poly([900, 506, 1010, 490, 1068, 470, 1108, 440, 1130, 396, 1150, 360, 1170, 340, 1420, 345, 1440, 372, 1452, 420, 1480, 436, 1500, 404, 1516, 420, 1540, 460, 1620, 480, 2010, 470, 2010, 560, 900, 560], { fill: '#463e8c' });
  // lit cliff faces and their shadows
  out += poly([1150, 360, 1170, 340, 1420, 345, 1436, 366, 1300, 362, 1180, 366], { fill: '#d07a78' });
  out += poly([1150, 360, 1180, 366, 1300, 362, 1436, 366, 1452, 420, 1440, 436, 1108, 440, 1130, 396], { fill: '#a05c7e' });
  let faces = '', cracks = '';
  const f = rng(31);
  for (let x = 1150; x < 1430; x += 22 + f() * 22) {
    const w = 8 + f() * 16, top = 366 + f() * 6, bot = 412 + f() * 26;
    faces += `M${n(x)} ${n(top)}L${n(x + w)} ${n(top)}L${n(x + w + 4)} ${n(bot)}L${n(x - 2)} ${n(bot)}Z`;
    cracks += `M${n(x + w + 3)} ${n(top + 4)}L${n(x + w + 6)} ${n(bot + 4)}`;
  }
  out += path(faces, { fill: '#c46e6f' }) + ink(cracks, 2, '#3c357e', 0.7);
  out += poly([1330, 366, 1436, 366, 1452, 420, 1440, 436, 1350, 438, 1340, 400], { fill: '#3c357e', opacity: 0.6 });
  out += ink('M1150 360L1170 340L1420 345L1440 372L1452 420', 1.5, '#2b2560', 0.6);
  // talus with pale ledges
  out += poly([1108, 440, 1440, 436, 1540, 462, 1640, 482, 1500, 492, 1300, 486, 1100, 492, 940, 502, 1040, 478], { fill: '#70549b' });
  out += poly([1090, 452, 1240, 444, 1300, 450, 1180, 462, 1060, 472], { fill: '#b0627a', opacity: 0.8 })
    + poly([1250, 458, 1420, 446, 1500, 458, 1360, 468], { fill: '#a05c80', opacity: 0.8 })
    + poly([960, 498, 1100, 480, 1280, 476, 1180, 490, 1020, 504], { fill: '#b0627a', opacity: 0.7 })
    + poly([1330, 478, 1520, 470, 1600, 480, 1440, 488], { fill: '#8d587f', opacity: 0.8 });
  // nearer ranges, darker toward the camp
  out += poly([-10, 520, 240, 512, 520, 526, 700, 536, 760, 522, 900, 516, 1100, 506, 1500, 498, 1700, 488, 2010, 482, 2010, 640, -10, 640], { fill: '#494596' });
  out += poly([690, 540, 760, 524, 900, 518, 1060, 512, 1000, 524, 880, 530, 800, 540], { fill: '#a05c80', opacity: 0.75 })
    + poly([1300, 500, 1540, 492, 1500, 502, 1340, 508], { fill: '#70549b', opacity: 0.8 });
  out += poly([-10, 566, 200, 552, 420, 560, 640, 574, 900, 566, 1200, 548, 1500, 540, 1800, 524, 2010, 516, 2010, 700, -10, 700], { fill: '#423a84' });
  out += poly([-10, 610, 300, 596, 600, 606, 900, 600, 1300, 590, 1700, 566, 2010, 560, 2010, 720, -10, 720], { fill: '#3a3172' });
  out += poly([-10, 650, 400, 640, 800, 648, 1100, 640, 1500, 630, 2010, 606, 2010, 740, -10, 740], { fill: '#342a62' });
  return out;
}

/** A small juniper seen as a dark shape. `x,y` is the foot. */
function juniper(x: number, y: number, h: number, seed: number, fill: string = SCRUB): string {
  const r = rng(seed * 41 + 7);
  let out = poly([x - h * 0.04, y, x - h * 0.02, y - h * 0.5, x + h * 0.03, y - h * 0.5, x + h * 0.05, y], { fill });
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    out += leaves(x + (r() - 0.5) * h * 0.3 * (1 - t * 0.5), y - h * (0.3 + t * 0.6), h * (0.3 - t * 0.14), h * 0.17, seed * 9 + i, fill);
  }
  return out;
}

/** A low bush seen as a dark shape. */
const bush = (x: number, y: number, w: number, seed: number, fill: string = SCRUB) =>
  leaves(x, y - w * 0.22, w * 0.5, w * 0.3, seed, fill) + rect(x - w * 0.45, y - w * 0.14, w * 0.9, w * 0.16, { fill });

/** The ground of the camp with the firelight lying across it. */
function ground(): string {
  let out = '';
  out += path(dSmooth([-10, 700, 200, 690, 420, 700, 700, 696, 900, 690, 1100, 676, 1300, 664, 1540, 660, 1800, 668, 2010, 660]) + 'L2010 1140L-10 1140Z', { fill: '#4a3460' });
  // scrub along the skyline behind the camp
  const s = rng(88);
  for (let i = 0; i < 26; i++) {
    const x = 700 + i * 52 + s() * 30, y = 700 - (x > 900 ? Math.min(36, (x - 900) * 0.1) : 0) + s() * 14;
    out += x > 1120 && x < 1480 ? '' : bush(x, y, 30 + s() * 44, 300 + i);
  }
  out += juniper(1010, 668, 80, 21) + juniper(1060, 664, 56, 22) + juniper(1104, 660, 64, 23) + juniper(950, 686, 50, 24)
    + juniper(1500, 662, 110, 25) + juniper(1540, 668, 150, 26) + juniper(430, 700, 120, 27) + juniper(470, 706, 70, 28)
    + bush(1000, 722, 90, 41) + bush(1860, 690, 60, 42) + bush(1940, 706, 80, 43) + bush(1700, 664, 40, 44);
  // warm ground, brighter toward the fire
  out += flat([-10, 760, 300, 742, 700, 734, 1100, 728, 1500, 742, 2010, 760, 2010, 1010, 1500, 1060, 900, 1080, 300, 1070, -10, 1030], '#7a4860');
  out += flat([-10, 800, 300, 764, 700, 750, 1100, 748, 1500, 766, 1600, 840, 1540, 970, 1200, 1050, 800, 1066, 400, 1050, 100, 1000, -10, 960], '#b0604f');
  out += flat([180, 836, 400, 792, 700, 776, 1000, 770, 1320, 784, 1470, 836, 1430, 940, 1180, 1004, 800, 1018, 460, 1004, 240, 950], '#d0744f');
  out += flat([330, 850, 520, 812, 800, 798, 1060, 800, 1260, 824, 1340, 876, 1250, 944, 980, 972, 700, 968, 460, 934], '#ee8c50');
  out += flat([560, 852, 740, 826, 960, 826, 1140, 846, 1180, 892, 1020, 930, 780, 930, 620, 902], '#f99b50');
  // night shadow creeping back in along the bottom edge
  out += flat([-10, 1040, 300, 1076, 700, 1088, 1100, 1084, 1500, 1066, 2010, 1010, 2010, 1140, -10, 1140], '#66444d');
  // scuffs and pebbles
  const p = rng(5);
  let marks = '';
  for (let i = 0; i < 46; i++) {
    const x = 120 + p() * 1400, y = 770 + p() * 300, w = 8 + p() * 26;
    marks += `M${n(x)} ${n(y)}l${n(w)} ${n(-2 + p() * 4)}l${n(-w * 0.4)} ${n(4 + p() * 3)}Z`;
  }
  out += path(marks, { fill: '#5a3550', opacity: 0.55 });
  return out;
}

/** The big juniper leaning in from the left edge. */
function bigTree(): string {
  let out = '';
  const limb = (p: number[], w: number) => polyline(p, { stroke: TREE, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  // trunk
  out += cut([-10, 720, -10, 520, 20, 470, 60, 420, 96, 380, 130, 372, 150, 396, 130, 440, 118, 500, 150, 560, 110, 640, 96, 720], TREE, 0);
  out += poly([24, 704, 34, 620, 54, 552, 82, 492, 86, 520, 66, 590, 52, 660, 46, 710], { fill: '#5e3540' })
    + poly([60, 600, 72, 548, 92, 500, 96, 520, 78, 570], { fill: '#7a4340' });
  out += ink('M40 690L52 610L80 530M70 640C60 620 64 600 76 590', 3, TREE);
  // limbs
  out += limb([100, 420, 150, 340, 210, 280, 250, 230], 22) + limb([120, 400, 60, 330, 40, 260], 20)
    + limb([110, 520, 200, 470, 290, 440, 360, 380, 410, 330], 18) + limb([290, 440, 350, 450, 420, 440, 470, 462], 9)
    + limb([200, 470, 250, 520, 330, 534, 420, 510], 10) + limb([210, 280, 290, 300, 340, 330], 9)
    + limb([150, 340, 100, 300, 70, 220], 10) + limb([360, 380, 430, 390, 500, 380], 7) + limb([330, 534, 400, 548, 430, 530], 5)
    + limb([40, 260, 10, 210], 12) + limb([250, 230, 300, 190], 8) + limb([150, 560, 230, 590, 300, 580], 8);
  // foliage
  const f: number[] = [
    200, 150, 78, 40, 150, 205, 70, 36, 262, 222, 58, 40, 60, 160, 52, 34, 30, 230, 44, 40, 14, 330, 40, 60, 70, 300, 34, 22,
    110, 118, 34, 18, 290, 170, 34, 20, 385, 300, 78, 44, 430, 356, 52, 26, 340, 350, 40, 20, 470, 316, 28, 18,
    320, 424, 62, 28, 200, 452, 70, 26, 250, 300, 44, 18, 420, 500, 34, 13, 300, 574, 38, 13, 500, 380, 22, 10,
    470, 464, 26, 10, 250, 522, 38, 12, 130, 470, 30, 14, 400, 440, 30, 12,
  ];
  for (let i = 0; i < f.length; i += 4) out += leaves(f[i]!, f[i + 1]!, f[i + 2]!, f[i + 3]!, 700 + i);
  return out;
}

/** The boulder on the left and the junipers behind it. */
function leftSide(): string {
  let out = juniper(200, 712, 150, 61, TREE) + juniper(300, 716, 230, 62, TREE) + juniper(382, 720, 130, 63, TREE)
    + juniper(120, 716, 90, 64, TREE) + bush(360, 730, 110, 65, TREE) + bush(700, 716, 70, 66) + bush(770, 720, 50, 67);
  out += flat([10, 800, 120, 786, 300, 790, 380, 806, 300, 822, 60, 820], '#3f2c50', 0.8);
  out += cut([18, 780, 40, 730, 90, 690, 150, 664, 226, 668, 290, 706, 326, 760, 344, 798, 200, 808, 60, 800], '#513853');
  out += poly([150, 664, 226, 668, 290, 706, 326, 760, 344, 798, 250, 804, 236, 760, 200, 712], { fill: '#c97459' })
    + poly([226, 668, 290, 706, 300, 724, 240, 700, 196, 690], { fill: '#e08a5e' });
  out += ink('M150 664L200 712L236 760L250 804M90 690L120 740', 2.5);
  out += grassTuft(70, 798, 56, 1) + grassTuft(108, 800, 40, 2) + grassTuft(240, 800, 30, 3) + grassTuft(340, 790, 34, 4);
  return out;
}

const GRASS = ['#f19253', '#d9783f', '#fbb060'];
/** A tuft of firelit dry grass. */
const grassTuft = (x: number, y: number, h: number, seed: number) =>
  tuft(x, y, h, GRASS[seed % 3]!, seed, 8) + tuft(x + h * 0.2, y, h * 0.7, GRASS[(seed + 1) % 3]!, seed + 50, 6);

/** The campfire: a ring of stones, crossed logs and three tones of flame. */
function fire(): string {
  let out = '';
  out += ellipse(858, 858, 150, 20, { fill: '#5a3550', opacity: 0.5 });
  // back stones
  out += cut([748, 826, 770, 808, 806, 812, 812, 836, 770, 844], '#8c4a40') + cut([900, 812, 936, 804, 958, 822, 944, 842, 906, 838], '#8c4a40');
  // logs
  out += cut([786, 818, 800, 806, 870, 836, 862, 852], '#7c3d33', 2.5) + cut([850, 838, 920, 806, 934, 818, 868, 852], '#9c4e38', 2.5)
    + cut([812, 800, 826, 794, 850, 836, 836, 844], '#6a342f', 2.5);
  // flames
  out += flame([748, 814, 752, 760, 778, 668, 800, 744, 836, 636, 848, 700, 868, 562, 892, 690, 914, 648, 920, 732, 940, 700, 952, 772, 936, 818, 850, 842], '#ec5f43');
  out += flame([780, 812, 786, 756, 808, 700, 816, 740, 852, 640, 874, 700, 890, 730, 900, 716, 918, 772, 910, 816, 850, 836], '#fb8f47');
  out += flame([802, 814, 808, 776, 824, 746, 832, 768, 848, 684, 864, 740, 876, 760, 884, 746, 896, 786, 888, 816, 848, 832], '#fdbf62');
  out += flame([820, 816, 826, 790, 838, 770, 846, 730, 858, 776, 868, 790, 872, 816, 846, 828], '#fde4a0');
  out += spark(856, 606, 1, '#f86947') + spark(826, 640, 0.9, '#f86947') + spark(782, 684, 0.8, '#ec5f43') + spark(900, 690, 0.7, '#ec5f43');
  // front stones, lit on the inside edge
  const stones: number[][] = [
    [718, 856, 730, 832, 762, 824, 790, 840, 786, 864, 742, 868], [770, 868, 790, 842, 836, 838, 850, 860, 838, 876, 790, 878],
    [836, 872, 856, 846, 902, 846, 920, 864, 906, 878, 856, 880], [896, 866, 912, 840, 948, 834, 974, 846, 984, 864, 940, 872],
    [950, 850, 962, 830, 990, 834, 1000, 852, 980, 860],
  ];
  stones.forEach((s, i) => {
    out += cut(s, i % 2 ? '#a45440' : '#9a4e3e');
    out += poly([s[2]!, s[3]!, s[4]!, s[5]!, s[6]!, s[7]!, (s[4]! + s[6]!) / 2, (s[5]! + s[7]!) / 2 + 12], { fill: '#d9774a' });
    out += cut(s, 'none');
  });
  return out;
}

/** The player sitting on a rock with his back to us, watching the fire. */
function cowboy(): string {
  let out = '';
  // cast shadow and seat rock
  out += flat([250, 950, 330, 900, 420, 930, 680, 946, 740, 960, 600, 980, 330, 978], '#3f2c50', 0.85);
  out += cut([332, 950, 350, 908, 420, 884, 520, 870, 610, 864, 652, 890, 672, 944, 600, 964, 420, 966], '#5e3e56');
  out += poly([540, 872, 610, 864, 652, 890, 672, 944, 640, 950, 620, 900, 570, 884], { fill: '#e17d55' });
  out += ink('M570 884L620 900L640 950M420 884L440 930', 2.5);
  // far boot and leg
  out += cut([640, 880, 690, 884, 700, 916, 650, 920], '#6d3a34');
  // near leg: thigh to the knee, shin down to the boot
  out += cut([576, 752, 630, 730, 684, 728, 702, 752, 712, 820, 724, 896, 668, 902, 654, 826, 606, 836, 590, 862, 570, 800], '#38272f');
  out += poly([630, 734, 684, 730, 700, 752, 706, 800, 690, 770, 650, 752], { fill: '#4d3640' });
  out += ink('M654 826C650 800 640 780 624 770M690 800L700 860', 2.5);
  out += cut([664, 890, 724, 884, 742, 910, 748, 926, 690, 934, 668, 926], '#89493d');
  out += poly([690, 934, 748, 926, 748, 934, 692, 940], { fill: OUT });
  out += ink('M668 904L726 896', 2.5);
  // coat: the back, its long skirt trailing down the rock
  out += cut([520, 626, 560, 606, 610, 606, 640, 626, 662, 666, 690, 696, 698, 716, 676, 726, 640, 716, 610, 730, 596, 790, 600, 852, 560, 868, 470, 884, 400, 900, 350, 930, 308, 944, 330, 900, 380, 840, 420, 760, 450, 690, 480, 650], '#c07241');
  // lit shoulder and sleeve
  out += poly([560, 606, 610, 606, 640, 626, 662, 666, 690, 696, 676, 700, 640, 668, 610, 640, 570, 626], { fill: '#d98a4e' });
  // shadow folds
  out += poly([596, 790, 600, 852, 560, 868, 540, 850, 566, 780, 590, 730, 610, 730], { fill: '#7c4534' })
    + poly([308, 944, 330, 900, 380, 840, 400, 850, 372, 900, 350, 930], { fill: '#7c4534' })
    + poly([470, 884, 500, 820, 520, 770, 530, 830, 510, 878], { fill: '#9a5638' })
    + poly([610, 640, 650, 690, 640, 716, 610, 730, 600, 690], { fill: '#9a5638' });
  out += ink('M520 626C540 640 560 650 576 690M610 640L650 690M450 690C470 700 480 700 500 692M420 760L404 850M560 868L566 780M640 716C630 708 620 706 612 708M470 884L500 820M540 612L524 650', 2.5);
  // half belt and buttons
  out += g({ transform: 'rotate(6 482 740)' }, rect(438, 724, 90, 30, { rx: 4, fill: '#c88148', ...ol(3) }),
    circle(456, 739, 5, { fill: '#e8b070', ...ol(2) }), circle(510, 739, 5, { fill: '#e8b070', ...ol(2) }));
  // hand on the knee
  out += cut([676, 700, 696, 698, 702, 716, 692, 730, 676, 726], '#b5694a', 2.5);
  // head: hair, the edge of the face in shadow, and the hat
  out += cut([546, 588, 560, 574, 620, 572, 632, 590, 630, 612, 616, 626, 596, 620, 560, 616], '#221820', 2.5);
  out += cut([606, 586, 628, 584, 634, 602, 628, 612, 618, 626, 606, 614], '#8a5040', 2);
  out += poly([614, 608, 630, 606, 620, 628, 610, 620], { fill: '#221820' });
  out += blob([522, 560, 540, 552, 600, 556, 650, 556, 668, 566, 660, 578, 610, 584, 560, 582, 528, 574], '#984b39');
  out += blob([558, 558, 562, 530, 580, 518, 604, 524, 622, 520, 632, 536, 634, 560, 600, 566], '#8a4436');
  out += poly([600, 526, 622, 522, 632, 538, 634, 558, 612, 562, 616, 540], { fill: '#703b36' });
  out += ink('M560 556C584 564 612 564 634 558', 5, '#5a2c2a') + ink('M528 572C560 580 620 582 660 576', 2.5);
  return out;
}

/** The hobbled horse grazing on the right of the fire. */
function horse(): string {
  const C = '#9a4b35', LIT = '#b05a3c', DARK = '#6a3430', FAR = '#4a2c3c', SOCK = '#f4e6cf', HOOF = '#3a2630';
  let out = '';
  out += flat([1120, 792, 1250, 780, 1460, 778, 1520, 790, 1400, 806, 1200, 808], '#3f2c50', 0.85);
  // far legs
  out += cut([1222, 640, 1252, 640, 1254, 710, 1250, 770, 1256, 786, 1226, 790, 1230, 760, 1226, 700], FAR);
  out += poly([1229, 736, 1252, 734, 1254, 772, 1230, 776], { fill: '#cfc0c0' }) + cut([1224, 776, 1256, 774, 1260, 792, 1222, 794], HOOF, 2);
  out += cut([1346, 640, 1386, 640, 1380, 700, 1368, 742, 1372, 772, 1346, 776, 1348, 742, 1352, 700], FAR);
  out += cut([1342, 770, 1374, 768, 1378, 784, 1340, 786], HOOF, 2);
  // tail
  out += blob([1440, 540, 1462, 552, 1476, 600, 1486, 660, 1482, 716, 1466, 744, 1456, 700, 1446, 730, 1440, 660, 1436, 600], DARK);
  out += ink('M1456 570C1468 620 1470 670 1462 720M1446 600C1452 640 1452 680 1448 710', 2.5);
  // body
  out += blob([1236, 548, 1280, 530, 1330, 520, 1390, 518, 1436, 532, 1458, 570, 1462, 620, 1452, 662, 1410, 660, 1380, 642, 1310, 648, 1262, 640, 1226, 626, 1212, 590], C);
  out += flat([1262, 546, 1330, 528, 1392, 526, 1430, 540, 1400, 552, 1330, 548, 1280, 566], LIT);
  out += flat([1226, 626, 1262, 640, 1310, 648, 1380, 642, 1410, 660, 1452, 662, 1458, 620, 1420, 634, 1360, 624, 1290, 628, 1240, 610], DARK);
  out += ink('M1296 560C1290 590 1292 610 1300 628M1410 560C1424 580 1428 610 1420 634', 2.5);
  // near hind leg
  out += cut([1408, 630, 1460, 620, 1458, 664, 1440, 700, 1436, 740, 1440, 776, 1410, 780, 1410, 742, 1412, 700, 1398, 668], C);
  out += cut([1410, 724, 1436, 722, 1440, 776, 1410, 780], SOCK, 2.5) + cut([1404, 774, 1442, 772, 1446, 790, 1400, 792], HOOF, 2);
  // near foreleg
  out += cut([1262, 624, 1304, 630, 1298, 690, 1300, 740, 1306, 780, 1278, 784, 1276, 740, 1268, 690], C);
  out += cut([1276, 716, 1300, 714, 1306, 780, 1278, 784], SOCK, 2.5) + cut([1272, 778, 1308, 776, 1312, 794, 1268, 796], HOOF, 2);
  // hobble strap between the forefeet
  out += cut([1226, 752, 1304, 748, 1306, 764, 1228, 768], '#b0603c', 2.5) + rect(1232, 753, 10, 13, { fill: '#e0a060', ...ol(1.5) })
    + rect(1288, 750, 10, 13, { fill: '#e0a060', ...ol(1.5) }) + ink('M1306 756L1350 752', 3);
  // neck reaching down, and the head
  out += blob([1250, 530, 1214, 548, 1182, 590, 1160, 640, 1146, 668, 1170, 692, 1198, 708, 1218, 672, 1236, 644, 1264, 636, 1290, 600, 1286, 550], C);
  out += flat([1198, 708, 1218, 672, 1236, 644, 1264, 636, 1240, 628, 1214, 650, 1196, 690], DARK);
  out += cut([1140, 678, 1176, 672, 1190, 700, 1186, 740, 1172, 780, 1160, 796, 1140, 798, 1130, 784, 1128, 740, 1124, 700], C);
  out += poly([1132, 712, 1144, 704, 1146, 780, 1140, 794, 1132, 782], { fill: SOCK });
  out += cut([1118, 668, 1110, 692, 1132, 698, 1140, 680], C, 2.5) + cut([1150, 660, 1146, 684, 1166, 686, 1170, 672], DARK, 2.5);
  out += circle(1160, 730, 4, { fill: OUT }) + ink('M1132 792L1140 794', 3);
  // halter
  out += ink('M1130 760L1174 752M1150 690L1178 742L1174 752L1168 786M1150 690L1134 700', 4, '#b0603c')
    + circle(1175, 750, 4.5, { fill: '#e0a060', ...ol(1.5) });
  // mane falling down the neck
  out += blob([1254, 528, 1218, 540, 1186, 572, 1164, 618, 1150, 656, 1142, 700, 1164, 672, 1184, 640, 1204, 606, 1226, 580, 1250, 560], '#a8553a', 2.5);
  out += ink('M1236 546C1212 574 1194 610 1182 640M1216 552C1196 580 1178 620 1166 660M1196 572C1178 600 1166 634 1156 676', 2);
  out += grassTuft(1150, 800, 26, 2) + grassTuft(1184, 796, 20, 3);
  return out;
}

/** The bedroll lying on its ground cloth. */
function bedroll(): string {
  let out = '';
  out += cut([760, 966, 800, 942, 940, 932, 1236, 962, 1210, 986, 1050, 1002, 900, 992, 792, 978], '#c9694d', 2.5);
  out += poly([792, 978, 900, 992, 1050, 1002, 1210, 986, 1190, 998, 1050, 1012, 900, 1002], { fill: '#7c4050' });
  out += flat([940, 972, 1000, 978, 1200, 952, 1216, 962, 1010, 990], '#7c4050', 0.9);
  out += cut([964, 896, 1168, 868, 1192, 876, 1202, 906, 1198, 940, 1180, 950, 976, 976], '#d8895b');
  out += poly([970, 946, 1200, 916, 1198, 940, 1180, 950, 976, 976], { fill: '#be765b' })
    + poly([964, 900, 1168, 872, 1186, 878, 980, 908], { fill: '#eaa06a' });
  // straps and buckles
  for (const x of [1040, 1142]) {
    const dy = (x - 964) * -0.137;
    out += cut([x - 9, 898 + dy, x + 9, 896 + dy, x + 17, 964 + dy * 0.6 + 8, x - 1, 968 + dy * 0.6 + 8], '#6a3a34', 2.5);
    out += rect(x + 1, 944 + dy * 0.7, 14, 13, { fill: '#d9a05c', ...ol(2) });
  }
  // rolled end
  out += ellipse(970, 936, 33, 40, { fill: '#e09a66', ...ol(3), transform: 'rotate(-8 970 936)' });
  out += ink('M970 936m-20 0a20 25 0 1 0 40 0a20 25 0 1 0 -40 0M970 936m-9 0a9 12 0 1 0 18 0a9 12 0 1 0 -18 0', 2.5, '#8a4a3c');
  return out;
}

/** The saddle resting on the ground with its stirrup toward us. */
function saddle(): string {
  const A = '#97544b', B = '#6d3a3c', L = '#b86a52', BR = '#d9a05c';
  let out = '';
  out += flat([1190, 980, 1300, 996, 1460, 990, 1540, 964, 1500, 944, 1220, 950], '#3f2c50', 0.9);
  // skirts and the far fender
  out += blob([1206, 950, 1214, 900, 1246, 862, 1300, 846, 1420, 858, 1476, 880, 1508, 920, 1522, 960, 1460, 972, 1300, 984, 1230, 980], B);
  out += blob([1416, 872, 1470, 866, 1496, 900, 1516, 950, 1500, 966, 1470, 940, 1440, 900], A, 2.5);
  // saddlebag under the seat
  out += blob([1226, 900, 1290, 876, 1400, 884, 1406, 950, 1380, 976, 1260, 980, 1224, 950], '#7c4240');
  out += ink('M1232 916C1290 896 1350 898 1404 910', 2.5);
  // seat: pommel on the left, cantle on the right
  out += blob([1264, 868, 1272, 832, 1296, 812, 1330, 816, 1340, 840, 1370, 852, 1404, 846, 1424, 832, 1444, 846, 1440, 880, 1410, 904, 1340, 910, 1290, 900], A);
  out += flat([1284, 830, 1300, 818, 1326, 822, 1332, 844, 1366, 860, 1340, 866, 1300, 856], L);
  out += flat([1400, 852, 1424, 838, 1438, 850, 1434, 878, 1410, 898, 1416, 870], B);
  out += circle(1290, 872, 4, { fill: BR, ...ol(1.5) }) + circle(1428, 884, 4, { fill: BR, ...ol(1.5) });
  // near fender and straps
  out += cut([1300, 898, 1350, 902, 1340, 950, 1318, 990, 1280, 990, 1296, 950], A);
  out += cut([1356, 912, 1386, 912, 1380, 986, 1350, 992], '#7c4240', 2.5) + rect(1356, 910, 28, 16, { fill: BR, ...ol(2) });
  out += cut([1236, 906, 1262, 898, 1268, 940, 1244, 950], '#7c4240', 2.5) + rect(1240, 904, 22, 14, { fill: BR, ...ol(2) });
  // stirrup
  out += path('M1246 940L1290 934L1296 984L1232 992ZM1254 952L1282 948L1284 974L1246 980Z', { fill: BR, 'fill-rule': 'evenodd', ...ol(3) });
  out += rect(1258, 926, 22, 12, { fill: '#7c4240', ...ol(2) });
  return out;
}

/** Rocks, brush and grass nearest the camera. */
function foreground(): string {
  let out = '';
  const stone = (x: number, y: number, w: number, h: number, lit = '#9a5a56', dark = '#4a3350') =>
    cut([x, y, x + w * 0.12, y - h * 0.6, x + w * 0.4, y - h, x + w * 0.74, y - h * 0.86, x + w, y - h * 0.2, x + w * 0.96, y], dark, 2.5)
    + poly([x + w * 0.4, y - h, x + w * 0.74, y - h * 0.86, x + w, y - h * 0.2, x + w * 0.7, y - h * 0.3, x + w * 0.5, y - h * 0.66], { fill: lit });
  out += stone(120, 1000, 190, 74, '#b0625a') + stone(1290, 1090, 96, 42) + stone(1416, 1060, 150, 46, '#a05c56') + stone(590, 1084, 70, 22)
    + stone(680, 1040, 60, 24) + stone(1060, 1110, 80, 20) + stone(20, 960, 60, 26);
  // the large dark boulders bottom right
  out += cut([1540, 1140, 1570, 1080, 1640, 1020, 1720, 990, 1800, 1004, 1880, 1060, 1930, 1140], '#3a2d45');
  out += poly([1640, 1020, 1720, 990, 1800, 1004, 1880, 1060, 1800, 1050, 1730, 1024], { fill: '#7c4a56' });
  out += ink('M1640 1020L1700 1060L1730 1140', 2.5);
  // firelit grass
  const tufts: number[] = [1010, 772, 30, 1070, 772, 18, 490, 968, 40, 420, 980, 50, 550, 974, 30, 1440, 976, 36, 1496, 838, 44, 1530, 820, 30,
    20, 960, 90, 60, 950, 60, 1600, 1060, 70, 1530, 1130, 80, 1800, 1140, 110, 1870, 1130, 90, 196, 880, 24, 1420, 1076, 22, 590, 1016, 26, 1516, 886, 24];
  for (let i = 0; i < tufts.length; i += 3) out += grassTuft(tufts[i]!, tufts[i + 1]!, tufts[i + 2]!, i);
  // unlit brush in the corners
  const dark = (x: number, y: number, h: number, seed: number) => tuft(x, y, h, '#2f2440', seed, 9) + tuft(x + h * 0.3, y, h * 0.8, '#3d2e50', seed + 9, 7);
  out += dark(40, 900, 110, 1) + dark(110, 930, 90, 2) + dark(-10, 1000, 100, 3) + dark(1940, 1090, 150, 4) + dark(1880, 1140, 120, 5)
    + dark(1990, 1140, 170, 6) + dark(1500, 900, 50, 7) + dark(600, 1036, 50, 8) + dark(170, 1140, 60, 9) + dark(1520, 700, 40, 10);
  return out;
}

// ---- interface ----

const TAN = '#b99a72', TAN_D = '#8c7052', GREY = '#8d8078';
const io = (w = 2.2) => ({ stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }) as const;

/** The small item drawings of the saddlebag list, each centred on x,y. */
const ICONS: Record<string, (x: number, y: number) => string> = {
  revolver: (x, y) => g({ transform: `translate(${n(x)} ${n(y)}) rotate(-8)` },
    rect(-4, -13, 44, 8, { fill: GREY, ...io() }), rect(-4, -5, 30, 4, { fill: GREY, ...io(1.5) }),
    rect(-20, -15, 18, 17, { rx: 3, fill: '#a3968c', ...io() }), line(-14, -15, -14, 2, io(1.2)), line(-8, -15, -8, 2, io(1.2)),
    path('M-22 -12L-34 -8C-40 0 -42 12 -40 22L-28 24C-28 14 -24 6 -16 2L-6 2L-6 -4L-22 -4Z', { fill: TAN_D, ...io() }),
    path('M-16 2C-16 10 -8 12 -4 6', { fill: 'none', ...io(1.8) }), path('M-28 -16L-22 -20L-18 -15', { fill: GREY, ...io(1.6) }),
    rect(36, -17, 3, 4, { fill: INK })),
  rifle: (x, y) => g({ transform: `translate(${n(x)} ${n(y)}) rotate(-12)` },
    path('M-58 2L-26 -6L-22 4L-54 18Z', { fill: TAN_D, ...io() }), rect(-26, -8, 34, 10, { fill: GREY, ...io() }),
    rect(8, -7, 52, 4, { fill: GREY, ...io(1.6) }), rect(8, -3, 40, 5, { fill: TAN_D, ...io(1.6) }),
    path('M-18 2C-18 12 -4 12 -2 2', { fill: 'none', ...io(1.8) }), line(-10, 2, -8, 7, io(1.6)), rect(56, -10, 3, 4, { fill: INK })),
  rope: (x, y) => g({ transform: `translate(${n(x)} ${n(y)}) rotate(-10)` },
    ...[0, 1, 2].map((i) => ellipse(0, 0, 40 - i * 7, 21 - i * 5, { fill: 'none', stroke: INK, 'stroke-width': 7 })),
    ...[0, 1, 2].map((i) => ellipse(0, 0, 40 - i * 7, 21 - i * 5, { fill: 'none', stroke: TAN, 'stroke-width': 3.6 })),
    path('M34 12C40 20 44 22 50 20', { fill: 'none', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }),
    path('M34 12C40 20 44 22 50 20', { fill: 'none', stroke: TAN, 'stroke-width': 3.6, 'stroke-linecap': 'round' }),
    circle(51, 20, 4, { fill: TAN, ...io(1.6) }), path('M-42 4L-48 8', { fill: 'none', ...io(3) })),
  canteen: (x, y) => rect(x - 8, y - 34, 16, 12, { fill: PAPER_LIGHT, ...io() }) + rect(x - 10, y - 38, 20, 6, { rx: 2, fill: TAN, ...io(1.8) })
    + path(`M${n(x - 10)} ${n(y - 22)}C${n(x - 28)} ${n(y - 16)} ${n(x - 27)} ${n(y + 6)} ${n(x - 26)} ${n(y + 18)}C${n(x - 26)} ${n(y + 28)} ${n(x - 18)} ${n(y + 30)} ${n(x)} ${n(y + 30)}C${n(x + 18)} ${n(y + 30)} ${n(x + 26)} ${n(y + 28)} ${n(x + 26)} ${n(y + 18)}C${n(x + 27)} ${n(y + 6)} ${n(x + 28)} ${n(y - 16)} ${n(x + 10)} ${n(y - 22)}Z`, { fill: PAPER_LIGHT, ...io() })
    + path(`M${n(x - 24.5)} ${n(y + 6)}L${n(x + 24.5)} ${n(y + 6)}L${n(x + 24.5)} ${n(y + 18)}C${n(x + 24)} ${n(y + 27)} ${n(x + 16)} ${n(y + 28)} ${n(x)} ${n(y + 28)}C${n(x - 16)} ${n(y + 28)} ${n(x - 24)} ${n(y + 27)} ${n(x - 24.5)} ${n(y + 18)}Z`, { fill: '#a7d8be' })
    + line(x - 24, y + 6, x + 24, y + 6, { stroke: '#5fae96', 'stroke-width': 1.6 }),
  coffee: (x, y) => path(`M${n(x + 14)} ${n(y - 2)}C${n(x + 30)} ${n(y - 4)} ${n(x + 30)} ${n(y + 18)} ${n(x + 13)} ${n(y + 16)}`, { fill: 'none', ...io(4.5) })
    + path(`M${n(x + 14)} ${n(y - 2)}C${n(x + 30)} ${n(y - 4)} ${n(x + 30)} ${n(y + 18)} ${n(x + 13)} ${n(y + 16)}`, { fill: 'none', stroke: PAPER_LIGHT, 'stroke-width': 1.4 })
    + path(`M${n(x - 20)} ${n(y - 8)}L${n(x + 16)} ${n(y - 8)}L${n(x + 14)} ${n(y + 24)}C${n(x + 8)} ${n(y + 29)} ${n(x - 12)} ${n(y + 29)} ${n(x - 18)} ${n(y + 24)}Z`, { fill: PAPER_LIGHT, ...io() })
    + ellipse(x - 2, y - 8, 18, 4, { fill: '#6a4a3a', ...io(1.8) })
    + [-10, -2, 6].map((dx) => path(`M${n(x + dx)} ${n(y - 16)}c-4 -4 4 -6 0 -10c-3 -3 2 -5 0 -8`, { fill: 'none', ...io(1.8) })).join(''),
  jerky: (x, y) => g({ transform: `translate(${n(x)} ${n(y)})` },
    path('M-44 2L-34 -8L-14 -12L4 -22L12 -14L6 -4L-14 4L-30 12L-40 12Z', { fill: '#6e4a3a', ...io() }),
    path('M-8 16L2 6L24 0L40 -6L46 2L40 12L20 18L4 26L-4 26Z', { fill: '#7a5440', ...io() }),
    path('M-34 4L-16 -4M-10 -8L2 -14M2 16L20 10M26 6L38 2', { fill: 'none', ...io(1.4) })),
  hides: (x, y) => g({ transform: `translate(${n(x)} ${n(y)})` },
    path('M-36 -28L-22 -22L-8 -26L0 -22L10 -26L24 -22L36 -28L40 -18L32 -8L34 8L42 20L36 30L22 24L8 28L0 24L-10 28L-22 24L-36 30L-42 20L-32 8L-34 -8L-42 -18Z', { fill: '#b9a488', ...io() }),
    line(0, -18, 0, 20, { stroke: INK, 'stroke-width': 1.2, opacity: 0.6 }),
    ...[[-34, -20], [34, -20], [-34, 22], [34, 22]].map(([dx, dy]) => circle(dx!, dy!, 2, { fill: INK }))),
  oats: (x, y) => g({ transform: `translate(${n(x)} ${n(y)})` },
    path('M-20 -24C-34 -10 -40 10 -36 30C-20 38 20 38 36 30C40 10 34 -10 20 -24Z', { fill: '#d9c4a0', ...io() }),
    path('M-36 30C-44 28 -40 20 -34 20M36 30C44 28 40 20 34 20', { fill: '#d9c4a0', ...io() }),
    path('M-22 -24C-26 -36 -12 -40 0 -36C12 -40 26 -36 22 -24C10 -20 -10 -20 -22 -24Z', { fill: '#efe0c0', ...io() }),
    path('M-20 -24C-8 -19 8 -19 20 -24', { fill: 'none', ...io(3) }),
    path('M0 24L0 -6M0 16L-8 8M0 16L8 8M0 8L-8 0M0 8L8 0M0 0L-7 -8M0 0L7 -8', { fill: 'none', stroke: TAN_D, 'stroke-width': 2.4, 'stroke-linecap': 'round' })),
};

/** The satchel beside the panel title. */
function satchel(x: number, y: number): string {
  return g({ transform: `translate(${n(x)} ${n(y)})` },
    path('M22 -18C30 -30 40 -22 38 4', { fill: 'none', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' }),
    path('M22 -18C30 -30 40 -22 38 4', { fill: 'none', stroke: '#6a4a36', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    path('M-34 -8L28 -14L34 24L-30 30Z', { fill: '#a87c4e', ...io(2.6) }),
    path('M-36 -22L26 -28L32 -6C20 6 -16 10 -36 2Z', { fill: '#c69862', ...io(2.6) }),
    rect(-22, -8, 9, 16, { fill: '#6a4a36', ...io(1.8), transform: 'rotate(-5)' }), rect(8, -10, 9, 16, { fill: '#6a4a36', ...io(1.8), transform: 'rotate(-5)' }),
    path('M-36 -22C-30 -34 16 -38 26 -28', { fill: 'none', ...io(2.6) }));
}

const ITEMS: { icon: string; name: string; note?: string; weight: string }[] = [
  { icon: 'revolver', name: 'REVOLVER', weight: '2.5 lb' },
  { icon: 'rifle', name: 'RIFLE', weight: '8.0 lb' },
  { icon: 'rope', name: 'ROPE', weight: '1.5 lb' },
  { icon: 'canteen', name: 'CANTEEN', note: '3 / 4 full', weight: '0.8 lb' },
  { icon: 'coffee', name: 'COFFEE', weight: '0.5 lb' },
  { icon: 'jerky', name: 'JERKY ×4', weight: '0.8 lb' },
  { icon: 'hides', name: 'HIDES ×2', weight: '4.0 lb' },
  { icon: 'oats', name: 'OATS', weight: '3.0 lb' },
];
/** Where each row of the list ends, top to bottom. */
const ROWS = [313, 383, 458, 532, 617, 692, 767, 842, 935];

/** The saddlebags panel on the right: weight bar and the list of what is carried. */
function saddlebags(): string {
  const x = 1540, y = 145, w = 445, h = 810;
  let out = paper(x, y, w, h, { seed: 21, rough: 2.2, notch: 9 });
  out += satchel(1618, 192);
  out += text('SADDLEBAGS', 1683, 203, 35, { maxWidth: 236 });
  out += rule(1662, 1950, 215, { width: 1.5, opacity: 0.7 });
  out += text('Saddlebags', 1646, 252, 19, { face: 'italicBold', weight: 17 }) + text('18 / 24 lb', 1792, 252, 20, { face: 'italicBold', weight: 19 });
  // weight bar
  const bx = 1580, by = 268, bw = 370, bh = 24, full = 290;
  out += rect(bx, by, bw, bh, { fill: PAPER_LIGHT, stroke: INK, 'stroke-width': 2.5 }) + rect(bx + 1.5, by + 1.5, full, bh - 3, { fill: '#3bcfc1' });
  for (const sx of [1634, 1688, 1752, 1808]) out += line(sx, by + 2, sx, by + bh - 2, { stroke: '#2ba79c', 'stroke-width': 1.5 });
  // the list
  const lx = 1557, rx = 1973, top = ROWS[0]!, bottom = ROWS[ROWS.length - 1]!;
  out += rect(lx, top, rx - lx, bottom - top, { fill: 'none', stroke: INK, 'stroke-width': 2 });
  out += path(`M${lx + 10} ${top + 5}L${rx - 10} ${top + 5}M${lx + 10} ${bottom - 5}L${rx - 10} ${bottom - 5}M${lx + 5} ${top + 10}L${lx + 5} ${bottom - 10}M${rx - 5} ${top + 10}L${rx - 5} ${bottom - 10}`
    + `M${lx + 5} ${top + 10}L${lx + 10} ${top + 5}M${rx - 5} ${top + 10}L${rx - 10} ${top + 5}M${lx + 5} ${bottom - 10}L${lx + 10} ${bottom - 5}M${rx - 5} ${bottom - 10}L${rx - 10} ${bottom - 5}`,
    { fill: 'none', stroke: INK, 'stroke-width': 1, opacity: 0.7 });
  out += line(1873, top, 1873, bottom, { stroke: INK, 'stroke-width': 1.5 });
  ITEMS.forEach((it, i) => {
    const y0 = ROWS[i]!, y1 = ROWS[i + 1]!, cy = (y0 + y1) / 2;
    if (i > 0) out += line(lx, y0, rx, y0, { stroke: INK, 'stroke-width': 1.5 });
    out += ICONS[it.icon]!(1622, cy + (it.icon === 'oats' ? 2 : 0));
    const nx = it.name === 'REVOLVER' ? 1698 : 1705;
    if (it.note) {
      out += text(it.name, nx, cy - 4, 20) + text(it.note, nx, cy + 22, 14, { face: 'italicBold', weight: 17 });
    } else out += text(it.name, nx, cy + 10, 20);
    out += text(it.weight, 1925, cy + 9, 18, { face: 'italicBold', weight: 19, anchor: 'middle' });
  });
  return out;
}

/** The horse's state at camp, bottom left. */
function horseCard(): string {
  const x = 15, y = 1000;
  let out = paper(x, y, 525, 103, { seed: 9, inner: 5 });
  out += horseHead(64, 1050, 1.1, '#3a2a2c');
  out += text('HORSE', 118, 1032, 20);
  const chip = (cx: number, cw: number, label: string) =>
    rect(cx, 1045, cw, 38, { rx: 8, fill: '#a5dcc0' }) + text(label, cx + cw / 2, 1071, 15, { face: 'italicBold', weight: 17, anchor: 'middle', fill: '#1f3a30' });
  out += chip(115, 68, 'Fed') + circle(198, 1064, 4, { fill: INK }) + chip(213, 110, 'Watered') + circle(339, 1064, 4, { fill: INK })
    + chip(355, 170, 'Bond: Trusting');
  return out;
}

/** The button that ends the night. */
function restButton(): string {
  let out = paper(775, 1032, 450, 73, { seed: 13, inner: 6, notch: 9 });
  // rising sun
  const cx = 840, cy = 1081;
  out += path(`M${cx - 17} ${cy}A17 17 0 0 1 ${cx + 17} ${cy}Z`, { fill: INK }) + line(cx - 30, cy, cx + 30, cy, { stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1 + (i + 0.5) / 5);
    out += line(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, cx + Math.cos(a) * 31, cy + Math.sin(a) * 31, { stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' });
  }
  out += text('REST UNTIL DAWN', 890, 1082, 28, { maxWidth: 296 });
  return out;
}

/** A tent, the mark of the camp card. */
function tentIcon(x: number, y: number): string {
  return path(`M${n(x)} ${n(y - 17)}L${n(x - 20)} ${n(y + 14)}L${n(x + 20)} ${n(y + 14)}Z`, { fill: PAPER_LIGHT, ...io(3) })
    + path(`M${n(x - 5)} ${n(y - 24)}L${n(x)} ${n(y - 17)}L${n(x + 5)} ${n(y - 24)}M${n(x)} ${n(y - 6)}L${n(x - 7)} ${n(y + 14)}M${n(x)} ${n(y - 6)}L${n(x + 7)} ${n(y + 14)}M${n(x - 26)} ${n(y + 14)}L${n(x + 26)} ${n(y + 14)}`, { fill: 'none', ...io(2.6) });
}

/** The camp without any interface. */
export function campScene(): string {
  return sky() + land() + ground() + leftSide() + bigTree() + horse() + fire() + bedroll() + saddle() + cowboy() + foreground();
}

export function render(): string {
  return svgDoc([
    campScene(),
    logoPlaque(),
    compass(),
    objectiveCard('CAMP AT NIGHT', 'Camp in the high desert.', { icon: tentIcon(1693, 52), titleSize: 26 }),
    saddlebags(),
    horseCard(),
    restButton(),
  ]);
}
