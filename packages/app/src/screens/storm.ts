// Storm: a rearing horse on a muddy trail as lightning strikes behind the ranch.
// Design: Same-art-direction-as-the-reference-exac11.png
import { INK, circle, compass, dSmooth, ellipse, g, line, n, paper, path, poly, rect, rng, svgDoc, text, textWidth } from '@dustline/render';

/** The storm outline: near black with a little plum in it. */
const OUT = '#1c1419';
const FIR = '#2b2530';

const ol = (w: number) => ({ stroke: OUT, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }) as const;
/** A smooth closed shape with an outline. */
const blob = (p: number[], fill: string, w = 3) => path(dSmooth(p, true), { fill, ...ol(w) });
/** A smooth closed shape without an outline. */
const flat = (p: number[], fill: string, opacity?: number) => path(dSmooth(p, true), { fill, opacity });
/** An angular shape with an outline. */
const cut = (p: number[], fill: string, w = 3) => poly(p, { fill, ...ol(w) });
/** An angular shape without an outline. */
const shard = (p: number[], fill: string, opacity?: number) => poly(p, { fill, opacity });
/** Ink lines. */
const ink = (d: string, w = 2.5, stroke: string = OUT, opacity?: number) =>
  path(d, { fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity });

/** A cloud outline: arcs that belly outward between points given clockwise. */
function puffPath(p: number[], k = 0.62, seg = 46): string {
  const r = rng(Math.round(p[0]! * 7 + p[1]! * 13 + p.length));
  const q: number[] = [];
  const count = p.length / 2;
  for (let i = 0; i < count; i++) {
    const x0 = p[i * 2]!, y0 = p[i * 2 + 1]!, x1 = p[((i + 1) % count) * 2]!, y1 = p[((i + 1) % count) * 2 + 1]!;
    const len = Math.hypot(x1 - x0, y1 - y0), parts = Math.max(1, Math.round(len / seg));
    q.push(x0, y0);
    for (let j = 1; j < parts; j++) {
      const t = j / parts + (r() - 0.5) * 0.3 / parts, off = (r() - 0.35) * seg * 0.3;
      q.push(x0 + (x1 - x0) * t + ((y1 - y0) / len) * off, y0 + (y1 - y0) * t - ((x1 - x0) / len) * off);
    }
  }
  let d = `M${n(q[0]!)} ${n(q[1]!)}`;
  const m = q.length / 2;
  for (let i = 1; i <= m; i++) {
    const x0 = q[(i - 1) * 2]!, y0 = q[(i - 1) * 2 + 1]!, x1 = q[(i % m) * 2]!, y1 = q[(i % m) * 2 + 1]!;
    const rad = Math.max(3, Math.hypot(x1 - x0, y1 - y0) * k);
    d += `A${n(rad)} ${n(rad)} 0 0 1 ${n(x1)} ${n(y1)}`;
  }
  return d + 'Z';
}
const puff = (p: number[], fill: string, rim?: string, k?: number, seg?: number) =>
  path(puffPath(p, k, seg), rim ? { fill, stroke: rim, 'stroke-width': 7, 'stroke-linejoin': 'round' } : { fill });

/** The banded sunset behind the storm. */
function sky(): string {
  const bands: [number, string][] = [
    [0, '#a4443d'], [80, '#d05b3f'], [166, '#ed7847'], [243, '#ac7391'], [286, '#9e5c7d'], [352, '#7a5580'],
    [400, '#5d4f74'], [446, '#544c6e'], [492, '#5d5a7e'], [540, '#605c83'],
  ];
  let out = '';
  for (let i = 0; i < bands.length; i++) {
    const [y, fill] = bands[i]!;
    const y1 = i + 1 < bands.length ? bands[i + 1]![0] : 760;
    out += rect(0, y, 2000, y1 - y + 1, { fill });
  }
  return out;
}

/** The thunderhead, its lit crown, dark belly and the glow where the bolt leaves it. */
function thunderhead(): string {
  let out = '';
  // the rain shaft under the cloud
  out += shard([560, 400, 1800, 380, 1960, 640, 640, 640], '#5a567c', 0.5);
  out += shard([760, 430, 1640, 430, 1760, 640, 860, 640], '#4f4c70', 0.45);
  out += puff([254, 290, 335, 268, 425, 250, 497, 226, 560, 212, 640, 196, 700, 172, 776, 160, 830, 150, 900, 128, 965, 100,
    1030, 128, 1090, 140, 1140, 100, 1200, 70, 1262, 78, 1310, 104, 1370, 84, 1420, 68, 1480, 76, 1530, 90, 1590, 100, 1650, 120,
    1712, 112, 1770, 140, 1810, 180, 1870, 190, 1920, 220, 1987, 240, 1900, 300, 1000, 330, 400, 320], '#8a7fa0', '#ecdff3');
  // a higher shaded shoulder inside the crown
  out += puff([1100, 150, 1150, 126, 1210, 118, 1270, 130, 1330, 124, 1400, 112, 1460, 120, 1520, 138, 1580, 150, 1640, 160, 1500, 220, 1200, 220], '#7d7394');
  out += puff([300, 292, 420, 278, 520, 262, 600, 240, 680, 246, 760, 236, 850, 214, 930, 226, 1010, 236, 1100, 224, 1190, 212,
    1280, 222, 1360, 196, 1440, 176, 1520, 190, 1600, 180, 1680, 200, 1760, 206, 1840, 236, 1930, 250, 1900, 320, 1000, 350, 400, 330], '#6c6787');
  // lit lobes standing in front of the mid tone
  out += puff([940, 236, 962, 196, 1010, 176, 1062, 166, 1110, 176, 1160, 154, 1222, 164, 1270, 192, 1330, 206, 1200, 262, 1000, 262], '#8a7fa0', '#ecdff3');
  out += puff([646, 262, 682, 228, 730, 212, 790, 224, 832, 252, 740, 282], '#8a7fa0', '#ecdff3');
  out += puff([1560, 236, 1600, 204, 1660, 196, 1720, 210, 1770, 236, 1660, 262], '#857a9b', '#ecdff3');
  out += puff([270, 294, 400, 296, 520, 284, 640, 270, 760, 262, 880, 256, 1000, 270, 1120, 262, 1240, 250, 1380, 256, 1500, 238,
    1620, 244, 1740, 250, 1860, 262, 1975, 246, 1900, 290, 1800, 330, 1760, 380, 1700, 400, 1600, 440, 1500, 470, 1380, 478,
    1250, 470, 1120, 480, 1000, 470, 880, 440, 760, 420, 660, 400, 560, 380, 500, 350, 400, 330, 330, 310], '#4d4c69', undefined, 0.58);
  out += puff([520, 330, 640, 310, 760, 318, 860, 300, 900, 330, 800, 356, 660, 360], '#565474', undefined, 0.58);
  out += puff([860, 334, 960, 304, 1080, 292, 1200, 302, 1320, 290, 1440, 300, 1560, 296, 1680, 310, 1760, 332, 1660, 352,
    1540, 372, 1420, 384, 1300, 394, 1180, 388, 1060, 384, 940, 372, 840, 362], '#7c5b8c', undefined, 0.58);
  out += puff([980, 352, 1080, 330, 1180, 342, 1150, 368, 1040, 374], '#5c4b71', undefined, 0.58);
  out += puff([1430, 334, 1540, 320, 1630, 338, 1520, 360], '#5c4b71', undefined, 0.58);
  out += puff([1120, 420, 1240, 404, 1400, 410, 1520, 400, 1460, 440, 1300, 452, 1180, 446], '#5c4b71', undefined, 0.58);
  out += puff([1180, 374, 1250, 356, 1320, 350, 1390, 356, 1440, 372, 1380, 390, 1300, 396, 1230, 390], '#a48cc4');
  out += puff([1250, 372, 1290, 360, 1340, 358, 1380, 370, 1340, 382, 1290, 384], '#d9c8ee', undefined, 0.62, 30);
  out += puff([1292, 368, 1316, 362, 1340, 368, 1316, 374], '#ffffff', undefined, 0.62, 30);
  return out;
}

/** The lightning bolt and its branches. */
function lightning(): string {
  const main = 'M1318 362L1302 394L1287 424L1310 450L1322 484L1295 521L1257 544L1249 574L1238 592L1228 624L1219 656';
  const left = 'M1287 424L1250 440L1219 454L1196 480L1142 491L1118 508L1097 525M1219 454L1173 457L1150 466M1196 480L1180 502L1165 525';
  const right = 'M1302 524L1318 558L1330 584L1341 611M1379 364L1366 388L1356 408';
  let out = '';
  out += ink(main, 22, '#b9a2e0', 0.45) + ink(left, 10, '#b9a2e0', 0.4) + ink(right, 9, '#b9a2e0', 0.4);
  out += path('M1300 360L1336 360L1312 396L1296 424L1320 448L1332 484L1303 526L1266 548L1257 578L1246 596L1222 658L1214 656L1230 590L1241 570L1248 540L1287 516L1312 484L1300 452L1276 424L1292 392Z', { fill: '#ffffff', stroke: '#e6d8fb', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += ink(left, 3.5, '#ffffff') + ink(right, 3, '#ffffff');
  return out;
}

/** A dark fir with ragged tiers. */
function fir(x: number, y: number, h: number, fill: string = FIR): string {
  const w = h * 0.2;
  let d = `M${n(x)} ${n(y - h)}`;
  const tiers = 6;
  for (let i = 1; i <= tiers; i++) d += `L${n(x + w * (i / tiers) + w * 0.25)} ${n(y - h + (h * 0.92 * i) / tiers)}L${n(x + w * (i / tiers) * 0.45)} ${n(y - h + (h * 0.92 * i) / tiers - h * 0.03)}`;
  d += `L${n(x + 2)} ${n(y)}L${n(x - 2)} ${n(y)}`;
  for (let i = tiers; i >= 1; i--) d += `L${n(x - w * (i / tiers) * 0.45)} ${n(y - h + (h * 0.92 * i) / tiers - h * 0.03)}L${n(x - w * (i / tiers) - w * 0.25)} ${n(y - h + (h * 0.92 * i) / tiers)}`;
  return path(d + 'Z', { fill, stroke: fill, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
}

/** Far ranges, snow peaks, mesas and the butte. */
function farLand(): string {
  let out = '';
  // snow mountains
  out += shard([380, 660, 430, 610, 500, 580, 560, 566, 620, 588, 700, 610, 800, 600, 860, 584, 914, 568, 980, 590, 1060, 606, 1135, 594, 1210, 612, 1300, 620, 1420, 610, 1520, 596, 1600, 606, 1700, 596, 1770, 580, 1836, 566, 1900, 580, 1958, 570, 2000, 578, 2000, 680, 380, 680], '#5e5a8d');
  const snow = (p: number[]) => shard(p, '#ad9cc8');
  out += snow([470, 592, 500, 580, 560, 566, 620, 588, 590, 586, 566, 580, 540, 590, 510, 588]);
  out += snow([860, 584, 914, 568, 980, 590, 950, 588, 926, 580, 900, 590]);
  out += snow([1090, 602, 1135, 594, 1180, 606, 1140, 604]);
  out += snow([1770, 580, 1836, 566, 1900, 580, 1866, 580, 1840, 574, 1810, 586]);
  out += snow([1920, 578, 1958, 570, 2000, 578, 1970, 580]);
  out += shard([0, 700, 0, 640, 520, 626, 700, 634, 900, 622, 1100, 632, 1300, 640, 1500, 630, 1700, 622, 1860, 630, 2000, 620, 2000, 700], '#686398');
  out += shard([900, 700, 900, 650, 1040, 640, 1200, 652, 1440, 650, 1600, 640, 1800, 648, 2000, 640, 2000, 700], '#5d5787');
  // small mesa left of the house
  out += shard([940, 670, 980, 654, 990, 630, 1040, 626, 1082, 630, 1090, 654, 1130, 668], '#8a5a82');
  out += shard([990, 630, 1040, 626, 1082, 630, 1084, 636, 990, 636], '#b0708a');
  out += shard([1010, 636, 1024, 636, 1022, 654, 1008, 654], '#6f4c78') + shard([1050, 636, 1066, 636, 1066, 654, 1052, 654], '#6f4c78');
  // the butte on the right with its spire and skirt
  out += shard([1500, 690, 1560, 664, 1620, 640, 1650, 622, 1656, 580, 1664, 570, 1712, 570, 1722, 582, 1726, 620, 1730, 596, 1738, 588, 1746, 592, 1750, 626, 1790, 644, 1850, 664, 1920, 690], '#96587c');
  out += shard([1656, 580, 1664, 570, 1712, 570, 1722, 582, 1700, 578, 1690, 622, 1676, 622, 1672, 580], '#c0707e');
  out += shard([1690, 622, 1700, 578, 1722, 582, 1726, 620], '#74487a');
  out += shard([1560, 664, 1620, 640, 1650, 622, 1726, 620, 1790, 644, 1700, 640, 1640, 650], '#b96a80');
  out += shard([1380, 700, 1480, 676, 1600, 664, 1760, 660, 1900, 668, 2000, 660, 2000, 700], '#825983');
  out += shard([1760, 676, 1860, 668, 2000, 668, 2000, 690, 1800, 690], '#9a5a80');
  // the plain begins: a mauve band with a dark tree line
  out += rect(0, 690, 2000, 60, { fill: '#7a677e' });
  out += shard([560, 696, 760, 688, 1000, 692, 1000, 704, 560, 706], '#605884');
  const r = rng(77);
  let trees = 'M1690 722';
  for (let x = 1690; x <= 2004; x += 12) trees += `L${n(x)} ${n(706 + r() * 9)}L${n(x + 6)} ${n(700 + r() * 8)}`;
  out += path(trees + 'L2004 724Z', { fill: '#4a4460' });
  let trees2 = 'M900 722';
  for (let x = 900; x <= 1130; x += 12) trees2 += `L${n(x)} ${n(710 + r() * 7)}L${n(x + 6)} ${n(706 + r() * 6)}`;
  out += path(trees2 + 'L1130 724Z', { fill: '#4a4460' });
  return out;
}

/** The stepped red mesa on the left with firs on its ledges; drawn in the scale of the design crop. */
function mesa(): string {
  const LIT = '#b5524d', MID = '#93494f', DARK = '#633e58', EDGE = '#e0855a', BAND = '#c58c80';
  let out = '';
  // far lower slope to the right
  out += shard([150, 330, 390, 362, 450, 412, 560, 448, 610, 484, 668, 506, 760, 540, 0, 560, 0, 330], '#7a4660');
  out += shard([300, 356, 392, 364, 452, 414, 560, 450, 610, 486, 500, 470, 420, 440, 340, 420], '#a35060');
  // second block
  out += shard([340, 262, 368, 254, 440, 262, 496, 284, 510, 330, 545, 432, 470, 420, 400, 380, 350, 350], MID);
  out += shard([340, 262, 368, 254, 440, 262, 496, 284, 470, 282, 420, 272, 350, 272], EDGE);
  out += shard([440, 280, 496, 290, 545, 432, 500, 420, 470, 330], DARK);
  out += shard([360, 280, 380, 280, 392, 360, 372, 352], DARK, 0.7);
  // top block
  out += shard([0, 125, 100, 113, 200, 105, 300, 125, 325, 145, 335, 200, 350, 245, 0, 215], LIT);
  out += shard([0, 125, 100, 113, 200, 105, 300, 125, 325, 145, 300, 140, 200, 122, 100, 128, 0, 138], EDGE);
  out += shard([282, 140, 325, 148, 350, 245, 318, 238, 300, 200], DARK);
  out += shard([130, 126, 160, 124, 150, 212, 124, 210], DARK, 0.75) + shard([22, 140, 40, 138, 36, 210, 20, 210], DARK, 0.6);
  out += shard([210, 124, 236, 128, 240, 214, 218, 212], MID) + shard([60, 136, 90, 132, 92, 150, 62, 154], MID);
  out += shard([0, 205, 250, 215, 350, 240, 354, 254, 250, 236, 0, 228], BAND);
  // middle block
  out += shard([0, 228, 250, 236, 354, 254, 372, 300, 392, 364, 160, 332, 0, 272], MID);
  out += shard([240, 240, 354, 256, 392, 364, 340, 356, 300, 300], DARK);
  out += shard([150, 236, 178, 238, 186, 330, 160, 330], DARK, 0.7) + shard([60, 232, 84, 234, 80, 286, 58, 280], DARK, 0.6);
  out += shard([0, 268, 140, 298, 168, 330, 392, 362, 392, 372, 170, 342, 136, 310, 0, 282], EDGE);
  // lower block
  out += shard([0, 282, 136, 310, 170, 342, 392, 372, 440, 420, 470, 470, 520, 500, 600, 520, 0, 540], LIT);
  out += shard([136, 310, 170, 342, 200, 440, 214, 492, 150, 480, 140, 380], DARK);
  out += shard([250, 356, 290, 360, 310, 470, 270, 468], DARK, 0.8) + shard([350, 370, 392, 374, 440, 424, 430, 470, 380, 462], DARK, 0.8);
  out += shard([0, 300, 40, 306, 44, 470, 0, 480], DARK, 0.5) + shard([80, 316, 104, 320, 100, 470, 78, 470], MID);
  out += shard([170, 436, 440, 452, 560, 492, 640, 516, 400, 520, 170, 500], '#8c4458');
  out += shard([200, 452, 430, 460, 540, 494, 420, 486, 200, 470], '#c0624f');
  // talus and the hill it stands on
  out += shard([0, 500, 200, 500, 420, 520, 680, 510, 700, 600, 0, 600], '#5a4160');
  // firs on the ledges
  const f = (x: number, y: number, h: number) => fir(x, y, h);
  out += f(12, 122, 68) + f(44, 120, 50) + f(74, 118, 36) + f(90, 116, 22);
  for (let x = 100; x < 300; x += 14) out += rect(x, 108 + (x - 100) * 0.08, 10, 5, { fill: FIR });
  out += f(6, 268, 70) + f(44, 276, 84) + f(96, 290, 96) + f(128, 300, 60) + f(70, 282, 50);
  out += f(180, 336, 74) + f(214, 342, 80) + f(252, 350, 40) + f(150, 322, 46);
  return out;
}

/** The grassy slope, firs and boulders on the left; drawn in the scale of the design crop. */
function leftSlope(): string {
  let out = '';
  // dark scrub under the firs, then the dry grass slope
  out += shard([0, 560, 120, 566, 300, 640, 480, 700, 640, 790, 660, 830, 620, 900, 465, 1014, 400, 1200, 0, 1200], '#433a36');
  const fs: number[] = [20, 590, 190, 60, 570, 150, 92, 600, 200, 140, 612, 150, 190, 640, 120, 226, 650, 90, 272, 690, 110, 304, 700, 90, 330, 716, 70,
    370, 724, 60, 430, 744, 80, 470, 756, 50, 500, 770, 60, 24, 640, 60, 250, 660, 60];
  for (let i = 0; i < fs.length; i += 3) out += fir(fs[i]!, fs[i + 1]!, fs[i + 2]!);
  out += shard([0, 590, 40, 578, 110, 596, 200, 640, 300, 690, 420, 740, 560, 780, 640, 812, 620, 900, 465, 1014, 400, 1200, 0, 1200], '#a5794d');
  // grass blades along the top edge and through the slope
  const r = rng(31);
  const blade = (x: number, y: number, h: number, lean: number, fill: string) =>
    poly([x - h * 0.09, y, x + lean * h, y - h, x + h * 0.09, y], { fill });
  for (let i = 0; i < 70; i++) {
    const t = i / 69;
    const x = t * 690, y = 590 + t * 250 + (t > 0.3 ? 0 : -8);
    out += blade(x, y + 14, 26 + r() * 30, -0.3 - r() * 0.5, r() < 0.5 ? '#a5794d' : '#c9a05a');
  }
  out += shard([0, 650, 200, 700, 420, 790, 610, 850, 600, 910, 465, 1014, 400, 1200, 0, 1200], '#b98d4d');
  for (let i = 0; i < 150; i++) {
    const x = r() * 700, y = 640 + r() * 300 + x * 0.28;
    const c = r();
    if (x > 610 - Math.max(0, y - 880) * 1.1) continue;
    out += blade(x, y, 40 + r() * 60, -0.2 - r() * 0.7, c < 0.3 ? '#433a36' : c < 0.65 ? '#c9a05a' : '#96703f');
  }
  // small grey stone up the slope
  out += cut([60, 660, 96, 628, 150, 622, 190, 650, 198, 684, 70, 690], '#6b6170', 4);
  out += shard([96, 628, 150, 622, 190, 650, 150, 640, 110, 644], '#8d8296');
  // the big boulder
  out += cut([-10, 800, 60, 770, 160, 742, 250, 752, 330, 800, 392, 880, 418, 960, 410, 1000, 300, 1010, -10, 1000], '#4a3d4d', 6);
  out += shard([-10, 800, 60, 770, 160, 742, 230, 790, 150, 800, 40, 830, -10, 850], '#5f5166');
  out += shard([100, 760, 160, 742, 250, 752, 330, 800, 300, 804, 250, 776, 170, 762], '#dbb7e7');
  out += shard([318, 846, 356, 838, 392, 880, 410, 940, 380, 900, 340, 880], '#dbb7e7');
  out += shard([230, 790, 330, 800, 392, 880, 418, 960, 410, 1000, 330, 1004, 310, 900], '#352d34');
  out += ink('M230 790L260 850L250 900M300 880L318 846M120 800L100 850', 4);
  out += cut([420, 944, 470, 920, 520, 930, 550, 968, 546, 990, 424, 992], '#4a3d4d', 5);
  out += shard([470, 920, 520, 930, 550, 968, 510, 950, 470, 940], '#c9a8d8');
  // tall grass in the near corner
  for (let i = 0; i < 110; i++) {
    const x = r() * 520 - 20, y = 960 + r() * 200 - x * 0.02;
    const c = r();
    if ((x > 60 && x < 400 && y < 1010) || x > 480 - (y - 1000) * 0.5) continue;
    out += blade(x, y, 80 + r() * 110, 0.5 - r() * 1.3, c < 0.3 ? '#433a36' : c < 0.7 ? '#c9a05a' : '#a5794d');
  }
  return out;
}

/** The wet plain with its puddles. */
function plain(): string {
  let out = '';
  out += rect(0, 722, 2000, 409, { fill: '#564b5e' });
  out += shard([0, 722, 2000, 722, 2000, 760, 1500, 750, 1100, 760, 700, 750, 0, 760], '#7b6a78');
  out += shard([900, 740, 1300, 736, 1700, 744, 2000, 740, 2000, 772, 1600, 762, 1200, 770, 900, 760], '#83676a');
  out += shard([0, 790, 800, 776, 1200, 792, 1300, 812, 900, 806, 0, 820], '#4d4456');
  out += shard([1100, 800, 1500, 790, 2000, 800, 2000, 880, 1600, 870, 1200, 850], '#524655');
  out += shard([700, 850, 1000, 860, 1300, 880, 1700, 900, 2000, 890, 2000, 1000, 700, 1000], '#665556');
  out += shard([900, 870, 1200, 872, 1400, 900, 1100, 900], '#715a59');
  out += shard([1400, 900, 1700, 910, 2000, 920, 2000, 1010, 1500, 1000], '#5d524d');
  const puddle = (p: number[]) => flat(p, '#9180a7') + flat(p.map((v, i) => (i % 2 ? v - 2 : v)), '#d0c3df', 0.85);
  out += puddle([990, 754, 1060, 750, 1142, 754, 1080, 759]);
  out += puddle([1180, 766, 1230, 762, 1290, 768, 1240, 774, 1200, 771]);
  out += puddle([1030, 834, 1120, 826, 1230, 824, 1330, 822, 1380, 828, 1290, 834, 1200, 840, 1100, 842]);
  out += puddle([1212, 854, 1260, 851, 1304, 856, 1262, 861]);
  out += puddle([1410, 886, 1460, 882, 1502, 888, 1466, 894]);
  out += puddle([1752, 880, 1850, 874, 1960, 876, 2010, 884, 1960, 890, 1850, 888]);
  out += puddle([1560, 958, 1640, 952, 1700, 960, 1640, 966]);
  return out;
}

/** The ranch: fence, house, windmill and shed. */
function ranch(): string {
  const WOOD = '#3a3040';
  let out = '';
  // fence behind
  for (let x = 944; x <= 1668; x += 30) out += line(x, 716, x, 737, { stroke: WOOD, 'stroke-width': 3.5 });
  out += line(940, 722, 1672, 722, { stroke: WOOD, 'stroke-width': 3 }) + line(940, 730, 1672, 730, { stroke: WOOD, 'stroke-width': 3 });
  out += shard([1090, 736, 1700, 736, 1660, 746, 1120, 746], '#3a3340', 0.7);
  // shed
  out += cut([1496, 700, 1552, 700, 1552, 728, 1496, 728], '#5a4f68', 2);
  out += cut([1490, 700, 1500, 690, 1548, 690, 1558, 700], '#8a7a9c', 2);
  // porch on the left
  out += cut([1116, 700, 1188, 692, 1188, 700, 1120, 706], '#d9c3e2', 2);
  out += rect(1122, 704, 66, 30, { fill: '#352b3a' });
  for (const x of [1124, 1146, 1168]) out += line(x, 704, x, 735, { stroke: OUT, 'stroke-width': 3 });
  out += line(1120, 720, 1188, 720, { stroke: OUT, 'stroke-width': 2 });
  // house
  out += cut([1186, 690, 1226, 660, 1266, 690, 1266, 736, 1186, 736], '#4c4154', 2.5);
  out += cut([1266, 694, 1362, 694, 1362, 736, 1266, 736], '#5a4c62', 2.5);
  out += cut([1226, 658, 1316, 658, 1366, 696, 1268, 696], '#e3cfe6', 2.5);
  out += shard([1226, 658, 1240, 658, 1280, 696, 1268, 696], '#b9a3c8');
  out += line(1186, 692, 1226, 660, { stroke: '#e3cfe6', 'stroke-width': 4, 'stroke-linecap': 'round' });
  // chimney
  out += cut([1310, 646, 1332, 646, 1332, 736, 1310, 736], '#5b4046', 2.5);
  out += rect(1307, 642, 28, 7, { fill: '#3a2a30' });
  out += ink('M1312 664h18M1312 680h18M1312 700h18M1312 716h18M1321 650v14M1321 680v20', 1.2, '#2c2026');
  // windows and door
  const win = (x: number, y: number, w: number, h: number) =>
    rect(x, y, w, h, { fill: '#f2b25c', stroke: OUT, 'stroke-width': 2 }) + line(x + w / 2, y, x + w / 2, y + h, { stroke: OUT, 'stroke-width': 1.5 }) + line(x, y + h / 2, x + w, y + h / 2, { stroke: OUT, 'stroke-width': 1.5 });
  out += win(1200, 704, 22, 20) + win(1274, 704, 18, 20);
  out += rect(1218, 674, 14, 12, { fill: '#2c2430', stroke: OUT, 'stroke-width': 1.5 });
  out += rect(1236, 706, 14, 30, { fill: '#2c2430' });
  out += rect(1340, 708, 12, 14, { fill: '#2c2430' });
  // warm light spilled on the yard
  out += flat([1180, 740, 1260, 737, 1320, 741, 1250, 746], '#c9907a', 0.55);
  // windmill tower
  const T = { stroke: OUT, 'stroke-width': 3.5, 'stroke-linecap': 'round' } as const;
  out += line(1392, 600, 1374, 734, T) + line(1404, 600, 1432, 734, T) + line(1398, 600, 1402, 734, { ...T, 'stroke-width': 2.5 });
  out += ink('M1389 630L1410 630M1385 660L1416 660M1381 692L1424 692M1389 630L1416 660L1381 692L1432 734M1410 630L1385 660L1424 692L1374 734', 2);
  // tail vane
  out += line(1398, 582, 1440, 586, { stroke: OUT, 'stroke-width': 3 });
  out += cut([1432, 578, 1456, 572, 1454, 598, 1432, 592], '#6a4a44', 2);
  // wheel
  out += circle(1398, 582, 29, { fill: '#2a222c', stroke: OUT, 'stroke-width': 2 });
  let blades = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, b = a + 0.24;
    blades += `M${n(1398 + Math.cos(a) * 8)} ${n(582 + Math.sin(a) * 8)}L${n(1398 + Math.cos(a) * 27)} ${n(582 + Math.sin(a) * 27)}L${n(1398 + Math.cos(b) * 27)} ${n(582 + Math.sin(b) * 27)}L${n(1398 + Math.cos(b) * 8)} ${n(582 + Math.sin(b) * 8)}Z`;
  }
  out += path(blades, { fill: '#d6c6e0' });
  out += circle(1398, 582, 6, { fill: '#8f7fa3', stroke: OUT, 'stroke-width': 2 });
  return out;
}

interface CowOptions { graze?: boolean; fill?: string; face?: string; back?: string }

/** A cow facing left; x, y is the middle of its back. */
function cow(x: number, y: number, s: number, o: CowOptions = {}): string {
  const fill = o.fill ?? '#77413b', face = o.face ?? '#e8dcdc', back = o.back ?? '#b98a8e';
  const DARK = '#3f2a30';
  const t = (px: number, py: number) => [x + px * s, y + py * s] as const;
  const P = (v: number[]) => v.map((c, i) => (i % 2 ? y + c * s : x + c * s));
  let out = '';
  // far legs
  out += shard(P([-40, 30, -30, 30, -32, 70, -40, 70]), DARK) + shard(P([34, 30, 44, 30, 44, 70, 36, 70]), DARK);
  // body
  out += path(dSmooth(P([-58, 0, -40, -8, 0, -6, 40, -8, 60, 0, 64, 20, 56, 38, 20, 44, -30, 42, -56, 34, -62, 16]), true), { fill, ...ol(2) });
  out += flat(P([-56, 0, -40, -7, 0, -5, 40, -7, 58, 0, 30, 3, -20, 3]), back, 0.9);
  out += flat(P([-50, 34, -20, 30, 30, 32, 56, 36, 20, 44, -30, 42]), DARK, 0.55);
  // near legs
  out += shard(P([-52, 30, -40, 34, -44, 76, -52, 76]), fill) + shard(P([46, 30, 58, 26, 58, 76, 50, 76]), fill);
  out += ink(`M${n(x - 52 * s)} ${n(y + 34 * s)}V${n(y + 76 * s)}M${n(x + 58 * s)} ${n(y + 30 * s)}V${n(y + 76 * s)}`, 1.5);
  // tail
  out += ink(`M${n(x + 62 * s)} ${n(y + 2 * s)}q${n(8 * s)} ${n(14 * s)} ${n(4 * s)} ${n(44 * s)}`, 2.5, DARK);
  // head
  if (o.graze) {
    out += path(dSmooth(P([-52, 6, -66, 20, -80, 44, -84, 62, -72, 66, -62, 50, -50, 30]), true), { fill, ...ol(2) });
    out += shard(P([-80, 46, -70, 48, -72, 66, -84, 62]), face);
  } else {
    const [hx, hy] = t(-74, 6);
    out += path(dSmooth(P([-54, -2, -66, -8, -82, -8, -90, 4, -88, 22, -78, 30, -66, 22, -56, 16]), true), { fill, ...ol(2) });
    out += path(dSmooth(P([-74, -5, -84, -6, -90, 6, -88, 22, -79, 29, -76, 14]), true), { fill: face });
    out += shard(P([-66, -10, -56, -16, -58, -4]), fill) + shard(P([-88, -8, -96, -14, -90, -2]), fill);
    out += circle(hx - 4, hy, 1.8 * s, { fill: OUT }) + circle(hx - 12 * s, hy + 18 * s, 1.5 * s, { fill: '#b9878a' });
  }
  return out;
}

/** The herd bunched in front of the ranch. */
function herd(): string {
  const SH: CowOptions = { fill: '#5a4658', face: '#8f7f98', back: '#8f84a6' };
  let out = '';
  out += flat([1310, 870, 1500, 850, 1750, 852, 1880, 866, 1700, 884, 1450, 884], '#3a3138', 0.6);
  out += cow(1830, 764, 0.62, { back: '#a88a90', face: '#77413b' });
  out += cow(1440, 772, 0.5, { face: '#77413b' });
  out += cow(1628, 760, 0.66) + cow(1772, 770, 0.72);
  out += cow(1566, 772, 0.6) + cow(1696, 786, 0.6, SH);
  out += cow(1380, 790, 0.7, { ...SH, graze: true });
  out += cow(1840, 800, 0.74);
  out += cow(1458, 800, 0.8, { graze: true });
  out += cow(1582, 800, 1.0);
  out += cow(1736, 816, 0.98);
  // right-hand fence
  for (let x = 1880; x <= 2000; x += 40) out += line(x, 778, x, 808, { stroke: '#3a3040', 'stroke-width': 4 });
  out += line(1876, 786, 2000, 786, { stroke: '#3a3040', 'stroke-width': 3.5 }) + line(1876, 798, 2000, 798, { stroke: '#3a3040', 'stroke-width': 3.5 });
  return out;
}

/** Grey sagebrush. */
function sagebrush(x: number, y: number, w: number, h: number, seed: number): string {
  const r = rng(seed * 17 + 3);
  let out = '';
  for (let i = 0; i < 16; i++) {
    const cx = x + (r() - 0.5) * w, cy = y - (i / 16) * h * 0.7, rr = h * (0.26 + r() * 0.2);
    const p: number[] = [];
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2, q = rr * (k % 2 ? 0.7 : 1) * (0.85 + r() * 0.3);
      p.push(cx + Math.cos(a) * q * 1.3, cy + Math.sin(a) * q);
    }
    out += poly(p, { fill: i < 5 ? '#3f393c' : i % 3 === 0 ? '#8d8a86' : i % 3 === 1 ? '#6b6667' : '#565052' });
  }
  return out;
}

/** The muddy trail, its puddles and the rocks at the bottom of the frame. */
function foreground(): string {
  let out = '';
  out += flat([-20, 1060, 200, 1030, 480, 990, 640, 950, 800, 916, 960, 904, 1160, 916, 1400, 950, 1700, 990, 2010, 1010, 2010, 1140, -20, 1140], '#573b3f');
  out += flat([200, 1090, 760, 990, 1000, 960, 1300, 990, 1600, 1040, 1800, 1140, 200, 1140], '#473236');
  out += flat([700, 1000, 900, 956, 1100, 950, 1250, 972, 1050, 986, 860, 1010], '#685769');
  const puddle = (p: number[]) => flat(p, '#8a7a9c') + flat(p.map((v, i) => (i % 2 ? v - 3 : v)), '#c7b5d6');
  out += puddle([880, 934, 960, 920, 1080, 914, 1180, 918, 1100, 930, 1000, 934, 930, 944]);
  out += puddle([1010, 1010, 1100, 996, 1220, 992, 1300, 1002, 1220, 1016, 1110, 1022]);
  out += puddle([700, 1080, 800, 1066, 900, 1070, 860, 1086, 760, 1092]);
  out += puddle([1120, 1090, 1220, 1078, 1330, 1084, 1280, 1102, 1180, 1106]);
  out += ink('M620 1010q80 -22 150 -30M900 1050q100 -14 180 -6M1320 1040q80 4 150 26M560 1090q60 -10 110 -8', 3, '#2f2024', 0.7);
  // small stones
  const stone = (x: number, y: number, w: number, h: number) =>
    cut([x, y, x + w * 0.2, y - h, x + w * 0.7, y - h * 1.1, x + w, y - h * 0.2, x + w * 0.96, y], '#463847', 3.5) +
    shard([x + w * 0.2, y - h, x + w * 0.7, y - h * 1.1, x + w, y - h * 0.2, x + w * 0.6, y - h * 0.7], '#c9a8d8');
  out += stone(1160, 962, 90, 26) + stone(930, 1070, 70, 20) + stone(380, 1092, 80, 22) + stone(1040, 1124, 110, 34) + stone(346, 1012, 60, 26);
  // the big boulder bottom right
  out += cut([1470, 1140, 1500, 1060, 1560, 1010, 1680, 990, 1800, 1000, 1900, 1040, 1960, 1100, 1970, 1140], '#463847', 6);
  out += shard([1560, 1010, 1680, 990, 1800, 1000, 1900, 1040, 1800, 1030, 1700, 1020, 1620, 1034], '#d8bbdd');
  out += shard([1700, 1020, 1800, 1030, 1900, 1040, 1960, 1100, 1970, 1140, 1760, 1140], '#352d34');
  out += ink('M1620 1034L1600 1090L1640 1140M1700 1020L1740 1080', 4);
  // sagebrush and dry grass
  out += sagebrush(990, 892, 130, 50, 1) + sagebrush(1640, 968, 110, 44, 2) + sagebrush(1890, 1000, 100, 40, 3) + sagebrush(1380, 990, 70, 28, 4);
  const r = rng(91);
  const blade = (x: number, y: number, h: number, lean: number, fill: string) => poly([x - h * 0.08, y, x + lean * h, y - h, x + h * 0.08, y], { fill });
  for (let i = 0; i < 60; i++) {
    const x = 1880 + r() * 130, y = 1050 + r() * 100;
    const c = r();
    out += blade(x, y, 70 + r() * 90, 0.4 - r() * 1.1, c < 0.3 ? '#433a36' : c < 0.7 ? '#c9a05a' : '#a5794d');
  }
  for (let i = 0; i < 70; i++) {
    const x = 1200 + r() * 330, y = 930 + r() * 60 + (x - 1200) * 0.08;
    out += blade(x, y, 24 + r() * 40, 0.4 - r() * 1.0, r() < 0.3 ? '#433a36' : r() < 0.6 ? '#c9a05a' : '#a5794d');
  }
  for (let i = 0; i < 80; i++) {
    const x = 1230 + r() * 290, y = 1060 + r() * 80;
    out += blade(x, y, 50 + r() * 70, 0.4 - r() * 1.0, r() < 0.3 ? '#433a36' : r() < 0.6 ? '#c9a05a' : '#a5794d');
  }
  for (let i = 0; i < 0; i++) {
    const x = 1380 + r() * 110, y = 1100 + r() * 50;
    out += blade(x, y, 50 + r() * 60, 0.4 - r() * 1.0, r() < 0.4 ? '#433a36' : '#a5794d');
  }
  return out;
}

/** Water thrown up by a hoof. */
function splash(x: number, y: number, s: number, seed: number): string {
  const r = rng(seed * 7 + 5);
  let d = `M${n(x - 60 * s)} ${n(y)}`;
  const count = 9;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const px = x - 60 * s + t * 120 * s, h = (20 + r() * 60) * s * (1 - Math.abs(t - 0.5) * 1.2);
    d += `L${n(px - 3 * s + (t - 0.5) * 30 * s)} ${n(y - h)}L${n(px + 6 * s)} ${n(y - 4 * s)}`;
  }
  let out = path(d + `L${n(x + 60 * s)} ${n(y)}Z`, { fill: '#e9def4', stroke: '#b9a8d0', 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
  for (let i = 0; i < 12; i++) out += circle(x + (r() - 0.5) * 190 * s, y - r() * 90 * s, (1.5 + r() * 3) * s, { fill: '#e9def4' });
  return out;
}

/** The rearing horse and its rider, seen from behind; drawn in the scale of the design crop. */
function rider(): string {
  const HORSE = '#89403b', HLIT = '#a34c42', HDARK = '#5c2c30', COAT = '#8b5d48', CLIT = '#a87a58', CDARK = '#3c2a2c';
  let out = '';
  // tail
  out += cut([338, 486, 290, 498, 220, 536, 150, 588, 100, 652, 128, 640, 104, 706, 140, 680, 138, 768, 176, 700, 190, 748, 222, 680, 250, 712, 282, 640, 330, 592, 364, 540], '#9c4443', 5);
  out += shard([290, 520, 230, 560, 170, 620, 140, 680, 190, 640, 176, 700, 222, 640, 222, 680, 270, 610, 320, 560], '#c0584c');
  out += shard([330, 592, 282, 640, 250, 712, 262, 640, 300, 580, 350, 530, 364, 540], HDARK);
  // far hind leg
  out += cut([286, 540, 372, 556, 346, 640, 296, 700, 268, 770, 262, 822, 268, 838, 204, 842, 212, 800, 232, 730, 246, 660, 266, 600], '#4a2a30', 5);
  // far foreleg, tucked high
  out += cut([630, 318, 690, 320, 724, 336, 730, 362, 716, 398, 690, 402, 692, 372, 680, 352, 640, 356], '#5c2c30', 4);
  // near hind leg
  out += cut([366, 640, 486, 596, 506, 650, 466, 702, 446, 732, 430, 770, 444, 800, 464, 836, 404, 842, 394, 800, 378, 762, 384, 722, 356, 690], HORSE, 5);
  out += shard([404, 786, 440, 790, 464, 836, 404, 842, 396, 806], '#e8dcd6');
  out += shard([420, 826, 462, 824, 466, 840, 406, 844], '#2c2024');
  out += shard([366, 640, 420, 622, 400, 690, 392, 760, 378, 762, 384, 722, 356, 690], HDARK);
  // body
  out += blob([300, 500, 332, 468, 420, 440, 500, 436, 560, 400, 600, 332, 640, 300, 668, 332, 664, 400, 644, 452, 604, 502, 562, 542, 524, 582, 504, 640, 470, 690, 420, 700, 360, 684, 326, 640, 298, 580], HORSE, 5);
  out += flat([320, 510, 350, 480, 420, 456, 480, 470, 440, 520, 380, 580, 340, 590], HLIT);
  out += flat([560, 430, 610, 350, 650, 320, 660, 400, 640, 450, 600, 500, 566, 500], HLIT);
  out += flat([300, 560, 340, 620, 380, 670, 440, 694, 380, 690, 330, 650, 300, 600], HDARK);
  out += flat([500, 470, 560, 440, 580, 500, 540, 560, 510, 620, 480, 660, 490, 560], HDARK);
  // neck
  out += blob([500, 296, 520, 204, 570, 144, 622, 122, 652, 152, 642, 212, 652, 282, 664, 340, 600, 364, 540, 344], HORSE, 5);
  out += flat([600, 170, 640, 160, 634, 220, 644, 290, 650, 330, 610, 340, 600, 250], HLIT);
  // mane, whipped by the wind
  out += cut([604, 122, 566, 112, 540, 126, 558, 134, 506, 150, 540, 160, 488, 190, 524, 196, 472, 236, 510, 238, 464, 290, 500, 300, 540, 252, 572, 192, 602, 150], '#3a2030', 4);
  // head
  out += cut([590, 136, 604, 104, 616, 128, 622, 96, 636, 130, 658, 152, 682, 202, 702, 236, 698, 262, 672, 268, 650, 242, 622, 222, 600, 192], HORSE, 5);
  out += shard([640, 150, 658, 152, 682, 202, 700, 236, 680, 230, 660, 196], HLIT);
  out += shard([672, 246, 698, 240, 698, 262, 672, 268], '#4a2a30');
  out += circle(646, 166, 4, { fill: OUT });
  // bridle and reins
  out += ink('M628 134L684 234M654 206L690 214M650 240L676 244M626 150L650 240', 3.5, '#2c1c20');
  out += circle(676, 240, 5, { fill: '#c9a05a', stroke: OUT, 'stroke-width': 1.5 }) + circle(636, 146, 4, { fill: '#c9a05a', stroke: OUT, 'stroke-width': 1.5 });
  out += ink('M676 244C630 268 560 246 504 216', 4, '#2c1c20');
  // near foreleg with its white sock
  out += cut([616, 362, 680, 350, 742, 362, 768, 382, 762, 422, 748, 452, 758, 482, 748, 518, 714, 522, 708, 492, 722, 456, 728, 412, 700, 402, 650, 412], HORSE, 5);
  out += shard([722, 452, 748, 452, 758, 482, 710, 490], '#e8dcd6');
  out += cut([708, 490, 758, 482, 748, 520, 714, 524], '#2c2024', 3);
  out += shard([650, 396, 700, 388, 740, 398, 728, 412, 700, 402, 650, 412], HDARK);
  // coat tails flaring back in the wind
  out += cut([300, 170, 270, 230, 230, 280, 120, 310, 40, 345, 30, 365, 80, 375, 110, 420, 50, 435, 80, 460, 170, 490, 250, 470, 300, 440, 380, 400, 420, 330, 440, 250, 450, 170], COAT, 5);
  out += shard([230, 280, 120, 310, 40, 345, 36, 354, 126, 322, 236, 292], '#ecd6c4');
  out += shard([112, 418, 56, 432, 60, 437, 140, 418, 236, 378, 300, 340, 230, 370], '#ecd6c4');
  out += shard([80, 375, 110, 420, 230, 372, 300, 340, 330, 290, 250, 320, 150, 356], '#9a6c50');
  out += shard([110, 420, 50, 435, 80, 460, 170, 490, 250, 470, 300, 440, 380, 400, 400, 350, 330, 400, 240, 430, 170, 450], CDARK);
  out += shard([300, 300, 340, 290, 330, 350, 290, 380, 250, 400, 280, 340], CDARK);
  out += ink('M270 230L250 320M330 250L300 340M130 330L80 375', 3.5);
  // saddle skirt
  out += cut([420, 340, 470, 316, 530, 330, 548, 380, 520, 410, 450, 396], '#4a2a30', 4);
  // trousers and boot
  out += cut([420, 300, 520, 306, 562, 356, 588, 428, 604, 470, 562, 492, 530, 424, 470, 384, 420, 362], '#423847', 5);
  out += shard([470, 312, 520, 310, 560, 360, 584, 428, 560, 420, 530, 360], '#4f4560');
  out += cut([562, 474, 606, 456, 626, 482, 656, 478, 654, 500, 592, 528, 574, 502], '#5a3a35', 4);
  out += ink('M600 440L620 500M586 500L640 474', 3, '#2c1c20');
  out += circle(634, 492, 5, { fill: '#8f7fa3', stroke: OUT, 'stroke-width': 1.5 });
  // bedroll behind the saddle
  out += cut([296, 432, 440, 384, 476, 398, 472, 432, 322, 470, 298, 462], '#c9a37a', 4);
  out += shard([296, 432, 440, 384, 462, 390, 310, 442], '#ecd6c4');
  out += circle(456, 406, 27, { fill: '#c9a37a', stroke: OUT, 'stroke-width': 4 });
  out += ink('M456 406m-17 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0M456 406m-8 0a8 8 0 1 0 16 0', 2.5);
  out += ink('M340 420L352 460M392 402L404 446', 5, '#6e4e44');
  // saddlebag
  out += cut([468, 438, 546, 416, 578, 500, 512, 528, 482, 502], '#684447', 4);
  out += cut([468, 438, 546, 416, 560, 456, 526, 478, 484, 470], '#7c5257', 3.5);
  out += rect(518, 462, 12, 20, { fill: '#c9a05a', stroke: OUT, 'stroke-width': 2, transform: 'rotate(-18 524 472)' });
  // torso
  out += cut([288, 162, 330, 126, 400, 116, 446, 136, 470, 200, 442, 262, 432, 322, 300, 332, 268, 242], '#916654', 5);
  out += shard([330, 130, 400, 118, 440, 138, 410, 150, 350, 150], CLIT);
  out += shard([288, 162, 320, 150, 310, 240, 330, 330, 300, 332, 268, 242], CDARK);
  out += ink('M372 150L380 320M410 150L440 250', 3);
  out += cut([296, 242, 352, 234, 356, 256, 300, 264], '#a87a58', 3);
  out += circle(310, 252, 3, { fill: '#e2c690' }) + circle(342, 246, 3, { fill: '#e2c690' });
  // arm reaching for the reins
  out += cut([436, 148, 470, 178, 502, 198, 512, 224, 482, 238, 440, 218, 420, 182], COAT, 5);
  out += shard([440, 218, 482, 238, 512, 224, 480, 222, 448, 200], CDARK);
  out += circle(500, 214, 11, { fill: '#b98060', stroke: OUT, 'stroke-width': 3 });
  // head and hat
  out += cut([348, 96, 440, 94, 442, 124, 420, 134, 372, 132, 350, 120], '#2c2026', 4);
  out += shard([424, 100, 440, 100, 440, 122, 426, 126], '#9a6a50');
  out += cut([322, 90, 360, 78, 440, 72, 478, 80, 462, 98, 400, 104, 350, 102], '#764746', 5);
  out += cut([362, 82, 368, 50, 396, 40, 420, 48, 434, 50, 438, 78], '#764746', 5);
  out += shard([396, 42, 420, 48, 434, 50, 438, 78, 420, 76], '#8f5a56');
  out += shard([364, 72, 438, 68, 438, 80, 362, 84], '#3c2a2c');
  out += shard([330, 92, 400, 96, 460, 92, 462, 98, 400, 104, 350, 102], '#4a2e32');
  return out;
}

/** Slanted rain over the whole frame. */
function rain(): string {
  const r = rng(404);
  let pale = '', white = '';
  for (let i = 0; i < 330; i++) {
    const x = r() * 2200 - 40, y = r() * 1180 - 60, len = 50 + r() * 110;
    const seg = `M${n(x)} ${n(y)}l${n(-len * 0.3)} ${n(len)}`;
    if (i % 4 === 0) white += seg; else pale += seg;
  }
  return path(pale, { fill: 'none', stroke: '#cfc2e6', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.45 }) +
    path(white, { fill: 'none', stroke: '#efe6fa', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.7 });
}

/** The storm cloud with a bolt, for the weather card. */
function stormIcon(cx: number, cy: number): string {
  let out = puff([cx - 20, cy - 2, cx - 14, cy - 14, cx - 2, cy - 18, cx + 10, cy - 14, cx + 20, cy - 4, cx + 14, cy + 6, cx - 14, cy + 6], INK, undefined, 0.6);
  out += poly([cx + 2, cy + 6, cx - 8, cy + 20, cx - 1, cy + 20, cx - 6, cy + 32, cx + 9, cy + 14, cx + 2, cy + 14, cx + 8, cy + 6], { fill: INK, stroke: '#f6e2c2', 'stroke-width': 1.5 });
  return out;
}

/** The weather card: the icon, then the weather and the wind on one line. */
function weatherCard(): string {
  const o = { face: 'italicBold', weight: 19 } as const;
  const x0 = 1673, cap = 19, base = 54;
  const w = textWidth('Storm', cap, o);
  return paper(1593, 17, 392, 60, { seed: 11 }) + stormIcon(1634, 40) +
    text('Storm', x0, base, cap, o) + circle(x0 + w + 13, base - 8, 3, { fill: INK }) + text('Wind NW 40 km/h', x0 + w + 26, base, cap, { ...o, track: 0.6 });
}

/** The storm scene without any interface. */
export function stormScene(): string {
  return [
    sky(), thunderhead(), farLand(), lightning(),
    g({ transform: 'translate(0 280) scale(0.71)' }, mesa()),
    plain(), ranch(), herd(),
    foreground(),
    g({ transform: 'translate(0 280) scale(0.71)' }, leftSlope()),
    splash(800, 912, 1, 1), splash(520, 1052, 0.8, 2), splash(660, 1050, 0.7, 3),
    g({ transform: 'translate(348 435) scale(0.73 0.735)' }, rider()),
    rain(),
  ].join('');
}

export function render(): string {
  return svgDoc([
    stormScene(),
    g({ transform: 'translate(1000 46) scale(1.05) translate(-1000 -46)' }, compass()),
    weatherCard(),
  ]);
}
