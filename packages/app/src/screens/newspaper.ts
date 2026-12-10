// The newspaper: the front page of the Dry Fork Sentinel. Design: Screen-design-for-Dustline-printed-pa8.png
import { FACES, circle, ellipse, g, line, n, path, poly, rect, rng, star, svgDoc, text, textWidth } from '@dustline/render';
import type { Face, FaceName } from '@dustline/render';

const K = '#3a2922';
const PAGE = '#fbecd2';
const CREAM = '#fdf2e0';
const TAN = '#dfab7a';
const TAN_LIGHT = '#f0cc9a';
const BROWN = '#b87a50';
const DARK = '#4a3730';

// ---------------------------------------------------------------------------------------------
// Lettering helpers: runs fitted to an exact span, and justified columns.

/** One run stretched or squeezed so that it spans exactly x0..x1. */
export function fitText(s: string, x0: number, x1: number, y: number, size: number, face: FaceName | Face, fill = K, weight?: number): string {
  const named: Face = typeof face === 'object' ? face : FACES[face];
  const base: Face = weight === undefined ? named : { ...named, weight };
  const natural = textWidth(s, size, { face: base });
  return text(s, x0, y, size, { face: { ...base, wide: base.wide * ((x1 - x0) / natural) }, fill });
}

const BODY: Face = { ...FACES.roman, weight: 14, serifWeight: 8, wide: 0.88 };
/** Fat, tightly set slab for headlines. */
const HEAD: Face = { ...FACES.slab, weight: 35, serif: 8, serifWeight: 22, gap: 21, space: 50 };
const DATELINE: Face = { ...FACES.roman, weight: 15, serifWeight: 9, gap: 23, space: 46 };
const STYLES: Record<string, Face> = {
  body: BODY,
  /** Place names that open a story. */
  lead: { ...FACES.roman, weight: 13, serifWeight: 8, wide: 0.98, gap: 24 },
  /** The opening words of a classified notice. */
  notice: { ...FACES.romanBold, weight: 19, wide: 1.12, gap: 26 },
  italic: { ...FACES.italic, weight: 11 },
  bold: { ...FACES.romanBold, weight: 20 },
};

interface Seg { s: string; face: Face }

/** Splits "*lead* body _italic_ a|b" into runs. `|` starts a new run in the same face. */
function segs(src: string, plain: Face): Seg[] {
  const out: Seg[] = [];
  for (const part of src.split(/(\*[^*]+\*|_[^_]+_|~[^~]+~|\^[^^]+\^)/).filter(Boolean)) {
    const mark = part[0]!;
    const face = mark === '*' ? STYLES.lead! : mark === '~' ? STYLES.notice! : mark === '_' ? STYLES.italic! : mark === '^' ? STYLES.bold! : plain;
    const body = '*~_^'.includes(mark) ? part.slice(1, -1) : part;
    for (const piece of body.split('|')) if (piece.trim()) out.push({ s: piece.trim(), face });
  }
  return out;
}

/** One line of mixed runs. With `justify` the word spaces grow or shrink so the line spans `width`. */
function richLine(src: string, x: number, y: number, size: number, width: number, justify: boolean, plain: Face = BODY): string {
  const parts = segs(src, plain);
  const unit = (f: Face) => (size / (100 + f.weight)) * f.wide;
  const measure = (space: (f: Face) => number, k: number) => {
    let w = 0;
    parts.forEach((p, i) => {
      const f = { ...p.face, space: space(p.face), wide: p.face.wide * k };
      w += textWidth(p.s, size, { face: f }) + (i ? space(plain) * unit(plain) * k : 0);
    });
    return w;
  };
  const natural = measure((f) => f.space, 1);
  let spaces = parts.length - 1;
  for (const p of parts) spaces += p.s.split(' ').length - 1;
  let extra = 0;
  let k = 1;
  if ((justify || natural > width) && spaces > 0) {
    extra = (width - natural) / spaces;
    // Word spaces never close up below about half; past that the letters are squeezed instead.
    const least = -0.42 * plain.space * unit(plain);
    if (extra < least) {
      extra = least;
      k = width / measure((f) => f.space + extra / unit(f), 1);
    }
  }
  const space = (f: Face) => f.space + extra / unit(f);
  let out = '';
  let cx = x;
  parts.forEach((p, i) => {
    if (i) cx += space(plain) * unit(plain) * k + (parts[i - 1]!.face === STYLES.italic ? size * 0.22 : 0);
    const f = { ...p.face, space: space(p.face), wide: p.face.wide * k };
    out += text(p.s, cx, y, size, { face: f, fill: K });
    cx += textWidth(p.s, size, { face: f });
  });
  return out;
}

/** A justified paragraph with the design's own line breaks. The last line is left ragged. */
function column(lines: string[], x: number, y: number, lineHeight: number, size: number, width: number, indent: number,
  plain: Face = BODY): string {
  return lines.map((l, i) => {
    const dx = i === 0 ? indent : 0;
    return richLine(l, x + dx, y + i * lineHeight, size, width - dx, i < lines.length - 1, plain);
  }).join('');
}

// ---------------------------------------------------------------------------------------------
// Printed ornaments.

/** A four-pointed printer's star. */
function spark(cx: number, cy: number, r: number): string {
  const q = r * 0.24;
  return poly([cx, cy - r, cx + q, cy - q, cx + r, cy, cx + q, cy + q, cx, cy + r, cx - q, cy + q, cx - r, cy, cx - q, cy - q], { fill: K });
}

/** Path data for a box whose corners are bitten out in quarter circles. */
function dTicket(x0: number, y0: number, x1: number, y1: number, r: number): string {
  return `M${n(x0 + r)} ${n(y0)}L${n(x1 - r)} ${n(y0)}A${n(r)} ${n(r)} 0 0 0 ${n(x1)} ${n(y0 + r)}L${n(x1)} ${n(y1 - r)}`
    + `A${n(r)} ${n(r)} 0 0 0 ${n(x1 - r)} ${n(y1)}L${n(x0 + r)} ${n(y1)}A${n(r)} ${n(r)} 0 0 0 ${n(x0)} ${n(y1 - r)}`
    + `L${n(x0)} ${n(y0 + r)}A${n(r)} ${n(r)} 0 0 0 ${n(x0 + r)} ${n(y0)}Z`;
}

const hr = (x0: number, x1: number, y: number, w = 2) => line(x0, y, x1, y, { stroke: K, 'stroke-width': w });
const vr = (x: number, y0: number, y1: number, w = 2) => line(x, y0, x, y1, { stroke: K, 'stroke-width': w });

// ---------------------------------------------------------------------------------------------
// Engraving parts. Each is drawn in the units of its own picture and placed by a transform.

/** A cloud in outline: a row of puffs standing on a flat base line. */
function lineCloud(x0: number, x1: number, y: number, puffs: [number, number, number][], sw: number, fill = PAGE): string {
  let out = '';
  for (const [cx, cy, r] of puffs) out += circle(cx, cy, r, { fill, stroke: K, 'stroke-width': sw });
  for (const [cx, cy, r] of puffs) out += circle(cx, cy, r - sw / 2, { fill });
  out += rect(x0, y, x1 - x0, puffs.reduce((m, p) => Math.max(m, p[2]), 0) * 2, { fill });
  out += path(`M${n(x0)} ${n(y)}L${n(x1)} ${n(y - sw * 0.3)}L${n(x1 - (x1 - x0) * 0.2)} ${n(y + sw)}L${n(x0 + (x1 - x0) * 0.1)} ${n(y + sw * 0.9)}Z`, { fill: K });
  return out;
}

/** Billows of dust: puffs with an inked edge, merged into one mass. */
function billows(puffs: [number, number, number][], sw: number, fill: string): string {
  let out = '';
  for (const [cx, cy, r] of puffs) out += circle(cx, cy, r, { fill, stroke: K, 'stroke-width': sw });
  for (const [cx, cy, r] of puffs) out += circle(cx, cy, r - sw / 2, { fill });
  return out;
}

/** A dark line of distant scrub: a strip with a ragged top. */
function scrubLine(x0: number, x1: number, y: number, h: number, seed: number, fill = DARK): string {
  const r = rng(seed);
  const p: number[] = [x0, y];
  const steps = Math.max(4, Math.round((x1 - x0) / (h * 0.45)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lift = Math.min(1, t * 7, (1 - t) * 7);
    p.push(x0 + (x1 - x0) * t, y - h * lift * (0.35 + r() * 0.65));
  }
  p.push(x1, y);
  return poly(p, { fill });
}

/** A sage bush: a fan of ragged blades from one root. */
function sageBush(x: number, y: number, s: number, seed: number, blades = 11): string {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < blades; i++) {
    const a = (-82 + (164 * i) / (blades - 1) + (r() - 0.5) * 10) * (Math.PI / 180);
    const len = s * (0.62 + 0.38 * Math.cos(a * 0.9)) * (0.7 + r() * 0.4);
    const ux = Math.sin(a), uy = -Math.cos(a);
    const px = -uy, py = ux;
    const w = len * 0.055;
    const at = (t: number, o: number) => `${n(x + ux * len * t + px * w * o)} ${n(y + uy * len * t + py * w * o)}`;
    d += `M${at(0, -0.6)}L${at(0.3, -1)}L${at(0.36, -2.1)}L${at(0.46, -0.9)}L${at(0.62, -0.8)}L${at(0.7, -1.7)}L${at(0.78, -0.6)}L${at(1, 0)}`
      + `L${at(0.8, 0.6)}L${at(0.72, 1.6)}L${at(0.6, 0.8)}L${at(0.48, 0.9)}L${at(0.4, 2)}L${at(0.3, 1)}L${at(0, 0.6)}Z`;
  }
  return path(d, { fill: DARK });
}

/** A low tuft of grass: a flat fan of spikes. */
function grassTuft(x: number, y: number, s: number, seed: number): string {
  const r = rng(seed);
  let d = '';
  const blades = 11;
  for (let i = 0; i < blades; i++) {
    const t = (i / (blades - 1)) * 2 - 1;
    const bx = x + t * s * 0.6, w = s * 0.07;
    const tx = x + t * s * (0.95 + r() * 0.2), ty = y - s * (0.42 + r() * 0.2) * (1.05 - Math.abs(t) * 0.75);
    d += `M${n(bx - w)} ${n(y)}L${n(tx)} ${n(ty)}L${n(bx + w)} ${n(y)}Z`;
  }
  d += `M${n(x - s)} ${n(y)}L${n(x + s * 1.1)} ${n(y - s * 0.03)}L${n(x + s * 0.6)} ${n(y + s * 0.06)}L${n(x - s * 0.7)} ${n(y + s * 0.05)}Z`;
  return path(d, { fill: DARK });
}

/** A small engraved pine. */
function inkPine(x: number, y: number, h: number): string {
  const w = h * 0.26;
  const p: number[] = [x, y - h];
  for (let i = 1; i <= 4; i++) { const t = i / 4; p.push(x + w * t, y - h + h * t * 0.94, x + w * t * 0.45, y - h + h * t * 0.94); }
  p.push(x, y);
  for (let i = 4; i >= 1; i--) { const t = i / 4; p.push(x - w * t * 0.45, y - h + h * t * 0.94, x - w * t, y - h + h * t * 0.94); }
  return poly(p, { fill: DARK });
}

const INKLINE = { fill: 'none', stroke: K, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;

/** The mesa and pines to the left of the masthead. Units: half pixels of the page. */
function mastheadLeft(): string {
  let out = '';
  out += lineCloud(485, 845, 128, [[545, 128, 10], [575, 118, 22], [620, 112, 36], [665, 116, 24], [700, 126, 14], [730, 128, 8]], 4);
  out += lineCloud(705, 852, 213, [[750, 213, 8], [775, 209, 13], [800, 213, 8]], 3.5);
  // The mesa: a lit cap, a cliff, a lower bench and the slope running out to the right.
  out += path('M150 266L166 150L176 108L250 96L290 84L426 94L438 150L470 160L542 172L556 214L640 240L690 246L780 266Z', { fill: PAGE, stroke: K, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  out += path('M426 94L438 150L470 160L476 200L560 250L640 264L690 246L640 240L556 214L542 172L470 160Z', { fill: DARK });
  out += path('M290 84L296 98L426 106L426 94Z', { fill: DARK, opacity: 0.85 });
  let d = '';
  for (const [x, y0, y1] of [[196, 112, 168], [226, 106, 150], [262, 100, 176], [300, 104, 150], [334, 104, 190], [366, 106, 160], [398, 104, 200], [416, 110, 170], [498, 170, 200], [520, 174, 212]] as const)
    d += `M${x} ${y0}L${x + 4} ${y1}`;
  out += path(d, { ...INKLINE, 'stroke-width': 3.5 });
  out += path('M330 196L380 190L470 232M250 262L330 240L420 250M470 258L560 250', { ...INKLINE, 'stroke-width': 3 });
  const pines: [number, number][] = [[92, 70], [128, 132], [150, 92], [176, 100], [208, 78], [240, 64], [262, 52], [288, 66], [312, 42], [338, 48], [366, 36], [396, 30]];
  for (const [x, h] of pines) out += inkPine(x, 266, h);
  out += path('M72 266L780 266L700 259L120 259Z', { fill: K });
  return g({ transform: 'scale(0.5)' }, out);
}

/** The butte to the right of the masthead. Units: half pixels of the page. */
function mastheadRight(): string {
  let out = '';
  out += lineCloud(2125, 2468, 135, [[2215, 135, 12], [2240, 122, 20], [2275, 120, 32], [2315, 124, 22], [2350, 133, 14], [2385, 135, 8]], 4);
  out += path('M2130 260L2250 236L2300 222L2390 214L2398 196L2440 194L2452 212L2470 206L2520 186L2562 160L2570 108L2598 100L2604 82L2690 80L2700 110L2736 150L2742 112L2764 112L2778 172L2850 204L2926 236L2926 260Z',
    { fill: PAGE, stroke: K, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  out += path('M2690 80L2700 110L2736 150L2742 112L2764 112L2778 172L2850 204L2926 236L2926 260L2880 244L2790 214L2720 196L2700 160L2672 150L2670 96Z', { fill: DARK });
  out += path('M2562 160L2570 108L2584 104L2580 162Z', { fill: DARK });
  out += path('M2620 86L2622 150M2646 84L2650 160M2440 196L2446 214M2520 190L2600 176L2700 196M2470 216L2560 204M2300 226L2400 222', { ...INKLINE, 'stroke-width': 3.5 });
  out += scrubLine(2300, 2926, 262, 26, 31);
  out += scrubLine(2500, 2800, 236, 14, 32);
  out += path('M2130 262L2926 262L2926 254L2240 254Z', { fill: K });
  return g({ transform: 'translate(500 0) scale(0.5)' }, out);
}

/** A spoked coach wheel. */
function wheel(x: number, y: number, r: number, ry: number): string {
  const cx = 0, cy = 0;
  let out = circle(cx, cy, r, { fill: CREAM, stroke: K, 'stroke-width': 8 });
  out += circle(cx, cy, r * 0.76, { fill: PAGE, stroke: K, 'stroke-width': 6 });
  let d = '';
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 + 8) * (Math.PI / 180);
    d += `M${n(cx + Math.cos(a) * r * 0.16)} ${n(cy + Math.sin(a) * r * 0.16)}L${n(cx + Math.cos(a) * r * 0.76)} ${n(cy + Math.sin(a) * r * 0.76)}`;
  }
  out += path(d, { fill: 'none', stroke: K, 'stroke-width': 15, 'stroke-linecap': 'butt' });
  out += path(d, { fill: 'none', stroke: CREAM, 'stroke-width': 6, 'stroke-linecap': 'butt' });
  out += circle(cx, cy, r * 0.22, { fill: CREAM, stroke: K, 'stroke-width': 6 });
  out += circle(cx, cy, r * 0.07, { fill: K });
  return g({ transform: `translate(${n(x)} ${n(y)}) scale(1 ${Math.round((ry / r) * 1000) / 1000})` }, out);
}

/** A leg as a jointed stroke with an inked edge, ending in a hoof. */
function leg(p: number[], fill: string, hoof: string, w0 = 44, w1 = 22): string {
  let out = '';
  const m = p.length / 2;
  const seg = (i: number, extra: number, color: string) => {
    const w = w0 + ((w1 - w0) * i) / (m - 2 || 1);
    return line(p[i * 2]!, p[i * 2 + 1]!, p[i * 2 + 2]!, p[i * 2 + 3]!, { stroke: color, 'stroke-width': w + extra, 'stroke-linecap': 'round' });
  };
  for (let i = 0; i < m - 1; i++) out += seg(i, 10, K);
  for (let i = 0; i < m - 1; i++) out += seg(i, 0, fill);
  const hx = p[m * 2 - 2]!, hy = p[m * 2 - 1]!;
  const ang = Math.atan2(hy - p[m * 2 - 3]!, hx - p[m * 2 - 4]!) * (180 / Math.PI) - 90;
  out += g({ transform: `translate(${n(hx)} ${n(hy)}) rotate(${n(ang)})` },
    path('M-13 -6L13 -6L17 14L-17 14Z', { fill: hoof, stroke: K, 'stroke-width': 5, 'stroke-linejoin': 'round' }));
  return out;
}

/** A galloping coach horse in harness, facing right. Drawn about its shoulder. */
function coachHorse(dx: number, dy: number, coat: string, shade: string, face: string): string {
  let out = '';
  // Far-side legs first, then the body, then the near legs.
  out += leg([730, 890, 790, 990, 742, 1056, 700, 1118], shade, K, 56, 24);
  out += leg([985, 890, 1066, 950, 1056, 1026, 1010, 1092], shade, K, 46, 22);
  // Tail.
  out += path('M700 790C640 800 600 840 556 900C600 892 630 886 650 870C640 900 620 920 600 936C660 920 700 880 716 840Z', { fill: coat, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += path('M690 810C650 826 620 856 590 888M700 830C676 850 656 880 632 906', { ...INKLINE, 'stroke-width': 4 });
  // Body, neck and head in one outline.
  out += path('M690 800C700 750 780 736 880 750C930 720 990 660 1022 612L1030 584L1048 606L1064 600L1070 624C1096 660 1128 720 1140 762C1144 784 1124 800 1104 790C1090 772 1070 760 1052 752C1046 800 1030 840 1012 870C1016 910 990 948 940 956C880 964 800 952 750 940C700 920 676 860 690 800Z',
    { fill: coat, stroke: K, 'stroke-width': 7, 'stroke-linejoin': 'round' });
  // Shading under the belly and behind the shoulder.
  out += path('M750 940C800 952 880 964 940 956C970 950 996 926 1008 896C950 922 840 926 760 904Z', { fill: shade, opacity: 0.55 });
  // Mane.
  out += path('M1030 596C990 600 950 628 928 660L950 656L912 700L946 692L896 740L940 732L900 764C940 760 980 720 1006 672C1020 646 1030 620 1030 596Z', { fill: DARK, stroke: K, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  // Face markings and bridle.
  out += path('M1064 640C1080 680 1100 730 1112 770L1128 778C1120 730 1096 672 1074 632Z', { fill: face, opacity: face === coat ? 0 : 1 });
  out += circle(1074, 682, 7, { fill: K });
  out += circle(1128, 772, 4, { fill: K });
  out += path('M1038 630L1084 742M1050 606L1100 700M1056 740L1112 716M1040 660L1078 640', { fill: 'none', stroke: K, 'stroke-width': 11, 'stroke-linecap': 'round' });
  out += path('M1038 630L1084 742M1050 606L1100 700M1056 740L1112 716M1040 660L1078 640', { fill: 'none', stroke: CREAM, 'stroke-width': 5, 'stroke-linecap': 'round' });
  out += circle(1084, 742, 8, { fill: CREAM, stroke: K, 'stroke-width': 4 });
  // Collar, breast strap and girth.
  const straps = 'M900 752C876 800 880 880 916 950M826 748C846 810 848 880 832 950M902 810C950 836 990 846 1014 860';
  out += path(straps, { fill: 'none', stroke: K, 'stroke-width': 19, 'stroke-linecap': 'round' });
  out += path(straps, { fill: 'none', stroke: CREAM, 'stroke-width': 11, 'stroke-linecap': 'round' });
  // Near legs.
  out += leg([765, 890, 850, 1000, 792, 1066, 762, 1126], coat, K, 62, 26);
  out += leg([965, 900, 1010, 996, 950, 1046, 906, 1098], coat, CREAM, 50, 24);
  return g({ transform: `translate(${n(dx)} ${n(dy)})` }, out);
}

/** The stagecoach engraving. Units are those of the design crop it was traced from. */
function stagecoach(): string {
  let out = '';
  // Sky.
  out += lineCloud(120, 806, 190, [[240, 188, 18], [290, 168, 30], [350, 160, 40], [420, 150, 46], [505, 140, 64], [585, 152, 44], [645, 166, 28], [700, 190, 14]], 6.5);
  out += lineCloud(850, 1305, 186, [[960, 182, 22], [1010, 160, 34], [1075, 150, 50], [1140, 158, 36], [1200, 168, 24], [1250, 186, 12]], 6.5);
  out += lineCloud(745, 955, 352, [[805, 352, 10], [838, 344, 18], [872, 352, 11]], 6);
  // Left mesa.
  out += path('M30 292L120 270L134 262L252 262L262 290L384 300L404 334L452 338L478 396L560 442L30 442Z', { fill: PAGE, stroke: K, 'stroke-width': 6.5, 'stroke-linejoin': 'round' });
  out += path('M252 262L262 290L292 392L330 404L300 300Z M384 300L404 334L436 420L470 430L452 338Z M452 338L478 396L560 442L500 436Z', { fill: DARK });
  out += path('M60 300L56 350M96 292L100 330M168 276L160 350M208 270L214 330M340 306L350 370', { ...INKLINE, 'stroke-width': 5.5 });
  out += scrubLine(30, 300, 480, 52, 11) + scrubLine(30, 180, 450, 44, 14);
  out += path('M30 470L330 480L300 494L140 490L30 496Z', { fill: DARK });
  // Right buttes.
  out += path('M790 520L940 440L954 398L1018 396L1030 426L1090 380L1100 292L1134 286L1140 262L1254 258L1262 300L1272 296L1310 296L1322 392L1368 410L1368 520Z', { fill: PAGE, stroke: K, 'stroke-width': 6.5, 'stroke-linejoin': 'round' });
  out += path('M1100 292L1134 286L1128 352L1096 372Z M1254 258L1262 300L1272 296L1280 380L1250 372L1236 300Z M1310 296L1322 392L1300 388Z', { fill: DARK });
  out += path('M1170 270L1168 330M1206 266L1210 340M986 400L990 424M1040 430L1180 396L1320 400', { ...INKLINE, 'stroke-width': 5.5 });
  out += scrubLine(770, 1368, 522, 60, 12);
  out += scrubLine(1000, 1368, 470, 30, 13);
  // The plain: short dashes of ground.
  const r = rng(77);
  let dashes = '';
  for (let i = 0; i < 46; i++) {
    const x = 50 + r() * 1290, y = 540 + r() * 880, len = 14 + r() * 40;
    if (y > 560 && y < 1130 && x > 60 && x < 1340) continue;
    dashes += `M${n(x)} ${n(y)}L${n(Math.min(1360, x + len))} ${n(y)}`;
  }
  out += path(dashes + 'M80 548L130 548M850 572L900 572M1010 640L1060 640M1250 1120L1330 1120M860 1128L900 1128', { ...INKLINE, 'stroke-width': 5 });
  // Shadow under the team.
  out += path('M800 1166L1310 1160L1290 1190L1060 1196L980 1186L830 1194Z', { fill: DARK });
  out += path('M100 1158L420 1150L600 1170L420 1192L180 1186Z', { fill: DARK });

  // The far horse, the pole, then the near horse.
  out += coachHorse(196, 4, DARK, '#33241f', TAN);
  out += path('M620 900L1010 842L1014 858L624 918Z', { fill: CREAM, stroke: K, 'stroke-width': 5, 'stroke-linejoin': 'round' });

  // The coach. Running gear and far wheels in shadow.
  out += path('M236 860L560 800L600 760L850 700L870 740L760 860L640 930L560 960L300 950Z', { fill: DARK, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += circle(760, 1010, 58, { fill: 'none', stroke: K, 'stroke-width': 12 });
  // Rear boot with its leather cover.
  out += path('M176 640C130 650 96 700 92 750C110 780 150 792 190 792Z', { fill: BROWN, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += path('M150 656C134 690 130 730 142 782', { ...INKLINE, 'stroke-width': 5 });
  // Driver's box and footboard.
  out += path('M552 560L640 600L760 640L870 730L840 760L700 700L660 860L548 880Z', { fill: DARK, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += path('M578 640L660 640L664 664L582 664Z', { fill: TAN_LIGHT, stroke: K, 'stroke-width': 5, 'stroke-linejoin': 'round' });
  out += path('M650 690C640 730 660 750 760 740', { fill: 'none', stroke: CREAM, 'stroke-width': 6, 'stroke-linecap': 'round' });
  out += path('M560 780L580 800M572 760L572 840M556 800L590 800', { fill: 'none', stroke: CREAM, 'stroke-width': 4, 'stroke-linecap': 'round' });
  // Body: light upper panels over a deeper belly.
  out += path('M172 596L556 566L548 790C500 850 420 866 320 862C250 858 200 836 186 800Z', { fill: TAN_LIGHT, stroke: K, 'stroke-width': 7, 'stroke-linejoin': 'round' });
  out += path('M186 760L548 730L548 790C500 850 420 866 320 862C250 858 200 836 186 800Z', { fill: TAN });
  out += path('M172 596L556 566L548 790C500 850 420 866 320 862C250 858 200 836 186 800Z', { fill: 'none', stroke: K, 'stroke-width': 7, 'stroke-linejoin': 'round' });
  out += path('M290 592L294 858M400 584L404 856M186 760L548 730', { ...INKLINE, 'stroke-width': 5 });
  for (const [x0, y0, x1, y1] of [[212, 614, 274, 728], [306, 606, 386, 722], [416, 598, 492, 714]] as const) {
    out += path(`M${x0} ${y0}L${x1} ${y0 - 5}L${x1 + 2} ${y1 - 5}L${x0 + 2} ${y1}Z`, { fill: CREAM, stroke: K, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    out += path(`M${x0 + 9} ${y0 + 9}L${x1 - 8} ${y0 + 4}L${x1 - 6} ${y1 - 13}L${x0 + 11} ${y1 - 9}Z`, { fill: DARK });
  }
  out += rect(506, 612, 14, 22, { fill: CREAM, stroke: K, 'stroke-width': 4, rx: 4 });
  // Roof, rail and luggage.
  out += path('M250 540C250 500 290 486 330 500C350 474 420 474 440 500C470 484 530 490 540 524L540 546L250 560Z', { fill: TAN, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += path('M440 500C470 484 530 490 540 524L540 546L452 550Z', { fill: DARK });
  out += path('M330 500C322 516 324 536 330 552M290 520L300 512M370 498L390 492', { ...INKLINE, 'stroke-width': 4.5 });
  out += path('M198 548L592 518M198 548L200 582M280 542L282 574M370 535L372 568M460 528L462 562M548 521L550 556M592 518L596 552', { fill: 'none', stroke: K, 'stroke-width': 10, 'stroke-linecap': 'round' });
  out += path('M198 548L592 518M198 548L200 582M280 542L282 574M370 535L372 568M460 528L462 562M548 521L550 556M592 518L596 552', { fill: 'none', stroke: CREAM, 'stroke-width': 4, 'stroke-linecap': 'round' });
  out += path('M162 600L170 578L552 548L562 572Z', { fill: CREAM, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });

  // The driver.
  out += path('M610 600L700 596L740 640L730 690L690 700L680 650L612 640Z', { fill: BROWN, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += path('M690 640L720 700L690 706L672 660Z', { fill: DARK });
  out += path('M604 600C596 540 606 490 640 470L690 470C712 500 716 560 706 600Z', { fill: DARK, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += path('M610 596C600 540 610 496 640 474C624 520 630 560 650 596Z', { fill: BROWN });
  out += path('M650 490C630 520 630 550 650 566L720 574L760 580L764 560L724 548L690 536L690 500Z', { fill: BROWN, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += ellipse(752, 566, 16, 13, { fill: CREAM, stroke: K, 'stroke-width': 5 });
  out += ellipse(704, 556, 14, 12, { fill: CREAM, stroke: K, 'stroke-width': 5 });
  out += path('M656 438L706 438L708 468C700 480 672 480 660 468Z', { fill: BROWN, stroke: K, 'stroke-width': 5, 'stroke-linejoin': 'round' });
  out += path('M670 452L706 450L708 468C700 480 680 480 672 470Z', { fill: DARK });
  out += path('M626 428C660 420 700 420 736 434C700 444 660 444 626 428Z', { fill: DARK, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  out += path('M662 428L668 398C680 390 700 392 708 400L712 430Z', { fill: DARK, stroke: K, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  // Reins.
  out += path('M760 570C860 680 980 760 1084 772M716 566C800 640 840 650 900 664', { ...INKLINE, 'stroke-width': 5 });
  out += path('M760 570C900 720 1100 770 1280 760', { ...INKLINE, 'stroke-width': 5 });

  out += coachHorse(0, 0, TAN, BROWN, TAN);
  // Wheels, then the dust that rolls over them.
  out += wheel(170, 938, 105, 152);
  out += wheel(468, 986, 83, 106);
  out += billows([[60, 1090, 34], [110, 1060, 40], [150, 1110, 44], [210, 1130, 40], [262, 1110, 36], [100, 1130, 44], [330, 1120, 40], [370, 1070, 44], [420, 1040, 40],
    [440, 1110, 50], [500, 1130, 46], [560, 1120, 40], [600, 1090, 44], [650, 1110, 44], [700, 1140, 38], [740, 1150, 30], [280, 1150, 36], [380, 1150, 40], [620, 1150, 36]], 6, CREAM);
  out += path('M40 1160L780 1160L800 1178L640 1170L520 1186L380 1174L200 1188L40 1176Z', { fill: PAGE });
  out += path('M100 1168L230 1172L380 1162L520 1174L660 1160L790 1172', { ...INKLINE, 'stroke-width': 5 });

  // Foreground sage and grass.
  out += sageBush(210, 1440, 220, 3, 13);
  out += sageBush(1170, 1440, 210, 4, 13);
  out += sageBush(1310, 1444, 120, 5, 8);
  out += sageBush(90, 1444, 120, 6, 8);
  out += grassTuft(410, 1280, 60, 1) + grassTuft(640, 1330, 90, 2) + grassTuft(930, 1300, 80, 3) + grassTuft(840, 1420, 110, 4)
    + grassTuft(1290, 1130, 50, 5) + grassTuft(440, 1424, 40, 6);
  // Frame.
  out += rect(30, 30, 1338, 1440, { fill: 'none', stroke: K, 'stroke-width': 6 });
  const k = 1 / 2.692;
  return `<clipPath id="np-coach"><rect x="30" y="30" width="1338" height="1440"/></clipPath>`
    + g({ transform: `translate(400 530) scale(${Math.round(k * 10000) / 10000})` }, g({ 'clip-path': 'url(#np-coach)' }, out),
      rect(30, 30, 1338, 1440, { fill: 'none', stroke: K, 'stroke-width': 6 }));
}

// ---------------------------------------------------------------------------------------------
// The page.

function masthead(): string {
  let out = mastheadLeft() + mastheadRight();
  out += fitText('THE DRY FORK SENTINEL', 460, 1538, 127, 95, HEAD);
  out += hr(36, 1968, 145, 1.6) + hr(36, 1968, 150.5, 2.2);
  out += fitText('VOL. IV, NO. 142', 38, 259, 181, 17.5, DATELINE);
  out += fitText('A WEEKLY NEWSPAPER FOR RIVERDALE AND THE UPPER FORK', 608, 1343, 181, 17.5, DATELINE);
  out += fitText('SATURDAY, JUNE 14 · PRICE 5 CENTS', 1508, 1968, 181, 17.5, DATELINE);
  out += spark(548, 173, 13) + spark(1408, 173, 13);
  out += hr(36, 1968, 193.5, 1.6) + hr(36, 1968, 205, 4);
  return out;
}

function leadStory(): string {
  let out = '';
  out += fitText('STAGE ROBBED NEAR', 36, 905, 310, 72, HEAD);
  out += fitText('GALLOWS CREEK—', 46, 906, 415, 75, HEAD);
  out += fitText('Strongbox Taken, Driver Unhurt', 44, 904, 482, 45, 'italicBold', K, 19);
  out += hr(60, 888, 511, 2);
  const x = 33, w = 359, lh = 27.1, size = 18;
  out += column([
    '*GALLOWS CREEK,* June 12 —',
    'The eastbound stage from Riverdale',
    'to Mesa Flats was robbed yesterday',
    'afternoon, a mile short of Gallows',
    'Creek, by two masked men,|accord-',
    'ing|to Driver Eli Marston.',
  ], x, 560, lh, size, w, 10);
  out += column([
    'The robbers stopped the coach',
    'at gunpoint, relieved the express',
    'strongbox from the rear compartment,',
    'and fled on horseback toward the',
    'northern ridges. Marston, the driver,',
    'was not injured, and the passengers',
    'were left unmolested.',
  ], x, 733, lh, size, w, 24);
  out += column([
    'The strongbox is said to have',
    'contained town receipts and private',
    'express valued at several thousand',
    'dollars. The county sheriff has',
    'posted a posse and is in pursuit.',
  ], x, 929, lh, size, w, 30);
  return out + stagecoach();
}

function middleColumn(): string {
  const x = 950, w = 504, lh = 25.2, size = 18;
  let out = '';
  out += fitText('RAILWAY SURVEYORS', 950, 1453, 283, 49, HEAD);
  out += fitText('REACH SILVER BEND', 950, 1453, 343, 49, HEAD);
  out += column([
    '*SILVER BEND,* June 13 — The United',
    'Western Railway survey party reached Silver',
    'Bend yesterday, completing the latest leg of their',
    'line to the east, Superintendent H. C. Vale reports.',
  ], x, 385, 25.8, size, w, 10);
  out += column([
    'The party has begun taking grades across the',
    'Upper Fork and will examine a route north of',
    'the mesas, which, if found practicable, would',
    'shorten the line to Riverdale by nearly twenty',
    'miles.',
  ], x, 494, lh, size, w, 24);
  out += column([
    'Local merchants expressed confidence that',
    'the railway, once built, will bring new trade,',
    "settlement, and markets for the valley's grain",
    'and stock.',
  ], x, 620, lh, size, w, 30);
  out += hr(948, 1456, 718, 2);
  out += fitText('CATTLE PRICES FIRM', 948, 1456, 787, 47, HEAD);
  out += fitText('AT $14 A HEAD', 996, 1412, 844, 46, HEAD);
  out += column([
    '*RIVERDALE,* June 13 — Cattle prices held',
    'firm this week at $14 a head at the Riverdale',
    'stockyards, with steady demand from both ranchers',
    'and out-of-territory buyers.',
  ], x + 3, 883, lh, size, w - 4, 10);
  out += column([
    'Yardmaster Owen Briggs said the market',
    'remains strong, noting good-quality herds coming',
    'in from the Dry Fork and Mesa country. He',
    'expects prices to hold through the summer drive.',
  ], x + 4, 988, lh, size, w - 6, 28);
  return out;
}

const PRICES: [string, string, string][] = [
  ['Flour', 'per 100 lb.', '$5.00'], ['Corn (shelled)', 'per bu.', '$1.25'], ['Bacon', 'per lb.', '$0.18'],
  ['Beef (salted)', 'per lb.', '$0.12'], ['Coffee', 'per lb.', '$0.40'], ['Sugar', 'per lb.', '$0.16'],
  ['Kerosene', 'per gal.', '$0.30'], ['Nails', 'per lb.', '$0.08'],
];

function pricesCurrent(): string {
  let out = '';
  out += path(dTicket(1490, 222, 1978, 273, 9), { fill: 'none', stroke: K, 'stroke-width': 3 });
  out += path(dTicket(1495, 227, 1973, 268, 7), { fill: 'none', stroke: K, 'stroke-width': 1.2 });
  out += fitText('PRICES CURRENT', 1586, 1890, 262, 31, HEAD);
  out += spark(1542, 247, 10) + spark(1928, 247, 10);
  const head: Face = { ...FACES.romanBold, weight: 17 };
  out += text('ARTICLE', 1508, 301, 13.5, { face: head, fill: K });
  out += text('UNIT', 1764, 301, 13.5, { face: head, fill: K });
  out += text('PRICE', 1958, 301, 13.5, { face: head, fill: K, anchor: 'end' });
  out += hr(1498, 1973, 309.5, 1.6) + vr(1737, 310, 525, 1.6) + vr(1869, 287, 525, 1.6);
  const name: Face = { ...FACES.romanBold, weight: 16 };
  const unit: Face = { ...FACES.roman, weight: 13, serifWeight: 8 };
  PRICES.forEach(([article, per, price], i) => {
    const y = 335.5 + i * 25.4;
    out += text(article, 1508, y, 16, { face: name, fill: K });
    for (let dx = 1508 + textWidth(article, 16, { face: name }) + 12; dx < 1716; dx += 6.6) out += circle(dx, y - 1.5, 1.1, { fill: K });
    out += text(per, 1764, y, 16, { face: unit, fill: K });
    out += text(price, 1963, y, 16, { face: { ...FACES.romanBold, weight: 19 }, fill: K, anchor: 'end' });
  });
  out += hr(1498, 1973, 526, 1.4);
  return out;
}

function classified(): string {
  const x = 1509, w = 459, lh = 22, size = 15.5;
  const face: Face = { ...FACES.roman, weight: 14.5, serifWeight: 9, wide: 0.94 };
  let out = hr(1498, 1973, 545, 3.5);
  out += fitText('CLASSIFIED NOTICES', 1566, 1910, 589, 31, HEAD);
  out += spark(1528, 573, 10) + spark(1944, 573, 10);
  out += hr(1498, 1973, 601, 2.2);
  out += column(['~FOR SALE~ — Sound bay horse, 5 years,', 'steady and well broken. Inquire of J. P. Keller', 'at the livery, Riverdale.'], x, 630, lh, size, w - 40, 0, face);
  out += hr(1498, 1973, 689, 1.4);
  out += column(['~TO TRADE~ — Good milk cow for mowing', 'machine, or will sell for $28. See Mrs. L. Harper,', 'Dry Fork Road, 2 miles east.'], x, 714, lh, size, w, 0, face);
  out += hr(1498, 1973, 772, 1.4);
  out += column(['~LAND FOR SALE~ — 160 acres, water and', 'timber, on the Upper Fork. Terms reasonable.', 'Apply at the|_Sentinel_| office.'], x, 799, lh, size, w - 12, 0, face);
  out += hr(1498, 1973, 858, 1.4);
  return out;
}

function wanted(): string {
  let out = '';
  out += path(dTicket(1494, 881, 1980, 1086, 12), { fill: 'none', stroke: K, 'stroke-width': 3.5 });
  out += path(dTicket(1500, 887, 1974, 1080, 9), { fill: 'none', stroke: K, 'stroke-width': 1.2 });
  out += fitText('WANTED', 1620, 1862, 945, 48, HEAD);
  out += star(1579, 922, 13, K) + star(1900, 922, 13, K);
  out += hr(1520, 1955, 958.5, 1.4);
  out += path('M1712 958.5L1737 956.5L1762 958.5L1737 960.5Z', { fill: K });
  const ro: Face = { ...FACES.roman, weight: 12, serifWeight: 8, wide: 0.86 };
  out += fitText('The robbers of the Riverdale stage.', 1549, 1926, 988, 18, 'italic', K, 11.5);
  out += richLine('_Information leading to_|their arrest will be', 1517, 1022, 18, 438, true, ro);
  out += richLine('rewarded with|^$500^|by the County Sheriff.', 1517, 1055, 18, 438, true, ro);
  return out;
}

export function render(): string {
  return svgDoc([
    rect(0, 0, 2000, 1131, { fill: PAGE }),
    // The page frame with bitten corners.
    path(dTicket(7, 8, 1993, 1120, 22), { fill: 'none', stroke: K, 'stroke-width': 3 }),
    masthead(),
    vr(928, 228, 1080, 2), vr(1472, 228, 1080, 2),
    leadStory(),
    middleColumn(),
    pricesCurrent(),
    classified(),
    wanted(),
  ]);
}
