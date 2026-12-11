// Postcard mode: the view framed as a printed postcard, with the controls that restyle and export it.
// Design: Screen-design-for-Dustline-POSTCARD-M.png
import {
  EVENING, FACES, INK, circle, clip, cloud, dPoly, g, line, n, path, poly, rect, riderBack, rule, star, svgDoc, text, textWidth,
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
  // the whole view is fitted to the card's width; the rider keeps true proportions
  const put = (...parts: string[]) => g({ transform: `translate(${VIEW.x} ${VIEW.y}) scale(${VIEW.w / 2000} ${s})` }, ...parts);
  // the clouds are the card's own: a small bank on the left and a tall one piled up on the right
  // cloud tones as the postcard design shows them
  const cp = { ...p, cloudLit: '#fde1be', cloudShade: '#816e88' };
  const clouds = cloud(322, 186, 310, 60, cp, 3) + cloud(1168, 236, 210, 70, cp, 14) + cloud(700, 262, 660, 150, cp, 5)
    + cloud(905, 298, 170, 11, cp, 8) + cloud(1150, 320, 90, 11, cp, 9) + cloud(1300, 316, 80, 10, cp, 12);
  return `<defs>${view.def}</defs>`
    + g({ 'clip-path': view.ref },
      put(vistaSky(p, [68, 196, 306, 382, 470, 700], false)), clouds,
      put(vistaLand(p, { waypoint: false }), bigMesa(p), vistaHillside(p), vistaForeground(p)),
      place(VIEW.x - 31, VIEW.y, s, riderBack(752, 1030, 0.94)))
    + rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h, { rx: 9, fill: 'none', stroke: BROWN, 'stroke-width': 2 });
}

// ---- the printed foot of the card ----

/** The butte as a printed mark: spires on a skirt, standing on a spread of ground. `x,y` is the middle of its base. */
function butteMark(x: number, y: number, s: number, fill: string, pale: string): string {
  const k = (p: number[]) => p.map((v, i) => (i % 2 ? y + v * s : x + v * s));
  return poly(k([-88, 0, -88, -6, -62, -13, -55, -17, -43, -17, -30, -24, -18, -30, -22, -32, -23, -48, -21, -50, -18, -49, -16, -34, -12, -36, -11, -58, -9, -61, -1, -61, 1, -58,
    2, -40, 3, -58, 5, -61, 12, -61, 14, -57, 16, -36, 19, -33, 20, -44, 22, -46, 25, -44, 27, -30, 40, -24, 52, -17, 72, -12, 88, -8, 88, 0]), { fill })
    + poly(k([-44, -17.6, 42, -17.6, 42, -16.4, -44, -16.4]), { fill: pale })
    + poly(k([-8, -15, -4, -15, -24, -3, -40, -1]), { fill: pale }) + poly(k([2, -15, 5, -15, 14, -6, 9, -7]), { fill: pale })
    + poly(k([8, -30, 10, -30, 20, -18, 17, -18]), { fill: pale }) + poly(k([-2, -38, -1, -38, 0, -22, -2, -22]), { fill: pale });
}

/** The round cancellation mark with its wavy lines. */
function postmark(): string {
  const cx = 116, cy = 1000;
  let waves = '';
  for (let i = 0; i < 6; i++) {
    const y = 944 + i * 15;
    waves += `M162 ${y + 10}C184 ${y - 6} 204 ${y + 22} 226 ${y + 6}S262 ${y - 2} 278 ${y - 8 + i}`;
  }
  const inside = clip('postcard-mark', circle(cx, cy, 67));
  return `<defs>${inside.def}</defs>` + path(waves, pen(2.6, POSTMARK))
    + circle(cx, cy, 78, { fill: CARD, stroke: POSTMARK, 'stroke-width': 3.2 })
    + circle(cx, cy, 68, { fill: 'none', stroke: POSTMARK, 'stroke-width': 1.4 })
    + g({ 'clip-path': inside.ref },
      butteMark(cx + 4, 1024, 0.84, POSTMARK, CARD),
      poly([40, 1027, 196, 1027, 180, 1042, 150, 1054, 110, 1068, 76, 1056, 50, 1040], { fill: POSTMARK }),
      path('M112 1029L150 1043M128 1029L166 1038M96 1034L126 1048', pen(1.6, CARD)));
}

/** The DUSTLINE stamp with its scalloped edge. */
function stamp(): string {
  const x = 1196, y = 920, w = 191, h = 158;
  const across = 16, down = 13, a = 3.4;
  const wave = (count: number, dx: number, dy: number) => {
    let d = '';
    for (let i = 0; i < count; i++) {
      d += dx !== 0 ? `q${n(dx / 4)} ${-a * Math.sign(dx)} ${n(dx / 2)} 0q${n(dx / 4)} ${a * Math.sign(dx)} ${n(dx / 2)} 0`
        : `q${a * Math.sign(dy)} ${n(dy / 4)} 0 ${n(dy / 2)}q${-a * Math.sign(dy)} ${n(dy / 4)} 0 ${n(dy / 2)}`;
    }
    return d;
  };
  const edge = `M${x} ${y}` + wave(across, w / across, 0) + wave(down, 0, h / down) + wave(across, -w / across, 0) + wave(down, 0, -h / down) + 'Z';
  return path(edge, { fill: '#f8e8ca', stroke: POSTMARK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' })
    + rect(x + 14, y + 15, w - 29, h - 30, { fill: 'none', stroke: POSTMARK, 'stroke-width': 2.2 })
    + butteMark(x + w / 2 - 1, 1017, 0.9, POSTMARK, '#f8e8ca')
    + line(x + 14, 1017, x + w - 15, 1017, { stroke: POSTMARK, 'stroke-width': 1.5 })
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
