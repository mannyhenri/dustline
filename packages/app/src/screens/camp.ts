// Camp at night: the saddlebags, the horse's needs and the rest button around a campfire.
// Design: Same-art-direction-as-the-reference-exac6.png
import {
  INK, PAPER_LIGHT, circle, compass, dPoly, dSmooth, ellipse, g, horseHead, line, logoPlaque, n, objectiveCard, paper, path,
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

/** A solid ink mark with corners. */
const wedgeInk = (p: number[]) => poly(p, { fill: OUT });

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

/** A puffy scalloped cloud outline around an ellipse, as a path. */
function puff(cx: number, cy: number, rx: number, ry: number, seed: number, rot = 0, lobes = 9): string {
  const r = rng(seed * 131 + 17);
  const c = Math.cos(rot), s = Math.sin(rot);
  const pts: [number, number][] = [];
  for (let i = 0; i < lobes; i++) {
    const a = ((i + r() * 0.5) / lobes) * Math.PI * 2;
    const k = 0.72 + r() * 0.4;
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  let d = `M${n(pts[0]![0])} ${n(pts[0]![1])}`;
  for (let i = 0; i < lobes; i++) {
    const [x0, y0] = pts[i]!, [x1, y1] = pts[(i + 1) % lobes]!;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const bulge = 0.45 + r() * 0.35;
    d += `Q${n(mx + (mx - cx) * bulge)} ${n(my + (my - cy) * bulge)} ${n(x1)} ${n(y1)}`;
  }
  return d + 'Z';
}

/** Sky bands, the Milky Way, stars, the moon and the clouds. */
function sky(): string {
  let out = '';
  const bands: [number, string][] = [[0, '#2f2661'], [70, '#33296b'], [170, '#372c74'], [270, '#3c307e'], [350, '#433588'], [410, '#4c3e96'], [446, '#6f6fc8']];
  bands.forEach(([y, fill], i) => { out += rect(0, y, 2000, (bands[i + 1]?.[0] ?? 720) - y + 1, { fill }); });
  // the Milky Way runs from above the fire up to the top right
  // its centre line bends: steep above the fire, shallower toward the top right
  const ax = 590, ay = 392, mx = 980, my = 205, bx = 1580, by = 15;
  const at = (t: number, off: number): [number, number, number] => {
    const u = 1 - t;
    const dx = 2 * u * (mx - ax) + 2 * t * (bx - mx), dy = 2 * u * (my - ay) + 2 * t * (by - my);
    const a = Math.atan2(dy, dx);
    return [u * u * ax + 2 * u * t * mx + t * t * bx - Math.sin(a) * off, u * u * ay + 2 * u * t * my + t * t * by + Math.cos(a) * off, a];
  };
  const rot = Math.atan2(my - ay, mx - ax);
  const r = rng(77);
  const layer = (count: number, spread: number, rx: number, ry: number, fill: string, seed: number, t0 = 0, t1 = 1, opacity = 1) => {
    let o = '';
    for (let i = 0; i < count; i++) {
      const t = t0 + ((t1 - t0) * (i + r() * 0.7)) / count;
      const off = (r() - 0.5) * spread;
      const [cx, cy, a] = at(t, off);
      const k = 0.6 + r() * 0.7;
      o += path(puff(cx, cy, rx * k, ry * k, seed + i, a), { fill, opacity });
    }
    return o;
  };
  out += layer(13, 80, 80, 42, '#46369a', 100, 0.0, 1.02);
  out += layer(15, 60, 68, 36, '#5a44a8', 200, 0.04, 1.02);
  out += layer(15, 44, 56, 25, '#7357b3', 300, 0.1, 1);
  out += layer(10, 30, 46, 16, '#9477c6', 400, 0.24, 0.9);
  out += layer(6, 18, 34, 10, '#b596dc', 500, 0.34, 0.8);
  // it broadens toward the top right, and a fainter arm runs beneath it on the left
  out += layer(5, 60, 70, 34, '#5a44a8', 700, 0.7, 1.02) + layer(4, 40, 52, 22, '#7357b3', 800, 0.72, 1)
    + path(puff(890, 328, 62, 24, 901, rot), { fill: '#5a44a8' }) + path(puff(800, 366, 64, 22, 902, rot), { fill: '#5a44a8' })
    + path(puff(960, 290, 40, 16, 903, rot), { fill: '#5a44a8' });
  // dark rifts through its middle
  out += layer(5, 36, 46, 11, '#3c307e', 600, 0.3, 0.95, 0.7);
  // stars: a thin scatter everywhere, thick along the Milky Way
  const s = rng(4242);
  for (let i = 0; i < 330; i++) {
    const x = s() * 2000, y = s() * 430, rr = 1.1 + s() * s() * 2.6;
    out += circle(x, y, rr, { fill: '#f7ecd0', opacity: 0.6 + s() * 0.4 });
  }
  for (let i = 0; i < 620; i++) {
    const t = 0.0 + s() * 0.98;
    const off = (s() + s() + s() - 1.5) * 150;
    const [x, y] = at(t, off);
    if (y > 432) continue;
    out += circle(x, y, 0.8 + s() * s() * 2.3, { fill: s() > 0.2 ? '#fbf1dc' : '#d9c2f2', opacity: 0.65 + s() * 0.35 });
  }
  // bright clusters where the band is thickest
  const knots: [number, number, number][] = [[0.18, -10, 9], [0.3, 14, 12], [0.4, -6, 14], [0.5, 8, 12], [0.6, -12, 13], [0.7, 6, 10], [0.82, -4, 9]];
  for (const [t, off, count] of knots) {
    const [kx, ky] = at(t, off);
    for (let i = 0; i < count; i++) {
      const a = s() * Math.PI * 2, d = s() * s() * 34;
      out += circle(kx + Math.cos(a) * d * 1.5, ky + Math.sin(a) * d, i < 2 ? 3 + s() : 1.2 + s() * 1.4, { fill: '#fdf4de' });
    }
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
  // the pale band of sky low on the horizon, either side of the mesa
  out += path(dSmooth([890, 440, 960, 432, 1040, 430, 1110, 436]) + 'L1110 480L890 480Z', { fill: '#6668c1' })
    + poly([1436, 372, 1560, 366, 1560, 440, 1436, 440], { fill: '#6668c1' });
  // far flat-topped ranges against the pale band
  out += poly([-10, 470, 200, 462, 420, 468, 640, 458, 836, 462, 850, 454, 1000, 454, 1016, 466, 1200, 470, 1500, 452, 1800, 440, 2010, 446, 2010, 560, -10, 560], { fill: '#5d5cb6' });
  out += poly([-10, 500, 180, 486, 420, 492, 700, 482, 980, 490, 1100, 500, 2010, 500, 2010, 600, -10, 600], { fill: '#5352a8' });
  // the mesa: a cap, a ledge, fluted cliffs and a talus apron stepping down to the left
  const BODY = '#403680', LIT = '#cf6f6c', LOW = '#b0637b', DUSK = '#8e5785';
  out += poly([920, 504, 960, 498, 1020, 484, 1060, 462, 1080, 448, 1105, 438, 1118, 420, 1132, 395, 1134, 372, 1140, 356, 1172, 352, 1172, 340, 1176, 336, 1290, 332, 1348, 338,
    1352, 346, 1425, 348, 1432, 372, 1440, 395, 1448, 400, 1480, 408, 1484, 398, 1500, 398, 1508, 420, 1530, 432, 1560, 440, 1560, 560, 900, 560], { fill: BODY });
  // cap blocks and the thin lit rim of the ledge
  out += poly([1174, 339, 1215, 337, 1214, 354, 1172, 354], { fill: LIT }) + poly([1226, 338, 1263, 336, 1262, 353, 1224, 354], { fill: LIT })
    + poly([1269, 337, 1288, 335, 1348, 338, 1348, 341, 1288, 340, 1287, 351, 1268, 352], { fill: LIT })
    + poly([1141, 356, 1300, 352, 1424, 349, 1425, 353, 1300, 357, 1141, 361], { fill: DUSK })
    + poly([1141, 356, 1290, 352, 1290, 357, 1141, 361], { fill: LOW });
  // fluted cliff faces: bright above, duskier toward the apron
  const faces: number[][] = [
    [1143, 361, 1161, 361, 1157, 400, 1130, 400], [1170, 361, 1198, 360, 1193, 400, 1164, 400],
    [1213, 359, 1258, 358, 1255, 402, 1207, 402], [1264, 358, 1290, 357, 1288, 402, 1262, 402],
  ];
  for (const q of faces) out += poly(q, { fill: LIT });
  out += poly([1130, 400, 1193, 400, 1198, 410, 1207, 402, 1288, 402, 1286, 422, 1276, 441, 1104, 441, 1117, 422], { fill: '#bb6878' });
  // dark slits between the flutes
  out += poly([1161, 361, 1170, 361, 1164, 400, 1152, 428, 1142, 432, 1157, 400], { fill: BODY })
    + poly([1198, 360, 1213, 359, 1207, 402, 1202, 428, 1186, 434, 1198, 410, 1193, 400], { fill: BODY })
    + poly([1258, 358, 1264, 358, 1262, 402, 1256, 428, 1250, 424, 1255, 402], { fill: BODY })
    + poly([1176, 400, 1181, 400, 1172, 426, 1164, 430], { fill: BODY }) + poly([1236, 404, 1242, 404, 1232, 432, 1224, 434], { fill: BODY })
    + poly([1128, 410, 1134, 404, 1124, 430, 1116, 434], { fill: BODY })
    + poly([1150, 366, 1153, 366, 1150, 384, 1147, 384], { fill: LOW }) + poly([1238, 362, 1242, 362, 1241, 372], { fill: BODY }) + poly([1216, 338, 1225, 338, 1223, 354, 1215, 354], { fill: BODY }) + poly([1196, 340, 1199, 340, 1198, 350], { fill: BODY });
  // thin lit streaks on the shadowed right half
  out += poly([1308, 358, 1319, 358, 1318, 402, 1314, 392], { fill: DUSK }) + poly([1399, 360, 1406, 360, 1411, 412, 1405, 400], { fill: DUSK })
    + poly([1352, 358, 1356, 358, 1355, 372], { fill: DUSK }) + poly([1290, 358, 1293, 358, 1292, 368], { fill: DUSK });
  // the dusk-lit shoulder at the foot of the shadowed half
  out += path(dSmooth([1271, 441, 1280, 424, 1300, 413, 1322, 418, 1345, 412, 1368, 424, 1380, 432, 1330, 438]) + 'Z', { fill: DUSK });
  // talus terrace: slanted lit slabs
  out += poly([1075, 451, 1100, 450, 1085, 470, 1060, 490, 1040, 491], { fill: '#8a5889' }) + poly([1105, 451, 1135, 449, 1115, 470, 1095, 485, 1080, 487], { fill: '#9a5f8b' })
    + poly([1160, 450, 1208, 447, 1190, 462, 1165, 480, 1135, 490, 1150, 468], { fill: '#9a5f8b' }) + poly([1270, 449, 1292, 446, 1262, 461], { fill: '#9a5f8b' })
    + poly([1170, 462, 1180, 460, 1160, 478, 1152, 480], { fill: BODY });
  out += poly([920, 501, 1000, 490, 1060, 482, 1130, 478, 1040, 496, 960, 503], { fill: '#a05c80' });
  // lilac dunes to the right and in front
  out += path(dSmooth([1300, 492, 1400, 470, 1450, 456, 1500, 458, 1560, 462, 1560, 480, 1440, 484, 1380, 492]) + 'Z', { fill: '#6f549b' })
    + path(dSmooth([1118, 512, 1300, 506, 1560, 500, 1560, 512, 1300, 520, 1180, 522]) + 'Z', { fill: '#70549b' })
    + path(dSmooth([920, 534, 1000, 522, 1100, 518, 1190, 526, 1080, 538, 960, 542]) + 'Z', { fill: '#8d587f' });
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

/** Foliage drawn as a core with lobed leaf sprigs standing up and out of it, the way the junipers are inked. */
function sprigs(cx: number, cy: number, rx: number, ry: number, seed: number, fill: string = TREE, size = 1): string {
  const r = rng(seed * 311 + 17);
  const count = Math.max(8, Math.round((rx + ry) / 4.2));
  let d = '';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    d += `${i ? 'L' : 'M'}${n(cx + Math.cos(a) * rx * 0.68)} ${n(cy + Math.sin(a) * ry * 0.68)}`;
  }
  d += 'Z';
  const LEAF = [0, -0.3, 0.26, -0.62, 0.36, -0.3, 0.6, -0.54, 0.68, -0.22, 1, 0, 0.68, 0.22, 0.6, 0.54, 0.36, 0.3, 0.26, 0.62, 0, 0.3];
  for (let i = 0; i < count; i++) {
    const a = ((i + r() * 0.7) / count) * Math.PI * 2;
    const k = 0.56 + r() * 0.22;
    const bx = cx + Math.cos(a) * rx * k, by = cy + Math.sin(a) * ry * k;
    // sprigs lean outward and upward; the ones underneath hang short
    let ux = Math.cos(a) * 0.8, uy = Math.sin(a) * 0.8 - 0.75;
    const m = Math.hypot(ux, uy) || 1;
    ux /= m; uy /= m;
    const len = (20 + r() * 11) * size * (Math.sin(a) > 0.5 ? 0.6 : 1), w = len * 0.78;
    const q: number[] = [];
    for (let j = 0; j < LEAF.length; j += 2) {
      const u = LEAF[j]! * len, v = LEAF[j + 1]! * w;
      q.push(bx + ux * u - uy * v, by + uy * u + ux * v);
    }
    d += dPoly(q, true);
  }
  return path(d, { fill, stroke: fill, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
}

/** A limb that tapers: centre points with a width at each, `x y w ...`. */
function limb(p: number[], fill: string = TREE): string {
  const left: number[] = [], right: number[] = [];
  const m = p.length / 3;
  for (let i = 0; i < m; i++) {
    const x = p[i * 3]!, y = p[i * 3 + 1]!, w = p[i * 3 + 2]! / 2;
    const ax = p[Math.max(0, i - 1) * 3]!, ay = p[Math.max(0, i - 1) * 3 + 1]!;
    const bx = p[Math.min(m - 1, i + 1) * 3]!, by = p[Math.min(m - 1, i + 1) * 3 + 1]!;
    const k = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / k, ny = (bx - ax) / k;
    left.push(x + nx * w, y + ny * w);
    right.unshift(x - nx * w, y - ny * w);
  }
  return path(dSmooth([...left, ...right], true), { fill });
}

/** The big juniper leaning in from the left edge. */
function bigTree(): string {
  let out = '';
  // trunk up to the fork
  out += path(dSmooth([-12, 730, -12, 660, 12, 630, 27, 560, 30, 520, 38, 480, 52, 440, 60, 400, 68, 366, 100, 334,
    122, 350, 114, 392, 108, 430, 106, 462, 112, 500, 134, 522, 106, 578, 86, 655, 76, 730], true), { fill: TREE });
  // firelight catching the bark in long slivers
  const BARK = '#74413e';
  out += poly([33, 512, 46, 524, 48, 600, 40, 676, 26, 720, 20, 690, 30, 610], { fill: BARK })
    + poly([58, 524, 72, 500, 82, 512, 70, 560, 62, 640, 52, 700, 50, 620], { fill: BARK })
    + poly([86, 536, 102, 520, 120, 528, 100, 572, 82, 640, 74, 690, 72, 600], { fill: BARK })
    + poly([2, 690, 14, 650, 20, 700, 10, 730, 0, 730], { fill: BARK })
    + poly([94, 400, 100, 392, 100, 420, 96, 436], { fill: BARK });
  out += path(dSmooth([62, 590, 70, 578, 80, 584, 76, 598, 66, 600], true), { fill: TREE });
  // limbs
  out += limb([100, 540, 34, 140, 502, 26, 189, 486, 22, 245, 466, 18, 272, 440, 15, 288, 412, 13, 320, 400, 11, 340, 385, 10, 340, 352, 8])
    + poly([112, 546, 150, 514, 210, 500, 238, 484, 214, 508, 160, 526, 124, 560], { fill: BARK })
    + limb([262, 452, 9, 290, 454, 7, 320, 452, 4]) + limb([296, 454, 5, 314, 464, 3]) + poly([245, 464, 266, 458, 268, 466, 248, 472], { fill: BARK })
    + limb([337, 395, 8, 360, 400, 6, 381, 416, 4]) + limb([282, 420, 9, 274, 404, 7, 276, 388, 5])
    + limb([96, 352, 34, 130, 336, 24, 160, 318, 18, 172, 290, 16, 168, 258, 14])
    + limb([150, 333, 12, 175, 338, 7, 193, 345, 3])
    + limb([170, 302, 12, 205, 305, 8, 240, 311, 6, 257, 316, 3]) + limb([236, 310, 5, 251, 300, 3]) + limb([240, 312, 5, 248, 329, 3])
    + limb([72, 368, 20, 50, 345, 16, 34, 320, 13, 30, 292, 12]) + limb([62, 396, 9, 38, 383, 8, 10, 371, 9, -6, 366, 9])
    + limb([8, 452, 18, 8, 402, 14, 12, 372, 10]) + limb([150, 492, 9, 164, 462, 7, 172, 440, 5]) + limb([196, 494, 5, 212, 488, 3]);
  // foliage: x, y, rx, ry
  const f: number[] = [
    20, 170, 22, 20, 55, 158, 18, 16, 30, 215, 30, 26, 40, 262, 36, 26, 62, 225, 22, 22, 28, 300, 30, 24, 14, 330, 16, 16, 70, 290, 20, 14,
    150, 165, 22, 18, 195, 152, 24, 18, 228, 172, 18, 16, 165, 200, 30, 22, 215, 205, 26, 20, 140, 228, 16, 14, 180, 238, 30, 16,
    228, 238, 20, 14, 262, 228, 16, 12, 280, 205, 14, 12, 130, 262, 22, 12, 215, 268, 22, 10,
    340, 262, 22, 16, 375, 250, 14, 18, 400, 270, 22, 16, 350, 292, 26, 14, 415, 300, 26, 16, 450, 290, 16, 12, 385, 318, 24, 10,
    360, 350, 20, 12, 400, 345, 22, 12, 435, 360, 16, 10, 380, 374, 20, 8, 302, 360, 14, 10, 280, 256, 18, 14,
    270, 392, 20, 14, 305, 400, 18, 10, 372, 420, 22, 8, 402, 428, 14, 6,
    150, 405, 18, 14, 185, 395, 20, 14, 215, 410, 18, 12, 170, 435, 22, 12, 215, 440, 18, 8, 140, 440, 12, 10, 6, 330, 10, 20,
  ];
  for (let i = 0; i < f.length; i += 4) out += sprigs(f[i]!, f[i + 1]!, f[i + 2]!, f[i + 3]!, 700 + i, TREE, 0.82);
  return out;
}

/** A dark conifer behind the boulder: tiers of sprigs narrowing to a point. `x,y` is the foot. */
function conifer(x: number, y: number, w: number, h: number, seed: number): string {
  const r = rng(seed * 13 + 5);
  let out = limb([x, y, w * 0.12, x + w * 0.04, y - h * 0.5, w * 0.08, x, y - h * 0.94, 3]);
  const tiers = Math.max(4, Math.round(h / 32));
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const half = w * 0.5 * (1 - t * 0.78);
    out += sprigs(x + (r() - 0.5) * w * 0.3, y - h * (0.22 + t * 0.7), half, h * 0.085 + 5, seed * 7 + i, TREE, 0.8);
  }
  return out;
}

/** The boulder on the left and the junipers behind it. */
function leftSide(): string {
  let out = conifer(186, 716, 92, 122, 61) + conifer(300, 722, 124, 190, 62) + conifer(364, 724, 50, 92, 63) + conifer(422, 728, 50, 112, 64)
    + conifer(122, 716, 50, 96, 65) + sprigs(250, 708, 60, 20, 66) + sprigs(400, 718, 60, 14, 67) + rect(96, 704, 360, 30, { fill: TREE });
  out += bush(700, 716, 70, 66) + bush(770, 720, 50, 67);
  // muted grass behind the boulder's shoulder
  out += tuft(352, 760, 44, '#6a4660', 9, 8) + sprigs(356, 762, 34, 8, 68, '#3a2946', 0.7);
  out += flat([10, 800, 120, 792, 300, 794, 380, 800, 300, 818, 60, 818], '#3f2c50', 0.7);
  // the boulder: one lit mass, a shadowed facet toward the tree, a half-lit flank
  out += cut([20, 758, 42, 722, 60, 700, 82, 680, 133, 664, 205, 672, 282, 696, 300, 712, 318, 750, 345, 794, 200, 802, 30, 802], '#d4795a');
  out += poly([20, 758, 60, 700, 82, 682, 100, 690, 70, 716, 76, 736, 36, 760, 44, 800, 30, 802], { fill: '#84535b' })
    + poly([82, 683, 100, 690, 72, 716, 76, 734, 40, 757, 30, 754, 62, 704], { fill: '#c16e56' });
  out += poly([100, 690, 140, 672, 150, 690, 168, 710, 160, 734, 148, 760, 170, 774, 176, 800, 44, 801, 36, 760, 76, 736, 70, 716], { fill: '#533953' });
  // cracks
  out += wedgeInk([168, 706, 192, 706, 172, 714, 166, 724]) + wedgeInk([224, 709, 250, 713, 250, 728, 242, 716])
    + wedgeInk([266, 711, 290, 718, 300, 746, 284, 734, 276, 760, 270, 778, 272, 740, 280, 722])
    + wedgeInk([222, 684, 240, 686, 228, 690]) + wedgeInk([204, 706, 212, 705, 208, 709]);
  out += ink('M82 681L133 665L142 674', 2);
  // grass and scrub at its foot
  out += sprigs(238, 790, 38, 10, 69, '#33243f', 0.9) + tuft(236, 800, 30, '#4a3352', 12, 7);
  out += grassTuft(110, 802, 74, 1) + grassTuft(84, 802, 48, 2) + grassTuft(352, 796, 20, 4);
  out += sprigs(40, 782, 36, 10, 70, '#3a2946', 0.8);
  return out;
}

const GRASS = ['#f19253', '#d9783f', '#fbb060'];
/** A tuft of firelit dry grass. */
const grassTuft = (x: number, y: number, h: number, seed: number) =>
  tuft(x, y, h, GRASS[seed % 3]!, seed, 8) + tuft(x + h * 0.2, y, h * 0.7, GRASS[(seed + 1) % 3]!, seed + 50, 6);

/** Tall dry grass: a fan of curved, tapering blades rising from one foot. */
function blades(x: number, y: number, h: number, seed: number, count = 9, fill?: string): string {
  const r = rng(seed * 71 + 9);
  let out = '';
  for (let i = 0; i < count; i++) {
    const lean = ((i + r() * 0.8) / count - 0.5) * 1.5;
    const len = h * (0.55 + r() * 0.45) * (1 - Math.abs(lean) * 0.3);
    const bx = x + lean * h * 0.22, w = h * 0.05 + 2;
    const tx = bx + Math.sin(lean) * len * 1.1, ty = y - Math.cos(lean) * len;
    const mx = bx + Math.sin(lean) * len * 0.3, my = y - len * 0.55;
    out += path(`M${n(bx - w)} ${n(y)}Q${n(mx - w)} ${n(my)} ${n(tx)} ${n(ty)}Q${n(mx + w)} ${n(my)} ${n(bx + w)} ${n(y)}Z`, { fill: fill ?? GRASS[(seed + i) % 3]! });
  }
  return out;
}

/** A closed outline that is smooth except at the listed point indexes, which stay sharp: flame tips and notches. */
function licks(p: number[], corners: number[]): string {
  const m = p.length / 2;
  let d = '';
  for (let c = 0; c < corners.length; c++) {
    const from = corners[c]!, to = corners[(c + 1) % corners.length]! + (c + 1 === corners.length ? m : 0);
    const run: number[] = [];
    for (let i = from; i <= to; i++) run.push(p[(i % m) * 2]!, p[(i % m) * 2 + 1]!);
    const seg = dSmooth(run);
    d += c ? seg.replace(/^M[^CLQ]*/, '') : seg;
  }
  return d + 'Z';
}

/** The campfire: a ring of stones, crossed logs and three tones of flame. */
function fire(): string {
  let out = '';
  const STONE = '#a85842', TOP = '#f39a56';
  out += ellipse(858, 866, 152, 18, { fill: '#5a3550', opacity: 0.6 });
  // back stones
  const stone = (p: number[], top: number[]) => cut(p, STONE, 2.4) + poly(top, { fill: TOP }) + cut(p, 'none', 2.4);
  out += stone([751, 826, 760, 810, 790, 806, 800, 822, 786, 832], [760, 811, 790, 807, 796, 816, 768, 820])
    + stone([902, 818, 922, 806, 946, 808, 956, 826, 930, 834], [922, 807, 946, 809, 950, 818, 926, 818]);
  // flames: red-orange, orange, pale yellow
  out += path(licks([774, 800, 762, 772, 763, 757, 770, 738, 784, 716, 797, 689, 794, 704, 806, 690, 812, 674, 816, 652, 838, 640, 866, 632, 884, 618, 883, 595,
    900, 612, 905, 634, 893, 656, 878, 678, 889, 706, 898, 690, 906, 672, 903, 700, 913, 702, 926, 734, 924, 758, 927, 767, 920, 790, 904, 812, 850, 826, 796, 818], [1, 5, 6, 13, 18, 20, 21, 22, 25]), { fill: '#fa6542' });
  out += path(licks([786, 808, 772, 786, 770, 772, 778, 758, 791, 744, 800, 746, 812, 728, 818, 744, 838, 730, 848, 716, 858, 704, 866, 724, 878, 748,
    892, 730, 899, 752, 908, 772, 904, 798, 884, 818, 846, 826, 806, 820], [2, 4, 6, 7, 10, 12, 13]), { fill: '#fb9148' });
  out += path(licks([805, 814, 790, 796, 791, 778, 802, 784, 806, 758, 823, 740, 836, 716, 843, 683, 850, 702, 860, 728, 858, 752, 844, 766, 839, 782,
    852, 778, 864, 756, 874, 780, 889, 778, 892, 794, 874, 814, 846, 822], [2, 3, 7, 12, 14, 16]), { fill: '#fde79b' });
  out += path(licks([840, 800, 846, 786, 856, 772, 864, 756, 870, 776, 872, 792, 862, 806], [3]), { fill: '#fb9148' });
  // loose flames above
  const loose = (tx: number, ty: number, bx: number, by: number) => {
    const w = Math.hypot(tx - bx, ty - by) * 0.3;
    return path(`M${tx} ${ty}C${tx + w * 0.3} ${ty + w} ${bx + w * 1.3} ${by - w * 1.2} ${bx} ${by}C${bx - w} ${by - w * 1.6} ${tx - w * 0.5} ${ty + w * 1.2} ${tx} ${ty}Z`, { fill: '#fa6542' });
  };
  out += loose(868, 562, 853, 605) + loose(832, 610, 822, 642) + loose(792, 645, 780, 692);
  // crossed logs glowing in the heart of the fire
  out += cut([812, 808, 822, 800, 850, 822, 846, 838, 826, 834], '#e2703f', 2.5) + cut([846, 812, 858, 806, 906, 836, 896, 846, 852, 828], '#e2703f', 2.5)
    + cut([872, 812, 886, 804, 930, 826, 918, 836], '#7c3d33', 2.5) + cut([790, 828, 812, 814, 824, 824, 800, 840], '#b9573a', 2.5);
  out += ink('M818 808L846 830M852 814L898 840', 2, '#8a3f30');
  // front stones, lit on top
  out += stone([717, 862, 726, 838, 748, 828, 762, 836, 756, 866, 734, 870], [727, 839, 748, 830, 758, 838, 740, 848])
    + stone([742, 866, 752, 838, 784, 828, 800, 842, 802, 868, 770, 874], [753, 840, 784, 830, 797, 843, 778, 852, 760, 852])
    + stone([934, 850, 946, 828, 978, 824, 994, 846, 986, 862, 950, 864], [947, 829, 978, 826, 990, 844, 966, 842])
    + stone([900, 868, 908, 846, 934, 838, 962, 852, 966, 870, 930, 876], [909, 848, 934, 840, 956, 852, 936, 856, 918, 858])
    + stone([800, 872, 812, 846, 842, 832, 880, 842, 894, 868, 884, 878, 840, 882], [813, 848, 842, 834, 878, 844, 860, 852, 838, 848, 822, 858]);
  out += ink('M840 850L838 880M778 852L772 872M936 856L940 874', 2);
  return out;
}

/** The player sitting on a rock with his back to us, watching the fire. */
function cowboy(): string {
  let out = '';
  const COAT = '#c07241', TROU = '#5b4152';
  const mk = (p: number[]) => poly(p, { fill: OUT });
  // cast shadow and seat rock
  out += flat([250, 962, 300, 944, 420, 950, 680, 950, 750, 962, 600, 984, 330, 984], '#3f2c50', 0.85);
  out += cut([306, 946, 330, 912, 380, 890, 470, 884, 520, 880, 608, 874, 638, 880, 656, 912, 672, 946, 640, 966, 420, 970, 330, 968], '#613f59');
  out += poly([500, 902, 540, 878, 608, 874, 638, 880, 656, 912, 672, 946, 650, 950, 628, 905, 600, 893, 560, 900, 520, 910], { fill: '#e27f57' })
    + poly([626, 893, 636, 890, 660, 946, 650, 950], { fill: '#613f59' }) + poly([606, 896, 616, 894, 640, 950, 628, 952], { fill: '#613f59' })
    + poly([500, 902, 520, 910, 490, 925, 470, 916], { fill: '#c36c55' });
  out += ink('M420 900L404 940', 2.5);
  // trousers: thigh to the knee, shin down to the boot
  out += cut([586, 752, 640, 738, 684, 730, 697, 742, 698, 800, 700, 856, 708, 898, 656, 906, 648, 872, 610, 862, 586, 842], TROU);
  out += poly([640, 790, 684, 770, 698, 800, 700, 856, 708, 898, 656, 906, 648, 872, 610, 862, 600, 830], { fill: '#402d38' })
    + poly([686, 744, 696, 748, 698, 856, 706, 896, 694, 898, 689, 850, 687, 790], { fill: '#8a5049' }) + cut([586, 752, 640, 738, 684, 730, 697, 742, 698, 800, 700, 856, 708, 898, 656, 906, 648, 872, 610, 862, 586, 842], 'none');
  out += mk([600, 760, 650, 748, 672, 762, 640, 764, 612, 778]) + mk([640, 800, 676, 772, 668, 800, 646, 830, 628, 850])
    + mk([604, 808, 630, 790, 618, 820, 600, 846]) + mk([664, 838, 682, 812, 678, 850, 668, 880]) + mk([590, 842, 612, 846, 648, 872, 650, 884, 606, 868]);
  // boot
  out += cut([656, 904, 704, 896, 716, 908, 742, 918, 748, 930, 686, 940, 668, 930], '#8c4a3d');
  out += mk([668, 926, 688, 932, 748, 926, 750, 936, 686, 944, 664, 934]) + ink('M660 912L706 904M712 908C706 914 704 920 706 928', 2.5);
  // the dark under the coat hem
  out += mk([300, 944, 318, 906, 344, 876, 396, 850, 436, 768, 452, 790, 420, 870, 470, 886, 520, 896, 560, 880, 590, 858, 600, 876, 540, 902, 500, 914, 440, 904, 392, 896, 350, 916, 326, 950]);
  // coat: the back, its long skirt trailing down over the rock
  out += cut([537, 612, 560, 618, 600, 628, 622, 640, 640, 656, 658, 674, 680, 696, 694, 710, 690, 728, 676, 734, 640, 722, 608, 708, 598, 742,
    588, 768, 586, 842, 580, 866, 543, 876, 496, 903, 440, 890, 397, 880, 336, 909, 356, 870, 400, 836, 424, 800, 440, 760, 455, 720, 462, 690, 470, 658, 482, 638, 504, 624], COAT);
  // folds, inked solid
  out += mk([548, 694, 610, 704, 676, 734, 640, 726, 606, 716, 584, 712]) + mk([534, 736, 582, 710, 560, 736, 543, 754])
    + mk([585, 748, 560, 790, 506, 842, 488, 862, 516, 824, 548, 780, 570, 750]) + mk([590, 770, 586, 842, 568, 868, 574, 820, 582, 790])
    + mk([436, 768, 416, 800, 396, 846, 370, 872, 396, 836, 418, 790]) + mk([540, 800, 520, 846, 470, 870, 430, 884, 480, 858, 516, 830])
    + mk([470, 760, 440, 800, 424, 820, 446, 782]) + mk([440, 760, 452, 764, 446, 776]);
  out += ink('M515 621C510 640 504 652 500 664M513 645C536 640 556 632 571 623M470 668C480 664 490 660 498 652M581 692C580 676 586 656 609 642M640 656L650 668', 2.5);
  out += ink('M537 612C560 620 600 628 622 640', 4);
  // half belt and buttons
  out += cut([437, 724, 527, 729, 529, 754, 515, 763, 437, 755], '#c57a45');
  out += circle(449, 741, 5, { fill: COAT, ...ol(2.5) }) + circle(505, 745, 6, { fill: '#f0c48c', ...ol(2.5) });
  // hand resting on the knee
  out += blob([680, 698, 690, 696, 697, 706, 700, 720, 698, 734, 692, 741, 686, 734, 684, 720, 678, 710], '#e78a59', 2.5) + ink('M690 712L694 730M686 722L689 734', 1.5);
  // head: hair, the edge of the face, the beard, and the hat
  out += blob([545, 586, 560, 578, 612, 578, 624, 590, 622, 616, 604, 626, 564, 614, 542, 600], '#221820', 2.5);
  out += cut([608, 584, 626, 584, 628, 594, 632, 602, 627, 610, 622, 626, 608, 616], '#b36852', 2);
  out += mk([612, 606, 627, 610, 622, 626, 610, 618]) + mk([610, 584, 618, 584, 613, 594]);
  out += blob([522, 564, 540, 556, 600, 560, 648, 560, 668, 568, 664, 580, 630, 588, 580, 590, 540, 582], '#964b39');
  out += mk([530, 574, 580, 582, 630, 580, 664, 572, 662, 582, 630, 590, 580, 592, 540, 584]);
  out += blob([566, 560, 566, 538, 574, 525, 598, 528, 614, 520, 628, 528, 631, 560, 600, 566], '#8a4436');
  out += poly([600, 530, 614, 523, 627, 530, 630, 556, 610, 560, 612, 540], { fill: '#6e3b36' });
  out += mk([610, 528, 622, 530, 616, 539]) + ink('M567 556C586 563 612 563 630 558', 5);
  return out;
}

/** Shapes of one colour merged into a single outlined silhouette. */
const union = (ds: string[], fill: string, w = 3) =>
  ds.map((d) => path(d, { fill, ...ol(w * 2) })).join('') + ds.map((d) => path(d, { fill })).join('');
const sm = (p: number[]) => dSmooth(p, true);
/** A brushed shadow mark in outline ink. */
const mark = (p: number[], fill: string = OUT) => path(dSmooth(p, true), { fill });
/** A sharp-cornered ink mark. */
const wedge = (p: number[], fill: string = OUT) => poly(p, { fill });

/** The hobbled horse grazing on the right of the fire. */
function horse(): string {
  const C = '#a44f36', SOCK = '#efd6ae', HOOF = '#7c4a4d', STRAP = '#b9683f';
  let out = '';
  out += flat([1196, 790, 1300, 784, 1420, 780, 1490, 784, 1470, 796, 1340, 802, 1230, 802], '#4b3560', 0.7);
  // far legs, in shadow
  out += blob([1222, 640, 1258, 636, 1257, 680, 1254, 702, 1254, 724, 1252, 772, 1250, 784, 1228, 784, 1236, 770, 1237, 724, 1232, 700, 1224, 670], OUT, 2);
  out += poly([1236, 702, 1253, 702, 1252, 724, 1238, 724], { fill: C });
  out += cut([1238, 724, 1252, 723, 1252, 772, 1251, 784, 1228, 785, 1236, 770], SOCK, 2);
  out += cut([1226, 784, 1251, 783, 1252, 795, 1219, 796, 1221, 789], HOOF, 2);
  out += cut([1364, 630, 1394, 630, 1390, 690, 1384, 716, 1379, 772, 1359, 774, 1366, 716, 1367, 690], OUT, 2);
  out += cut([1368, 716, 1383, 715, 1378, 772, 1376, 782, 1352, 784, 1360, 770], SOCK, 2) + cut([1350, 783, 1377, 781, 1378, 793, 1343, 795, 1345, 788], HOOF, 2);
  // tail: black inside, chestnut along the outer edge
  out += cut([1438, 538, 1458, 556, 1467, 588, 1477, 622, 1485, 648, 1481, 668, 1477, 700, 1468, 726, 1461, 750, 1458, 726, 1450, 740, 1447, 712, 1441, 730, 1437, 698, 1432, 708, 1428, 640, 1434, 590], OUT, 2);
  out += poly([1444, 540, 1456, 556, 1466, 588, 1476, 622, 1484, 648, 1480, 668, 1475, 700, 1467, 724, 1462, 746, 1460, 708, 1456, 690, 1460, 668, 1461, 646, 1452, 600, 1446, 566], { fill: C });
  out += wedge([1462, 600, 1468, 640, 1466, 690, 1463, 650]);
  // the chestnut silhouette: barrel, neck, near legs and head
  const body = sm([1252, 522, 1270, 517, 1290, 520, 1310, 525, 1342, 525, 1366, 518, 1386, 515, 1416, 522, 1437, 534, 1448, 558, 1450, 592, 1442, 624, 1424, 640, 1392, 642, 1360, 643, 1320, 643, 1296, 641, 1262, 640, 1240, 638, 1236, 612, 1240, 570]);
  const neck = sm([1266, 520, 1226, 532, 1202, 548, 1182, 565, 1163, 592, 1151, 619, 1141, 646, 1138, 668, 1150, 692, 1186, 712, 1192, 694, 1202, 667, 1219, 643, 1236, 628, 1262, 630, 1288, 596, 1290, 540]);
  const hind = sm([1450, 592, 1444, 622, 1432, 642, 1424, 662, 1427, 684, 1426, 708, 1430, 718, 1432, 780, 1409, 782, 1411, 716, 1408, 682, 1397, 652, 1388, 626, 1380, 600, 1400, 560, 1430, 550]);
  const fore = sm([1262, 600, 1296, 600, 1297, 640, 1298, 680, 1295, 708, 1303, 730, 1307, 752, 1310, 782, 1283, 784, 1288, 750, 1280, 712, 1268, 682, 1263, 642]);
  const head = sm([1122, 694, 1119, 711, 1125, 728, 1127, 762, 1129, 782, 1141, 795, 1158, 794, 1164, 779, 1167, 762, 1182, 748, 1190, 728, 1190, 708, 1178, 690, 1150, 682, 1134, 684]);
  const earL = dPoly([1109, 667, 1122, 674, 1136, 682, 1126, 696, 1114, 688]);
  const earR = dPoly([1141, 665, 1152, 672, 1161, 685, 1157, 700, 1146, 696, 1140, 680]);
  out += union([body, neck, hind, fore, head, earL, earR], C, 2.6);
  // shadow under the barrel and between the legs
  out += mark([1288, 632, 1330, 626, 1352, 620, 1372, 606, 1383, 590, 1391, 606, 1396, 626, 1400, 642, 1360, 645, 1320, 645, 1300, 643]);
  out += mark([1382, 540, 1392, 556, 1398, 576, 1395, 604, 1390, 582, 1387, 560]);
  out += mark([1300, 562, 1307, 585, 1314, 606, 1317, 628, 1309, 612, 1303, 590]);
  out += mark([1275, 594, 1279, 612, 1275, 632, 1272, 612]);
  out += ink('M1264 632C1272 622 1284 622 1292 634M1240 628C1246 636 1254 640 1262 640M1424 640C1418 630 1414 622 1410 612', 2.4);
  out += wedge([1262, 522, 1296, 524, 1312, 529, 1294, 528]) + wedge([1400, 520, 1430, 530, 1444, 548, 1428, 536]);
  // socks and hooves
  out += cut([1412, 716, 1430, 717, 1431, 760, 1434, 780, 1408, 782, 1412, 762], SOCK, 2.4) + cut([1406, 781, 1434, 779, 1437, 793, 1399, 795, 1401, 788], HOOF, 2.4);
  out += cut([1281, 708, 1296, 706, 1303, 730, 1306, 756, 1311, 782, 1282, 784, 1288, 756], SOCK, 2.4)
    + cut([1280, 783, 1310, 781, 1313, 795, 1273, 797, 1275, 790], HOOF, 2.4);
  // hobble strap between the forefeet and its trailing rope
  out += ink('M1314 758C1330 760 1344 752 1360 752', 4) + ink('M1314 758C1330 760 1344 752 1360 752', 2, STRAP);
  out += cut([1229, 750, 1314, 754, 1313, 770, 1228, 765], STRAP, 2.4);
  out += rect(1231, 751, 9, 13, { rx: 2, fill: '#d9a05c', ...ol(1.6) }) + rect(1302, 755, 9, 13, { rx: 2, fill: '#d9a05c', ...ol(1.6) })
    + ink('M1252 759L1256 759M1270 760L1276 760M1288 761L1292 761', 1.6);
  // mane: locks hanging down the near side of the neck
  out += cut([1266, 518, 1252, 519, 1238, 523, 1226, 528, 1214, 535, 1203, 543, 1193, 552, 1183, 562, 1174, 574, 1166, 587, 1159, 601, 1152, 616, 1146, 632, 1141, 648, 1138, 664,
    1142, 680, 1150, 694, 1156, 672, 1166, 656, 1172, 682, 1180, 652, 1190, 632, 1196, 654, 1204, 622, 1212, 600, 1218, 612, 1226, 584, 1236, 566, 1246, 548, 1256, 534], C, 2.4);
  out += wedge([1226, 540, 1218, 566, 1214, 590, 1215, 562]) + wedge([1204, 562, 1196, 596, 1192, 628, 1193, 592])
    + wedge([1184, 586, 1176, 620, 1171, 652, 1173, 616]) + wedge([1164, 618, 1158, 644, 1153, 668, 1156, 640])
    + wedge([1242, 530, 1236, 544, 1232, 554, 1235, 538]);
  // head: ears, forelock, blaze, eye and halter
  out += wedge([1144, 671, 1155, 683, 1153, 696, 1146, 691]) + wedge([1113, 671, 1124, 680, 1122, 690, 1116, 685], '#57342b');
  out += cut([1123, 694, 1136, 690, 1140, 704, 1134, 722, 1131, 708, 1126, 718, 1126, 704, 1120, 710], C, 2);
  out += poly([1127, 724, 1134, 718, 1141, 724, 1142, 762, 1148, 778, 1149, 791, 1140, 794, 1131, 786, 1128, 762], { fill: SOCK });
  out += wedge([1148, 727, 1159, 729, 1158, 735, 1150, 734]) + circle(1145, 784, 2.4, { fill: OUT });
  out += ink('M1127 763L1163 768M1163 768L1176 710M1176 710L1146 696M1172 722L1148 706M1176 710L1186 730', 5.5)
    + ink('M1127 763L1163 768M1163 768L1176 710M1176 710L1146 696M1172 722L1148 706M1176 710L1186 730', 2.6, STRAP)
    + circle(1163, 768, 4.4, { fill: '#d9a05c', ...ol(1.6) }) + circle(1176, 711, 4.4, { fill: '#d9a05c', ...ol(1.6) });
  out += grassTuft(1112, 800, 22, 2) + grassTuft(1178, 800, 20, 3) + grassTuft(1160, 802, 16, 4);
  return out;
}

/** The bedroll lying on its ground cloth. */
function bedroll(): string {
  const LIT = '#f39a56', SHADE = '#c47a58', STRAP = '#8a4d3c', BRASS = '#e6b56c';
  let out = '';
  // ground cloth with a turned corner and one fold
  out += cut([760, 963, 788, 946, 870, 938, 940, 929, 1205, 944, 1222, 968, 1180, 980, 1090, 996, 1000, 1005, 930, 990, 865, 984], '#e07f56', 2.5);
  out += poly([1000, 1005, 1090, 996, 1222, 968, 1200, 962, 1080, 982, 1000, 990, 900, 980], { fill: '#c46a52' });
  out += wedge([884, 958, 938, 948, 990, 974, 930, 977], '#8f4c50') + wedge([980, 973, 1180, 948, 1216, 962, 1110, 982, 1000, 990], '#8f4c50');
  out += ink('M865 984C905 982 960 990 1000 988', 2);
  // the roll
  out += path('M962 893L1170 867C1186 866 1196 872 1199 890C1202 910 1201 930 1196 942C1192 948 1186 948 1180 948L976 973Z', { fill: LIT, ...ol(3) });
  out += path('M989 927L1010 920L1018 910L1046 904L1196 887C1201 906 1201 930 1196 942C1192 948 1186 948 1180 948L984 972Z', { fill: SHADE });
  for (const [x0, y0, x1, y1, by] of [[1012, 885, 1040, 966, 932], [1115, 871, 1142, 952, 921]] as const) {
    out += path(`M${x0} ${y0}L${x0 + 19} ${y0 - 3}Q${x1 + 22} ${(y0 + y1) / 2 - 8} ${x1 + 19} ${y1 - 3}L${x1} ${y1}Q${x1 + 3} ${(y0 + y1) / 2 - 4} ${x0} ${y0}Z`, { fill: STRAP, ...ol(2.5) });
    out += rect(x1 - 4, by - 8, 19, 15, { rx: 2, fill: BRASS, ...ol(2), transform: `rotate(-8 ${x1 + 5} ${by})` })
      + rect(x1 + 1, by - 4, 9, 7, { fill: STRAP, ...ol(1.4), transform: `rotate(-8 ${x1 + 5} ${by})` });
  }
  // rolled end with its spiral
  out += ellipse(962, 933, 27, 40, { fill: '#e8935a', ...ol(3), transform: 'rotate(-6 962 933)' });
  out += ink('M962 933m-17 0a17 26 0 1 0 34 0a17 26 0 1 0 -34 0', 2.4, OUT, 0.9) + ink('M954 933c0 -16 14 -16 14 0c0 14 -12 14 -12 2c0 -8 6 -8 6 -2', 2.4);
  return out;
}

/** The saddle resting on the ground with its stirrup toward us. */
function saddle(): string {
  const A = '#96524a', B = '#7f4845', L = '#b05c42', BRASS = '#e9b76c', CREAM = '#f1dcae';
  let out = '';
  out += flat([1204, 972, 1240, 996, 1330, 1000, 1400, 992, 1470, 984, 1540, 968, 1548, 952, 1500, 944, 1400, 950, 1220, 960], '#573c62', 0.8);
  // the whole saddle as one ink shape; the leather is laid on top of it
  out += blob([1206, 932, 1211, 906, 1225, 884, 1244, 867, 1264, 858, 1271, 838, 1284, 818, 1302, 810, 1320, 813, 1334, 825, 1345, 842, 1360, 852, 1381, 854, 1392, 845, 1406, 831, 1424, 826, 1437, 829, 1445, 842, 1444, 860, 1460, 874, 1480, 894, 1494, 921, 1506, 952, 1523, 960, 1505, 969, 1470, 966, 1400, 972, 1362, 992, 1330, 990, 1292, 990, 1240, 984, 1220, 970, 1210, 954], OUT, 3);
  // near skirt: rim, rib and the panel beside the fender
  out += flat([1264, 861, 1246, 869, 1229, 885, 1216, 906, 1210, 931, 1213, 953, 1223, 965, 1230, 960, 1224, 934, 1228, 910, 1240, 890, 1256, 876, 1267, 870], A);
  out += flat([1262, 880, 1247, 892, 1237, 912, 1234, 938, 1239, 964, 1250, 972, 1251, 944, 1255, 916, 1265, 898, 1278, 886], A);
  out += flat([1214, 924, 1217, 906, 1227, 890, 1222, 908, 1219, 926, 1220, 946], L);
  // rear housing and its cinch band
  out += flat([1417, 874, 1437, 867, 1460, 874, 1480, 894, 1494, 921, 1505, 953, 1521, 960, 1505, 966, 1491, 957, 1480, 930, 1464, 903, 1444, 885, 1419, 881], A);
  out += flat([1420, 876, 1437, 870, 1458, 877, 1476, 895, 1462, 884, 1440, 877], L);
  out += poly([1420, 917, 1450, 923, 1481, 939, 1484, 948, 1450, 934, 1420, 927], { fill: L });
  out += flat([1396, 886, 1405, 902, 1409, 925, 1401, 945, 1384, 956, 1380, 930, 1384, 900], A);
  out += ink('M1401 892C1408 908 1408 928 1398 944', 3, L);
  // panel under the seat
  out += flat([1312, 906, 1360, 910, 1352, 950, 1340, 966, 1312, 964, 1310, 930], B);
  out += ink('M1332 914L1330 960', 1.6, OUT, 0.5);
  // seat: fork and horn on the left, cantle on the right
  out += blob([1262, 874, 1270, 856, 1273, 834, 1284, 818, 1302, 810, 1320, 813, 1334, 825, 1343, 840, 1359, 852, 1381, 854, 1392, 845, 1406, 831, 1424, 826, 1437, 829, 1445, 842, 1444, 858, 1435, 874, 1395, 886, 1383, 895, 1359, 902, 1334, 901, 1320, 897, 1298, 880, 1280, 890, 1266, 884], A, 2.6);
  out += mark([1298, 838, 1307, 825, 1325, 822, 1336, 834, 1346, 846, 1325, 837, 1307, 841, 1296, 853]);
  out += mark([1406, 840, 1426, 832, 1440, 835, 1444, 846, 1441, 862, 1432, 873, 1401, 882, 1397, 868]);
  out += flat([1381, 868, 1392, 852, 1406, 836, 1422, 829, 1408, 843, 1398, 859, 1389, 873], L);
  out += flat([1274, 856, 1277, 834, 1288, 819, 1283, 835, 1280, 857], L);
  out += circle(1273, 873, 4, { fill: CREAM, ...ol(1.8) }) + circle(1376, 888, 4.4, { fill: CREAM, ...ol(1.8) });
  // fender and its strap through the stirrup
  out += blob([1292, 881, 1325, 884, 1318, 896, 1308, 918, 1297, 940, 1288, 946, 1262, 938, 1274, 912, 1286, 890], A, 2.6);
  out += cut([1264, 936, 1290, 942, 1288, 954, 1261, 950], '#a85a45', 2);
  // cinch strap with its buckle
  out += cut([1361, 912, 1381, 912, 1372, 960, 1359, 991, 1332, 989, 1352, 950], A, 2.6);
  out += rect(1355, 911, 27, 15, { rx: 2, fill: BRASS, ...ol(2) }) + rect(1360, 915, 17, 8, { fill: A, ...ol(1.4) }) + ink('M1368 911L1368 926', 2);
  out += g({ transform: 'rotate(14 1247 895)' }, rect(1238, 889, 19, 12, { rx: 2, fill: BRASS, ...ol(1.8) }), rect(1242, 892, 11, 6, { fill: B, ...ol(1.2) }));
  // brass stirrup
  out += path('M1224 987L1255 938L1292 942L1290 993L1227 994ZM1243 976L1262 950L1281 952L1279 979Z', { fill: BRASS, 'fill-rule': 'evenodd', ...ol(3) });
  out += poly([1230, 986, 1288, 984, 1288, 990, 1229, 991], { fill: '#c9924e' });
  out += rect(1257, 953, 14, 9, { fill: A }) ;
  return out;
}

/** Rocks, brush and grass nearest the camera. */
function foreground(): string {
  let out = '';
  const stone = (x: number, y: number, w: number, h: number, lit = '#9a5a56', dark = '#4a3350') =>
    cut([x, y, x + w * 0.12, y - h * 0.6, x + w * 0.4, y - h, x + w * 0.74, y - h * 0.86, x + w, y - h * 0.2, x + w * 0.96, y], lit, 2.5)
    + poly([x + w * 0.5, y - 1, x + w * 0.56, y - h * 0.5, x + w * 0.74, y - h * 0.86, x + w, y - h * 0.2, x + w * 0.96, y - 1], { fill: dark });
  out += stone(120, 1000, 190, 74, '#543954', '#46304a') + stone(1290, 1100, 100, 40, '#8a5462') + stone(1412, 1068, 150, 50, '#c5745f') + stone(590, 1084, 70, 22)
    + stone(680, 1040, 60, 24) + stone(1060, 1110, 80, 20) + stone(20, 960, 60, 26);
  // the large dark boulders bottom right
  out += cut([1540, 1140, 1570, 1080, 1640, 1020, 1720, 990, 1800, 1004, 1880, 1060, 1930, 1140], '#3a2d45');
  out += poly([1570, 1080, 1640, 1020, 1720, 990, 1800, 1004, 1838, 1030, 1780, 1040, 1700, 1050, 1640, 1066], { fill: '#b46e62' });
  out += ink('M1640 1020L1700 1060L1730 1140', 2.5);
  // firelit grass
  const tufts: number[] = [1010, 772, 30, 1070, 772, 18, 490, 968, 40, 420, 980, 50, 550, 974, 30, 1440, 976, 36, 1496, 838, 44, 1530, 820, 30,
    20, 960, 90, 60, 950, 60, 1600, 1060, 70, 1530, 1130, 80, 1800, 1140, 110, 1870, 1130, 90, 196, 880, 24, 1420, 1076, 22, 590, 1016, 26, 1516, 886, 24];
  for (let i = 0; i < tufts.length; i += 3) out += grassTuft(tufts[i]!, tufts[i + 1]!, tufts[i + 2]!, i);
  // tall firelit blades in the corners
  out += blades(52, 984, 104, 31, 8) + blades(96, 972, 64, 32, 6) + blades(1535, 1142, 94, 33, 9) + blades(1598, 1064, 62, 34, 7)
    + blades(1785, 1144, 104, 35, 11) + blades(440, 1002, 62, 36, 8) + blades(530, 992, 50, 37, 7)
    + blades(1846, 1060, 80, 39, 4, '#30293c');
  // leafy dark brush in the corners
  out += sprigs(46, 892, 40, 26, 801, '#382f46') + sprigs(108, 902, 28, 22, 802, '#382f46')
    + sprigs(1930, 1020, 44, 40, 804, '#30293c') + sprigs(1975, 990, 30, 30, 805, '#30293c') + sprigs(1900, 1070, 30, 24, 806, '#30293c')
    + rect(1890, 1020, 110, 111, { fill: '#30293c' }) + blades(590, 1042, 44, 807, 6, '#5a3d5a');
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
  revolver: (x, y) => g({ transform: `translate(${n(x)} ${n(y)}) rotate(-9) scale(0.92)` },
    path('M-2 -13L46 -13L46 -6L-2 -5Z', { fill: '#a89a88', ...io(2.4) }), path('M0 -5L30 -6L30 -2L0 -1Z', { fill: '#978a7c', ...io(1.5) }),
    line(2, -9.5, 44, -9.5, io(1)),
    path('M-24 -15L-2 -15L-2 2L-22 2Z', { fill: '#978a7c', ...io(2.4) }), path('M-18 -14L-18 1M-13 -14L-13 1M-8 -14L-8 1', { fill: 'none', ...io(1.1) }),
    path('M-24 -11C-32 -10 -37 -4 -40 4C-44 12 -46 19 -44 24C-40 29 -32 28 -29 23C-27 14 -24 7 -17 2L-22 2Z', { fill: '#6a5548', ...io(2.6) }),
    path('M-36 2C-39 10 -40 16 -39 22', { fill: 'none', ...io(1.1) }),
    path('M-17 2C-16 12 -5 13 -3 3', { fill: 'none', ...io(1.9) }), path('M-11 2L-9 8', { fill: 'none', ...io(1.6) }),
    path('M-28 -14L-25 -22L-19 -15', { fill: '#b9aa92', ...io(1.8) }), rect(42, -17, 3, 4, { fill: INK })),
  rifle: (x, y) => g({ transform: `translate(${n(x)} ${n(y)}) rotate(-12)` },
    path('M-58 2L-26 -6L-22 4L-54 18Z', { fill: TAN_D, ...io() }), rect(-26, -8, 34, 10, { fill: GREY, ...io() }),
    rect(8, -7, 52, 4, { fill: GREY, ...io(1.6) }), rect(8, -3, 40, 5, { fill: TAN_D, ...io(1.6) }),
    path('M-18 2C-18 12 -4 12 -2 2', { fill: 'none', ...io(1.8) }), line(-10, 2, -8, 7, io(1.6)), rect(56, -10, 3, 4, { fill: INK })),
  rope: (x, y) => g({ transform: `translate(${n(x)} ${n(y)}) rotate(-10)` },
    ...[0, 1, 2].map((i) => ellipse(0, 0, 41 - i * 7, 22 - i * 5, { fill: 'none', stroke: INK, 'stroke-width': 6.4 })),
    ...[0, 1, 2].map((i) => ellipse(0, 0, 41 - i * 7, 22 - i * 5, { fill: 'none', stroke: '#ead6ad', 'stroke-width': 2.4 })),
    path('M-36 12C-30 22 -10 28 10 26C24 25 34 22 40 26', { fill: 'none', stroke: INK, 'stroke-width': 6.4, 'stroke-linecap': 'round' }),
    path('M-36 12C-30 22 -10 28 10 26C24 25 34 22 40 26', { fill: 'none', stroke: '#ead6ad', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    path('M40 26l5 -3l3 4l-4 4Z', { fill: TAN, ...io(1.6) }), path('M-30 -14l3 4M-10 -21l1 5M14 -20l-1 5M32 -12l-3 4M-24 14l3 -4M20 16l-2 -4', { fill: 'none', ...io(1.2) })),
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
    path('M-46 4L-40 -4L-24 -8L-6 -16L8 -24L16 -20L18 -10L4 -4L-14 4L-30 12L-42 14Z', { fill: '#5e4b45', ...io() }),
    path('M-20 20L-12 10L8 4L26 -4L40 -8L48 -2L46 8L30 14L12 22L-4 30L-16 30Z', { fill: '#6a544a', ...io() }),
    path('M-38 6L-20 -2M-14 -5L6 -14M-34 10L-28 7M-8 18L10 10M16 8L38 -1M0 24L8 20', { fill: 'none', ...io(1.3) })),
  hides: (x, y) => g({ transform: `translate(${n(x + 2)} ${n(y)}) scale(0.8)` },
    path(dSmooth([-8, -34, 8, -34, 14, -24, 28, -24, 42, -32, 48, -22, 38, -10, 34, 0, 38, 12, 48, 26, 42, 36, 28, 28, 14, 28, 8, 37, -8, 37, -14, 28,
      -28, 28, -42, 36, -48, 26, -38, 12, -34, 0, -38, -10, -48, -22, -42, -32, -28, -24, -14, -24], true), { fill: '#a08973', ...io(2.6) }),
    line(0, -26, 0, 30, { stroke: INK, 'stroke-width': 1.3, opacity: 0.7, 'stroke-dasharray': '5 4' }),
    path('M-20 -8C-14 -4 -14 6 -20 12M20 -8C14 -4 14 6 20 12', { fill: 'none', stroke: INK, 'stroke-width': 1, opacity: 0.5 }),
    ...[[-40, -25], [40, -25], [-40, 28], [40, 28], [0, -29], [0, 32]].map(([dx, dy]) => circle(dx!, dy!, 2.4, { fill: INK }))),
  oats: (x, y) => g({ transform: `translate(${n(x + 2)} ${n(y)})` },
    path('M-18 -22C-34 -8 -42 12 -38 32C-20 40 22 40 40 32C44 12 36 -8 20 -22Z', { fill: '#dcc7a6', ...io(2.6) }),
    path('M-38 32C-47 31 -44 22 -37 22M40 32C49 31 46 22 39 22', { fill: '#dcc7a6', ...io(2.2) }),
    path('M-18 -22C-30 -30 -24 -40 -12 -37C-6 -42 6 -42 12 -37C24 -40 34 -32 20 -22C8 -17 -8 -17 -18 -22Z', { fill: '#ecdcba', ...io(2.4) }),
    path('M-12 -37C-8 -32 -8 -27 -10 -22M0 -39L0 -21M12 -37C8 -32 8 -27 10 -22', { fill: 'none', ...io(1.2) }),
    path('M-18 -22C-8 -16 8 -16 20 -22', { fill: 'none', ...io(3.4) }), path('M22 -22C30 -22 32 -14 28 -10', { fill: 'none', ...io(1.8) }),
    path('M-28 4C-30 14 -30 22 -28 28M30 2C33 12 33 22 31 28', { fill: 'none', stroke: INK, 'stroke-width': 1, opacity: 0.5 }),
    path('M2 28C2 16 4 6 8 -6', { fill: 'none', stroke: '#4b3d38', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    ...[[2, 20, -1], [3, 12, 1], [4, 4, -1], [6, -3, 1], [3, 16, 1], [4, 8, -1], [5, 0, 1]].map(([px, py, sd]) =>
      path(`M${px} ${py}q${sd! * 8} -3 ${sd! * 9} -11q${-sd! * 7} 2 ${-sd! * 9} 11Z`, { fill: '#4b3d38' }))),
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
