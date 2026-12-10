// Postcard mode: the view framed as a printed postcard, with the controls that restyle and export it.
// Design: Screen-design-for-Dustline-POSTCARD-M.png
import {
  EVENING, FACES, INK, circle, clip, cloud, dPoly, dSmooth, g, line, n, path, poly, rect, riderBack, rng, rule, shrubs, star, svgDoc, text, textWidth,
} from '@dustline/render';
import type { TextOptions } from '@dustline/render';
import { bigMesa, place, vistaForeground, vistaHillside, vistaLand, vistaSky } from './vista.ts';

const SHEET = '#f3dfb8';
const CARD = '#f7e6c6';
const FIELD = '#fcf3df';
/** The soft brown ink of the control panel. */
const BROWN = '#4a2e22';
const POSTMARK = '#6b4233';
const TITLE_RED = '#9c3222';
const TEAL = '#2a7f7a';
const TEAL_PALE = '#7fd3c4';

/**
 * A run made to span exactly `width` pixels, as measured on the design: the letters are widened a
 * little first, then spaced out (or squeezed) to cover the rest.
 */
function fit(s: string, x: number, y: number, size: number, width: number, o: TextOptions = {}, stretch = 1.3): string {
  const base = typeof o.face === 'object' ? o.face : FACES[o.face ?? 'slab'];
  const first = textWidth(s, size, o);
  const face = { ...base, wide: base.wide * Math.max(1, Math.min(stretch, width / first)) };
  const opts = { ...o, face };
  const natural = textWidth(s, size, opts);
  const perTrack = (textWidth(s, size, { ...opts, track: 10 }) - natural) / 10;
  const track = perTrack > 0 ? Math.max(-4, (width - natural) / perTrack) : 0;
  return text(s, x, y, size, { ...opts, track, maxWidth: width });
}

/** Path for a frame whose corners are scooped inward. */
function dScooped(x: number, y: number, w: number, h: number, c: number): string {
  const x1 = x + w, y1 = y + h;
  return `M${n(x + c)} ${n(y)}L${n(x1 - c)} ${n(y)}A${n(c)} ${n(c)} 0 0 0 ${n(x1)} ${n(y + c)}L${n(x1)} ${n(y1 - c)}`
    + `A${n(c)} ${n(c)} 0 0 0 ${n(x1 - c)} ${n(y1)}L${n(x + c)} ${n(y1)}A${n(c)} ${n(c)} 0 0 0 ${n(x)} ${n(y1 - c)}`
    + `L${n(x)} ${n(y + c)}A${n(c)} ${n(c)} 0 0 0 ${n(x + c)} ${n(y)}Z`;
}

/** Path for a frame whose corners are cut off. */
function dCut(x: number, y: number, w: number, h: number, c: number): string {
  return dPoly([x + c, y, x + w - c, y, x + w, y + c, x + w, y + h - c, x + w - c, y + h, x + c, y + h, x, y + h - c, x, y + c]);
}

const at = (cx: number, cy: number, ...children: string[]) => g({ transform: `translate(${n(cx)} ${n(cy)})` }, ...children);
const pen = (w: number, stroke: string = BROWN) => ({ stroke, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const);

// ---- the picture ----

const VIEW = { x: 38, y: 42, w: 1352, h: 850 };

/** The canyon view on the card: the open-country vista at evening with the rider on the trail. */
function picture(): string {
  const p = EVENING;
  const s = VIEW.h / 1131;
  const view = clip('postcard-view', rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h, { rx: 9 }));
  const put = (...parts: string[]) => place(VIEW.x - 62, VIEW.y, s, ...parts);
  // the clouds are the card's own: a small bank on the left and a tall one piled up on the right
  const clouds = cloud(322, 186, 310, 60, p, 3) + cloud(1168, 236, 210, 70, p, 14) + cloud(700, 262, 660, 150, p, 5)
    + cloud(905, 298, 170, 11, p, 8) + cloud(1150, 320, 90, 11, p, 9) + cloud(1300, 316, 80, 10, p, 12);
  // the river runs wider on the card than on the riding screen
  const river = path(dSmooth([1226, 730, 1400, 700, 1600, 682, 1800, 658, 1930, 640, 1964, 612, 1800, 598, 1650, 588, 1560, 590,
    1680, 606, 1800, 622, 1856, 642, 1790, 676, 1650, 712, 1500, 748, 1350, 766, 1250, 758], true), { fill: p.water })
    + path('M1300 732L1470 712M1500 724L1690 696M1560 704L1770 678M1690 628L1840 640M1400 744L1540 730M1740 664L1850 650M1620 600L1760 612',
      { fill: 'none', stroke: p.waterLit, 'stroke-width': 4.5, 'stroke-linecap': 'round' })
    + shrubs(1240, 768, 1520, 756, 10, 13, p.tree, p.treeLit, 21) + shrubs(1180, 716, 1400, 694, 8, 12, p.tree, p.treeLit, 23)
    + shrubs(1560, 676, 1800, 650, 8, 10, p.tree, p.treeLit, 25) + shrubs(1820, 690, 2000, 676, 6, 11, p.tree, p.treeLit, 27);
  // Gallows Canyon's own butte: three towers on a banded skirt, standing before the far ridge
  const butte = poly([1010, 466, 1120, 430, 1190, 398, 1222, 372, 1330, 372, 1362, 400, 1392, 420, 1392, 466], { fill: '#d9603f' })
    + poly([1222, 372, 1330, 372, 1362, 400, 1392, 420, 1392, 432, 1350, 414, 1322, 388, 1228, 388, 1196, 410, 1120, 442, 1120, 430, 1190, 398], { fill: '#f0a472' })
    + poly([1150, 440, 1392, 440, 1392, 450, 1120, 452], { fill: '#f3c08a' })
    + poly([1228, 374, 1226, 326, 1236, 312, 1262, 308, 1272, 316, 1276, 374], { fill: '#e2683f' })
    + poly([1262, 308, 1272, 316, 1276, 374, 1290, 374, 1288, 334, 1280, 330], { fill: '#8f5a8a' })
    + poly([1290, 374, 1290, 338, 1298, 330, 1308, 332, 1312, 374], { fill: '#e2683f' })
    + poly([1312, 374, 1312, 334, 1320, 326, 1334, 330, 1338, 374], { fill: '#c9553c' })
    + poly([1152, 398, 1154, 372, 1162, 366, 1170, 372, 1174, 398], { fill: '#c9553c' })
    + path('M1010 466L1120 430L1190 398L1222 372L1228 374L1226 326L1236 312L1262 308L1272 316L1280 330L1288 334L1290 338L1298 330L1308 332L1312 334L1320 326L1334 330L1338 374L1362 400L1392 420',
      { fill: 'none', stroke: '#6b3440', 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
  // cloud shadow lying across the far fields, and the sage behind the near boulder
  const shade = poly([760, 508, 900, 498, 1060, 506, 1150, 520, 1100, 536, 960, 532, 900, 544, 800, 530], { fill: '#8a5a6a', opacity: 0.75 })
    + poly([1270, 596, 1392, 586, 1392, 628, 1300, 622], { fill: '#8a5a6a', opacity: 0.75 });
  const r = rng(77);
  let sage = '';
  for (let i = 0; i < 26; i++) {
    const x = 1096 + r() * 190, h = 60 + r() * 80, lean = (x - 1190) * 0.35 + (r() - 0.5) * 30;
    sage += poly([x - 9, 852, x + lean, 852 - h, x + 9, 852], { fill: i % 3 === 0 ? '#6f7550' : i % 3 === 1 ? '#8c8f63' : '#a5a476', stroke: '#4a4a34', 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
  }
  const boulder = poly([936, 872, 962, 800, 1010, 762, 1090, 752, 1128, 790, 1150, 892, 930, 892], { fill: '#e3a070', stroke: BROWN, 'stroke-width': 3.5, 'stroke-linejoin': 'round' })
    + poly([1010, 762, 1090, 752, 1128, 790, 1150, 892, 1090, 892, 1076, 800], { fill: '#c57c58' })
    + poly([962, 800, 1010, 762, 1076, 800, 1040, 806], { fill: '#f1bd8c' });
  return `<defs>${view.def}</defs>`
    + g({ 'clip-path': view.ref },
      put(vistaSky(p, [68, 196, 306, 382, 470, 700], false)), clouds,
      put(vistaLand(p, { waypoint: false })), butte, shade, put(river, bigMesa(p), vistaHillside(p), vistaForeground(p)), sage, boulder, put(riderBack(752, 1030, 0.94)))
    + rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h, { rx: 9, fill: 'none', stroke: BROWN, 'stroke-width': 2 });
}

// ---- the printed foot of the card ----

/** A small butte on its talus, used on the postmark and the stamp. `x,y` is the middle of its base. */
function butteMark(x: number, y: number, s: number, fill: string, pale: string): string {
  const k = (p: number[]) => p.map((v, i) => (i % 2 ? y + v * s : x + v * s));
  return poly(k([-62, 0, -30, -14, -20, -22, -18, -50, -12, -58, -2, -58, 0, -64, 12, -66, 16, -56, 22, -54, 24, -22, 34, -14, 62, 0]), { fill })
    + poly(k([-14, -52, -6, -54, -4, -26, -12, -24]), { fill: pale }) + poly(k([4, -60, 11, -61, 12, -26, 5, -26]), { fill: pale })
    + poly(k([-34, -11, 0, -18, 30, -12, 8, -8, -10, -7]), { fill: pale })
    + path(`M${n(x - 70 * s)} ${n(y + 4 * s)}L${n(x + 70 * s)} ${n(y + 4 * s)}M${n(x - 52 * s)} ${n(y + 12 * s)}L${n(x + 56 * s)} ${n(y + 12 * s)}M${n(x - 30 * s)} ${n(y + 20 * s)}L${n(x + 36 * s)} ${n(y + 20 * s)}`,
      { stroke: fill, 'stroke-width': 3.2 * s, 'stroke-linecap': 'round', fill: 'none' });
}

/** The round cancellation mark with its wavy lines. */
function postmark(): string {
  const cx = 118, cy = 1000;
  let waves = '';
  for (let i = 0; i < 6; i++) {
    const y = 944 + i * 15;
    waves += `M162 ${y + 10}C184 ${y - 6} 204 ${y + 22} 226 ${y + 6}S262 ${y - 2} 278 ${y - 8 + i}`;
  }
  return path(waves, pen(2.6, POSTMARK))
    + circle(cx, cy, 80, { fill: CARD, stroke: POSTMARK, 'stroke-width': 3.2 })
    + circle(cx, cy, 70, { fill: 'none', stroke: POSTMARK, 'stroke-width': 1.4 })
    + butteMark(cx, cy + 22, 1.05, POSTMARK, CARD)
    + path('M66 1040C90 1046 150 1046 172 1038M82 1052C104 1058 140 1058 158 1050', pen(2.4, POSTMARK));
}

/** The DUSTLINE stamp with its perforated edge. */
function stamp(): string {
  const x = 1196, y = 920, w = 191, h = 158;
  let teeth = '';
  for (let px = x + 7; px < x + w - 2; px += 11.1) teeth += circle(px, y, 3.6, { fill: CARD }) + circle(px, y + h, 3.6, { fill: CARD });
  for (let py = y + 7; py < y + h - 2; py += 11.1) teeth += circle(x, py, 3.6, { fill: CARD }) + circle(x + w, py, 3.6, { fill: CARD });
  return rect(x, y, w, h, { fill: '#f1dcb4', stroke: POSTMARK, 'stroke-width': 1.5 }) + teeth
    + rect(x + 13, y + 15, w - 26, h - 30, { fill: '#f6e6c6', stroke: POSTMARK, 'stroke-width': 2.2 })
    + butteMark(x + w / 2 + 4, 1002, 0.9, POSTMARK, '#f6e6c6')
    + line(x + 20, 1022, x + w - 20, 1022, { stroke: POSTMARK, 'stroke-width': 1.5 })
    + fit('DUSTLINE', 1238, 1051, 20, 107, { fill: BROWN })
    + star(1224, 1041, 6.5, BROWN) + star(1358, 1041, 6.5, BROWN);
}

function card(): string {
  let out = path(dScooped(14, 18, 1396, 1094, 16), { fill: CARD, stroke: BROWN, 'stroke-width': 2.5 });
  out += path(dScooped(21, 25, 1382, 1080, 13), { fill: 'none', stroke: BROWN, 'stroke-width': 1, opacity: 0.6 });
  out += picture();
  out += postmark();
  out += fit('GREETINGS FROM', 448, 955, 34, 507, {}, 1.75);
  out += rule(315, 422, 936, { width: 2.2 }) + rule(330, 422, 944, { width: 1.2 });
  out += rule(985, 1095, 936, { width: 2.2 }) + rule(985, 1080, 944, { width: 1.2 });
  out += fit('GALLOWS CANYON', 288, 1065, 93, 875, { fill: TITLE_RED });
  out += stamp();
  return out;
}

// ---- panel icons ----

function iconClock(): string {
  return circle(0, 0, 18, pen(4)) + path('M0 -11L0 1L8 7', pen(3.6));
}

const CLOUD = 'M-19 9C-28 9 -29 -3 -19 -4C-19 -15 -4 -19 1 -10C8 -17 21 -11 18 -2C27 -1 26 9 18 9Z';

function iconCloudOutline(): string {
  return g({ transform: 'scale(1.12)' }, path(CLOUD, pen(3.6)));
}

function iconSun(): string {
  let rays = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    rays += `M${n(Math.cos(a) * 17)} ${n(Math.sin(a) * 17)}L${n(Math.cos(a) * 25)} ${n(Math.sin(a) * 25)}`;
  }
  return circle(0, 0, 10.5, pen(3.2)) + path(rays, pen(3.2));
}

function iconClouds(): string {
  return at(0, 3, path(CLOUD, { fill: BROWN }));
}

function iconRain(): string {
  return at(0, -6, path(CLOUD, { fill: BROWN })) + path('M-13 10L-17 20M-4 10L-8 20M5 10L1 20M14 10L10 20', pen(2.6));
}

function iconDust(): string {
  return path('M-26 -8L2 -8C12 -8 12 -20 3 -19M-18 1L14 1C26 1 26 -13 16 -12M-26 10L4 10C13 10 13 20 5 19', pen(2.8))
    + path('M-30 1L-24 1M-30 -15L-20 -15M10 10L22 10', pen(2.4));
}

function iconSnow(): string {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    const c = Math.cos(a), s = Math.sin(a);
    const p = (r: number, t: number) => `${n(c * r - s * t)} ${n(s * r + c * t)}`;
    d += `M0 0L${p(22, 0)}M${p(12, 0)}L${p(19, 7)}M${p(12, 0)}L${p(19, -7)}`;
  }
  return path(d, pen(3.6));
}

function iconPencil(): string {
  return g({ transform: 'rotate(45)' },
    path(dPoly([-6, -24, 6, -24, 6, 12, 0, 24, -6, 12]), { fill: BROWN, stroke: BROWN, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }),
    path('M-6 -15L6 -15', { stroke: CARD, 'stroke-width': 2.6 }), poly([-3.2, 14, 3.2, 14, 0, 21], { fill: CARD }));
}

function iconEyeOff(): string {
  const soft = '#7a5c4c';
  return path('M-25 0C-15 -16 15 -16 25 0C15 16 -15 16 -25 0Z', pen(3.2, soft)) + circle(0, 0, 8, pen(3.2, soft))
    + path('M-19 17L19 -17', pen(3.4, soft));
}

function iconDownload(fill: string): string {
  return path('M0 -17L0 5M-9 -4L0 6L9 -4', pen(4, fill)) + path('M-15 5L-15 16L15 16L15 5', pen(4, fill));
}

// ---- the control panel ----

/** The time-of-day bar: flat bands from dawn blue through evening orange to night. */
function dayBar(x: number, y: number, w: number, h: number): string {
  const stops: [number, [number, number, number]][] = [
    [0, [84, 128, 200]], [0.1, [150, 150, 205]], [0.22, [236, 176, 170]], [0.36, [247, 178, 96]], [0.5, [245, 150, 40]],
    [0.6, [236, 104, 40]], [0.68, [150, 84, 110]], [0.8, [98, 80, 150]], [0.92, [52, 60, 130]], [1, [40, 50, 116]],
  ];
  const view = clip('postcard-day', rect(x, y, w, h, { rx: h / 2 }));
  const bands = 38;
  let out = '';
  for (let i = 0; i < bands; i++) {
    const t = (i + 0.5) / bands;
    let k = 0;
    while (k < stops.length - 2 && stops[k + 1]![0] < t) k++;
    const [t0, c0] = stops[k]!, [t1, c1] = stops[k + 1]!;
    const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    const c = c0.map((v, j) => Math.round(v + (c1[j]! - v) * u));
    out += rect(x + (w * i) / bands, y, w / bands + 0.6, h, { fill: `rgb(${c[0]},${c[1]},${c[2]})` });
  }
  return `<defs>${view.def}</defs>` + g({ 'clip-path': view.ref }, out)
    + rect(x, y, w, h, { rx: h / 2, fill: 'none', stroke: BROWN, 'stroke-width': 2.5 });
}

/** One weather choice: a small tile with an icon above its name. */
function weatherTile(x0: number, x1: number, label: string, width: number, icon: string, on = false): string {
  const y = 402, h = 116, cx = (x0 + x1) / 2;
  return rect(x0 + 2, y + 3, x1 - x0, h, { rx: 9, fill: INK, opacity: on ? 0.22 : 0 })
    + rect(x0, y, x1 - x0, h, { rx: 9, fill: on ? TEAL_PALE : FIELD, stroke: on ? '#1f4f4a' : BROWN, 'stroke-width': on ? 3 : 2 })
    + at(cx, 442, icon)
    + fit(label, cx - width / 2, 497, 20, width, { face: 'italic', weight: 13, fill: BROWN });
}

function heading(s: string, x: number, y: number, width: number, size = 28): string {
  return fit(s, x, y, size, width, { fill: BROWN });
}

function exportButton(x: number, label: string): string {
  const y = 904, w = 253, h = 82;
  return rect(x + 3, y + 4, w, h, { rx: 9, fill: INK, opacity: 0.25 })
    + rect(x, y, w, h, { rx: 9, fill: TEAL, stroke: '#173f3c', 'stroke-width': 3.5 })
    + rect(x + 6, y + 6, w - 12, h - 12, { rx: 6, fill: 'none', stroke: '#8fd0c4', 'stroke-width': 1.6, opacity: 0.85 })
    + at(x + 41, y + 39, iconDownload('#f6ebcf'))
    + fit(label, x + 74, y + 53, 26, 155, { fill: '#f6ebcf' });
}

function panel(): string {
  const thin = { width: 1.6, stroke: BROWN } as const;
  let out = path(dScooped(1427, 18, 559, 1090, 16), { fill: CARD, stroke: BROWN, 'stroke-width': 2.5 });
  out += path(dScooped(1434, 25, 545, 1076, 13), { fill: 'none', stroke: BROWN, 'stroke-width': 1, opacity: 0.6 });

  // name plate and mode banner
  out += path(dScooped(1540, 36, 335, 64, 9), { fill: FIELD, stroke: BROWN, 'stroke-width': 2.5 });
  out += path(dScooped(1546, 42, 323, 52, 7), { fill: 'none', stroke: BROWN, 'stroke-width': 1, opacity: 0.7 });
  out += fit('DUSTLINE', 1587, 90, 44, 245, { fill: BROWN }) + star(1563, 68, 8.5, BROWN) + star(1852, 68, 8.5, BROWN);
  out += path(dCut(1553, 115, 307, 41, 8), { fill: '#5c3a2c' });
  out += fit('POSTCARD MODE', 1578, 147, 22, 256, { fill: SHEET });
  out += rule(1458, 1540, 132, { ...thin, width: 2.2 }) + rule(1474, 1540, 139, thin);
  out += rule(1875, 1955, 132, { ...thin, width: 2.2 }) + rule(1875, 1940, 139, thin);

  // time of day
  out += at(1481, 207, iconClock()) + heading('TIME OF DAY', 1523, 220, 195);
  out += fit('Dawn', 1456, 271, 21, 64, { face: 'italic', weight: 14, fill: BROWN });
  out += dayBar(1540, 250, 342, 26);
  out += circle(1754, 263, 17, { fill: FIELD, stroke: BROWN, 'stroke-width': 3 });
  out += fit('Night', 1899, 271, 21, 63, { face: 'italic', weight: 14, fill: BROWN });
  out += rule(1450, 1968, 321, thin);

  // weather
  out += at(1477, 361, iconCloudOutline()) + heading('WEATHER', 1525, 373, 151);
  out += weatherTile(1451, 1548, 'Clear', 58, iconSun(), true);
  out += weatherTile(1559, 1656, 'Clouds', 72, iconClouds());
  out += weatherTile(1666, 1759, 'Rain', 50, iconRain());
  out += weatherTile(1769, 1863, 'Dust', 50, iconDust());
  out += weatherTile(1873, 1967, 'Snow', 57, iconSnow());
  out += rule(1450, 1968, 555, thin);

  // caption
  out += at(1478, 592, iconPencil()) + heading('CAPTION', 1519, 605, 133, 27);
  out += rect(1450, 629, 518, 98, { rx: 11, fill: FIELD, stroke: BROWN, 'stroke-width': 2 });
  const plain = { ...FACES.slabLight, weight: 12, serif: 0, serifWeight: 0, round: true };
  out += fit('GREETINGS FROM GALLOWS CANYON', 1468, 670, 19, 419, { face: plain, fill: BROWN });
  out += text('28 / 80', 1953, 714, 15, { face: plain, fill: '#8c7662', anchor: 'end' });
  out += rule(1450, 1968, 764, thin);

  // hide interface
  out += at(1485, 808, iconEyeOff()) + heading('HIDE INTERFACE', 1532, 820, 234, 27);
  out += rect(1875, 787, 85, 44, { rx: 22, fill: '#b5ab9b', stroke: BROWN, 'stroke-width': 2.5 });
  out += circle(1897, 809, 19, { fill: FIELD, stroke: BROWN, 'stroke-width': 2.5 });
  out += rule(1450, 1968, 866, thin);

  // export
  out += exportButton(1447, 'EXPORT SVG') + exportButton(1719, 'EXPORT PNG');
  out += fit('Vector — sharp at any size', 1545, 1052, 21, 325, { face: 'italic', weight: 14, fill: BROWN });
  out += rule(1462, 1530, 1045, thin) + rule(1885, 1955, 1045, thin);
  return out;
}

export function render(): string {
  return svgDoc([rect(0, 0, 2000, 1131, { fill: SHEET }), card(), panel()]);
}
