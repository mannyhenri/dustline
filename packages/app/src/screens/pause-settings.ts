// Pause and settings: the game dimmed behind a menu card and a notebook page of settings.
// Design: Screen-design-for-Dustline-PAUSE-AND.png
import {
  FACES, INK, INK_SOFT, PAPER, circle, compass, dPoly, dim, ellipse, g, horsePanel, line, logoPlaque,
  n, objectiveCard, paper, path, poly, rect, rule, star, svgDoc, text, textWidth, tuft,
} from '@dustline/render';
import type { TextOptions } from '@dustline/render';
import { ridingScene } from './riding.ts';

/** The bright turquoise the design uses for the selected row, option and switches. */
const SELECT = '#35c4b6';
const SELECT_DARK = '#1c8a80';
const DANGER = '#e2594a';
const NOTICE = '#f3b838';
const MARGIN = '#d8574a';
/** The warm tan of the two sheets. */
const CARD = '#f3deb6';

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

/** Path for a frame whose corners are stepped inward. */
function dStepped(x: number, y: number, w: number, h: number, c: number): string {
  return dPoly([x + c, y, x + w - c, y, x + w - c, y + c, x + w, y + c, x + w, y + h - c, x + w - c, y + h - c,
    x + w - c, y + h, x + c, y + h, x + c, y + h - c, x, y + h - c, x, y + c, x + c, y + c]);
}

/** Path for a frame whose corners are cut off. */
function dCut(x: number, y: number, w: number, h: number, c: number): string {
  return dPoly([x + c, y, x + w - c, y, x + w, y + c, x + w, y + h - c, x + w - c, y + h, x + c, y + h, x, y + h - c, x, y + c]);
}

const at = (cx: number, cy: number, ...children: string[]) => g({ transform: `translate(${n(cx)} ${n(cy)})` }, ...children);
const ink = { stroke: INK, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;

// ---- menu icons, each drawn around its own centre ----

function iconPlay(): string {
  return poly([-14, -18, 17, 0, -14, 18], { fill: INK, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
}

function iconSave(): string {
  return path(dPoly([-17, -17, 10, -17, 17, -10, 17, 17, -17, 17]), { ...ink, 'stroke-width': 4.5 })
    + rect(-9, -17, 16, 11, { fill: INK }) + rect(1, -15, 4, 7, { fill: PAPER })
    + rect(-10, 3, 20, 14, { ...ink, 'stroke-width': 3.5 });
}

function iconLoad(): string {
  return path(dPoly([-21, -16, -7, -16, -2, -10, 19, -10, 19, 16, -21, 16]), { fill: INK, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' })
    + path('M-19 -3L17 -3', { stroke: PAPER, 'stroke-width': 2.2, fill: 'none' })
    + path(dPoly([-21, 16, -16, -1, 23, -1, 19, 16]), { fill: INK_SOFT, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' });
}

function iconGear(fill: string = INK): string {
  let teeth = '';
  for (let i = 0; i < 8; i++) teeth += rect(-5.5, -22, 11, 12, { fill, rx: 1.5, transform: `rotate(${i * 45})` });
  return teeth + circle(0, 0, 11.5, { fill: 'none', stroke: fill, 'stroke-width': 9 });
}

function iconQuit(): string {
  return path(dPoly([-17, -18, 3, -18, 3, 18, -17, 18]), { ...ink, 'stroke-width': 4.5 })
    + rect(-3, -18, 6, 36, { fill: INK })
    + path('M3 0L19 0', { ...ink, 'stroke-width': 6, 'stroke-linecap': 'butt' })
    + poly([15, -10, 26, 0, 15, 10], { fill: INK });
}

// ---- settings icons ----

function iconMonitor(): string {
  return rect(-23, -19, 46, 31, { rx: 3, fill: INK }) + rect(-18, -14, 36, 21, { fill: PAPER })
    + poly([-5, 12, 5, 12, 7, 19, -7, 19], { fill: INK }) + rect(-12, 18, 24, 4, { fill: INK, rx: 1 });
}

function iconEye(): string {
  return path('M-27 0C-16 -17 16 -17 27 0C16 17 -16 17 -27 0Z', { ...ink, 'stroke-width': 4 })
    + circle(0, 0, 9.5, { ...ink, 'stroke-width': 4 }) + circle(0, 0, 4.2, { fill: INK });
}

function iconCamera(): string {
  return rect(-25, -13, 50, 31, { rx: 4, fill: INK }) + poly([-11, -12, -7, -20, 8, -20, 12, -12], { fill: INK })
    + rect(-21, -17, 8, 5, { fill: INK }) + circle(0, 3, 10, { fill: PAPER }) + circle(0, 3, 5.5, { fill: INK })
    + rect(15, -8, 6, 4, { fill: PAPER });
}

function iconAim(): string {
  return circle(0, 0, 19, { ...ink, 'stroke-width': 4 })
    + path('M0 -28L0 -11M0 11L0 28M-28 0L-11 0M11 0L28 0', { ...ink, 'stroke-width': 4, 'stroke-linecap': 'butt' })
    + circle(0, 0, 3.6, { fill: INK });
}

function iconGamepad(s = 1): string {
  const body = 'M-20 -17C-8 -20 8 -20 20 -17C28 -15 32 2 31 14C30 23 22 23 18 15L13 7L-13 7L-18 15C-22 23 -30 23 -31 14C-32 2 -28 -15 -20 -17Z';
  return g({ transform: `scale(${n(s)})` },
    path(body, { fill: INK, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
    path('M-15 -11L-15 1M-21 -5L-9 -5', { stroke: PAPER, 'stroke-width': 3.6, fill: 'none' }),
    circle(11, -5, 2.6, { fill: PAPER }), circle(19, -5, 2.6, { fill: PAPER }), circle(15, -10, 2.6, { fill: PAPER }), circle(15, 0, 2.6, { fill: PAPER }));
}

// ---- the left card ----

/** One row of the pause menu: a paper tab with a pointed right end. */
function menuRow(y: number, h: number, label: string, width: number, icon: string, on = false): string {
  const x = on ? 245 : 257, w = on ? 392 : 373, cy = y + h / 2;
  const shape = (i: number) => dPoly([x + 9 + i, y + i, x + w - 19 - i * 0.5, y + i, x + w - i * 1.3, cy, x + w - 19 - i * 0.5, y + h - i,
    x + 9 + i, y + h - i, x + i, y + h - 9 - i * 0.4, x + i, y + 9 + i * 0.4]);
  let out = path(shape(0), { fill: INK, opacity: 0.25, transform: 'translate(3 4)' });
  out += path(shape(0), { fill: on ? SELECT : '#f7e6c2', stroke: on ? '#14524c' : INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += path(shape(5), { fill: 'none', stroke: on ? SELECT_DARK : INK, 'stroke-width': 1.2, opacity: on ? 0.9 : 0.6 });
  out += at(313, cy, icon);
  out += fit(label, on ? 365 : 364, cy + 15, 30, width);
  return out;
}

/** The three buttes printed under the name on the card. */
function cardButtes(): string {
  const dark = '#5a3a2e', pale = '#f1dcb6';
  let out = '';
  out += poly([255, 326, 300, 318, 306, 300, 312, 296, 338, 296, 344, 302, 352, 318, 392, 312, 408, 296, 412, 272, 420, 264, 472, 262, 484, 270,
    490, 294, 506, 312, 548, 316, 556, 298, 562, 293, 586, 293, 592, 300, 598, 316, 628, 326], { fill: dark });
  out += poly([418, 270, 470, 268, 478, 274, 478, 280, 416, 282], { fill: pale });
  out += path('M424 284L422 298M434 284L434 302M446 284L445 296M458 284L460 304M470 284L472 298', { stroke: pale, 'stroke-width': 4, fill: 'none' });
  out += poly([400, 306, 430, 302, 470, 304, 498, 310, 470, 314, 420, 314], { fill: pale });
  out += poly([310, 301, 336, 300, 340, 306, 314, 307], { fill: pale }) + poly([560, 298, 584, 297, 588, 303, 562, 304], { fill: pale });
  out += path('M262 326L620 326M300 322L380 320M520 321L600 322', { stroke: dark, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' });
  out += poly([380, 318, 430, 312, 500, 316, 520, 322, 470, 326, 400, 326], { fill: pale, opacity: 0.9 });
  out += path('M392 321L436 317M450 322L506 319M420 325L470 323', { stroke: dark, 'stroke-width': 1.6, fill: 'none' });
  return out;
}

/** A spiky desert plant drawn as a fan of blades. */
function yucca(x: number, y: number, h: number, blades: number, seed: number): string {
  return tuft(x, y, h, '#4f3428', seed, blades) + tuft(x + h * 0.08, y, h * 0.7, '#6b4a38', seed + 3, Math.max(5, blades - 4));
}

/** The strip of desert plants printed at the foot of the card. */
function cardDesert(): string {
  const dark = '#4f3428';
  let out = '';
  out += path('M400 886L452 884L458 874L470 871L474 876L492 876L498 884L530 887Z', { fill: dark, opacity: 0.85 });
  out += path('M256 914L420 908M410 896L520 890M440 916L600 912M560 900L628 904M396 904L470 902', { stroke: dark, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round', opacity: 0.8 });
  out += yucca(272, 914, 46, 9, 2) + yucca(332, 918, 86, 15, 5) + yucca(378, 912, 52, 9, 7);
  out += yucca(556, 912, 82, 17, 11) + yucca(606, 916, 44, 9, 13) + yucca(524, 916, 30, 7, 15);
  for (const [px, py] of [[420, 915], [446, 921], [470, 910], [498, 918], [508, 906]] as const) out += ellipse(px, py, 4, 1.8, { fill: dark });
  return out;
}

/** A brass ring that binds the card to the notebook page. */
function ring(cx: number, cy: number): string {
  const loop = { fill: 'none', 'stroke-linecap': 'round' } as const;
  const d = `M${n(cx - 30)} ${n(cy + 2)}C${n(cx - 30)} ${n(cy - 15)} ${n(cx + 30)} ${n(cy - 15)} ${n(cx + 30)} ${n(cy + 2)}C${n(cx + 30)} ${n(cy + 15)} ${n(cx - 30)} ${n(cy + 15)} ${n(cx - 30)} ${n(cy + 2)}Z`;
  return circle(cx - 27, cy + 2, 9, { fill: INK }) + circle(cx + 27, cy + 2, 9, { fill: INK })
    + path(d, { ...loop, stroke: INK, 'stroke-width': 14 })
    + path(d, { ...loop, stroke: '#d79a2b', 'stroke-width': 8.5 })
    + path(`M${n(cx - 22)} ${n(cy - 9)}C${n(cx - 8)} ${n(cy - 13)} ${n(cx + 8)} ${n(cy - 13)} ${n(cx + 22)} ${n(cy - 9)}`, { ...loop, stroke: '#f3cf6a', 'stroke-width': 2.4 });
}

function pauseCard(): string {
  let out = paper(216, 138, 452, 832, { fill: CARD, seed: 21, notch: 12, rough: 2.6, shadow: 9, strokeWidth: 3 });
  out += path(dStepped(232, 160, 418, 788, 11), { fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'miter' });
  out += path(dStepped(239, 167, 404, 774, 9), { fill: 'none', stroke: INK, 'stroke-width': 1, opacity: 0.6 });
  out += fit('DUSTLINE', 300, 259, 63, 284) + star(268, 232, 14) + star(614, 232, 14);
  out += cardButtes();
  out += fit('PAUSE', 363, 383, 33, 159, { face: 'slabLight', weight: 24 });
  out += rule(268, 346, 367, { width: 2 }) + rule(538, 616, 367, { width: 2 });
  out += menuRow(415, 66, 'RESUME', 138, iconPlay());
  out += menuRow(497, 65, 'SAVE', 84, iconSave());
  out += menuRow(578, 65, 'LOAD', 87, iconLoad());
  out += menuRow(658, 68, 'SETTINGS', 174, iconGear(), true);
  out += menuRow(741, 70, 'QUIT TO TITLE', 230, iconQuit());
  out += cardDesert();
  return out;
}

// ---- the settings page ----

/** A row of choices in one rounded box; the chosen one is filled turquoise, and `dull` shades the first. */
function choices(x: number, y: number, h: number, edges: number[], labels: string[], chosen: number, widths: number[], dull = false): string {
  const x1 = edges[edges.length - 1]!, r = 11;
  let out = rect(x, y, x1 - x, h, { rx: r, fill: '#f8e9c8' });
  const a = edges[chosen]!, b = edges[chosen + 1]!;
  const last = chosen === labels.length - 1, first = chosen === 0;
  const d = `M${n(a + (first ? r : 0))} ${n(y)}L${n(b - (last ? r : 0))} ${n(y)}${last ? `Q${n(b)} ${n(y)} ${n(b)} ${n(y + r)}L${n(b)} ${n(y + h - r)}Q${n(b)} ${n(y + h)} ${n(b - r)} ${n(y + h)}` : `L${n(b)} ${n(y + h)}`}`
    + `L${n(a + (first ? r : 0))} ${n(y + h)}${first ? `Q${n(a)} ${n(y + h)} ${n(a)} ${n(y + h - r)}L${n(a)} ${n(y + r)}Q${n(a)} ${n(y)} ${n(a + r)} ${n(y)}` : `L${n(a)} ${n(y)}`}Z`;
  if (dull) out += path(`M${n(x + r)} ${n(y)}L${n(edges[1]!)} ${n(y)}L${n(edges[1]!)} ${n(y + h)}L${n(x + r)} ${n(y + h)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}L${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z`, { fill: '#ead3a8' });
  out += path(d, { fill: SELECT });
  for (let i = 1; i < labels.length; i++) out += line(edges[i]!, y, edges[i]!, y + h, { stroke: INK, 'stroke-width': 2.5 });
  out += rect(x, y, x1 - x, h, { rx: r, fill: 'none', stroke: INK, 'stroke-width': 3 });
  labels.forEach((l, i) => {
    const cx = (edges[i]! + edges[i + 1]!) / 2, w = widths[i]!;
    out += fit(l, cx - w / 2, y + h / 2 + 11, 22, w, { face: 'slabLight', weight: 23 });
  });
  return out;
}

/** A switch that is on: a turquoise pill with the knob at the right. */
function switchOn(x: number, y: number): string {
  const w = 136, h = 49;
  return rect(x + 2, y + 3, w, h, { rx: h / 2, fill: INK, opacity: 0.25 })
    + rect(x, y, w, h, { rx: h / 2, fill: SELECT, stroke: INK, 'stroke-width': 3.5 })
    + fit('ON', x + 30, y + h / 2 + 10, 20, 34)
    + circle(x + w - 26, y + h / 2, 19.5, { fill: '#fdf3df', stroke: INK, 'stroke-width': 3.5 });
}

/** The sample warning signs, an exclamation mark inside each. */
function bang(cx: number, top: number, len: number): string {
  return path(`M${n(cx)} ${n(top)}L${n(cx)} ${n(top + len)}`, { stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' })
    + circle(cx, top + len + 13, 5, { fill: INK });
}

function settingsPage(): string {
  const x = 682, y = 136, w = 1106, h = 838;
  let out = paper(x, y, w, h, { fill: CARD, seed: 23, notch: 10, rough: 2.4, shadow: 9 });
  // faint ruling, the red margin and the red line under the heading
  let ruled = '';
  for (let ly = 272; ly < 960; ly += 26) ruled += `M${x + 6} ${ly}L${x + w - 6} ${ly}`;
  out += path(ruled, { stroke: '#b89a6c', 'stroke-width': 1, opacity: 0.28, fill: 'none' });
  out += line(737, y + 4, 737, y + h - 4, { stroke: MARGIN, 'stroke-width': 1.6, opacity: 0.75 });
  out += line(x + 4, 239, x + w - 4, 239, { stroke: MARGIN, 'stroke-width': 2, opacity: 0.85 })
    + line(x + 4, 244, x + w - 4, 244, { stroke: MARGIN, 'stroke-width': 1, opacity: 0.6 });
  // heading
  out += fit('SETTINGS', 1050, 222, 58, 400);
  out += star(1002, 193, 15) + star(1499, 193, 15);
  out += rule(816, 966, 189, { width: 2.5 }) + rule(862, 966, 201, { width: 1.5 });
  out += rule(1535, 1685, 189, { width: 2.5 }) + rule(1535, 1640, 201, { width: 1.5 });

  // row lines
  const sep = { stroke: INK, 'stroke-width': 1.6, opacity: 0.75 } as const;
  for (const ly of [337, 415]) out += line(706, ly, 1760, ly, sep);
  for (const ly of [498, 589, 680, 779]) out += line(706, ly, 1760, ly, sep);
  out += line(1205, 260, 1205, 490, sep);

  const head = { fill: INK } as const;
  const note: TextOptions = { face: 'italic', weight: 12 };

  out += at(786, 294, iconMonitor()) + fit('GRAPHICS QUALITY', 840, 309, 23, 261, head);
  out += choices(1238, 272, 50, [1238, 1400, 1565, 1740], ['Low', 'Medium', 'High'], 2, [48, 94, 62], true);

  out += fit('Aa', 765, 390, 31, 46, { face: 'slabLight', weight: 24 }) + fit('TEXT SIZE', 840, 387, 23, 154, head);
  out += text('A', 1256, 386, 21, { anchor: 'middle', face: 'slabLight', weight: 24 });
  out += rect(1289, 369, 398, 14, { rx: 7, fill: '#f8e9c8', stroke: INK, 'stroke-width': 3 });
  out += path('M1296 369L1517 369L1517 383L1296 383Q1289 383 1289 376Q1289 369 1296 369Z', { fill: SELECT, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += circle(1517, 376, 18, { fill: '#fdf3df', stroke: INK, 'stroke-width': 3.5 });
  out += text('A', 1723, 393, 39, { anchor: 'middle', face: 'slabLight', weight: 24 });

  out += at(789, 455, iconEye()) + fit('COLOR-BLIND PALETTE', 840, 465, 23, 326, head);
  out += choices(1239, 437, 48, [1239, 1362, 1488, 1620, 1748], ['Off', 'Protan', 'Deutan', 'Tritan'], 2, [35, 78, 85, 73]);

  out += at(790, 537, iconCamera()) + fit('REDUCE CAMERA MOTION', 842, 541, 23, 354, head);
  out += fit('Limits camera shake and strong movement.', 844, 568, 16, 429, note);
  out += switchOn(1604, 521);

  out += at(792, 632, iconAim()) + fit('AIM ASSISTANCE', 847, 633, 23, 242, head);
  out += fit('Adds a light aim correction when targeting.', 847, 660, 16, 426, note);
  out += switchOn(1606, 611);

  out += at(791, 728, iconGamepad(1)) + fit('CONTROLS', 848, 725, 23, 151, head);
  out += fit('View and change button bindings.', 849, 751, 16, 318, note);
  out += path(dCut(1228, 704, 234, 57, 7), { fill: INK, opacity: 0.25 });
  out += path(dCut(1225, 700, 234, 57, 7), { fill: '#f8e9c8', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += fit('REMAP...', 1288, 739, 24, 118);
  out += line(1493, 690, 1493, 770, sep);
  out += at(1552, 727, iconGamepad(0.82));
  out += fit('GAMEPAD', 1594, 723, 17, 94) + fit('DETECTED', 1594, 749, 17, 99);
  out += circle(1729, 729, 18, { fill: SELECT, stroke: INK, 'stroke-width': 3.5 })
    + path('M1719 729L1726 737L1740 720', { ...ink, 'stroke-width': 4.5 });

  // signal preview
  out += path(dCut(758, 800, 996, 138, 9), { fill: 'none', stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  out += path(dCut(763, 805, 986, 128, 7), { fill: 'none', stroke: INK, 'stroke-width': 1, opacity: 0.55 });
  out += fit('SIGNAL', 791, 862, 24, 102) + fit('PREVIEW', 780, 896, 24, 132);
  out += line(937, 815, 937, 924, sep);
  out += poly([1016, 830, 1058, 902, 974, 902], { fill: DANGER, stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += bang(1016, 852, 22);
  out += rect(1078, 824, 127, 37, { fill: DANGER }) + fit('DANGER', 1092, 854, 22, 100);
  out += fit('Immediate threat', 1080, 886, 16, 155, note) + fit('(e.g., enemies, incoming fire)', 1080, 908, 16, 236, note);
  out += circle(1387, 866, 39, { fill: NOTICE, stroke: INK, 'stroke-width': 6 });
  out += bang(1387, 843, 26);
  out += rect(1450, 824, 172, 37, { fill: NOTICE }) + fit('ATTENTION', 1465, 854, 22, 143);
  out += fit('Notable but not immediate', 1453, 886, 16, 233, note) + fit('(e.g., investigate, point of interest)', 1453, 908, 16, 285, note);
  return out;
}

export function render(): string {
  return svgDoc([
    ridingScene(),
    logoPlaque(),
    compass(),
    objectiveCard('REACH RIVERDALE', 'Follow the trail to town.'),
    horsePanel({ stamina: 0.86, gait: 'Canter' }),
    dim('#34130a', 0.66),
    pauseCard(),
    settingsPage(),
    ring(676, 240),
    ring(676, 863),
  ]);
}
