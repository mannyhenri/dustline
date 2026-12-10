// The newspaper: the front page of the Dry Fork Sentinel. Design: Screen-design-for-Dustline-printed-pa8.png
import { FACES, circle, dPoly, dSmooth, ellipse, g, line, n, path, poly, rect, rng, star, svgDoc, text, textWidth } from '@dustline/render';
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
  lead: { ...FACES.romanBold, weight: 25, serifWeight: 13, wide: 1, gap: 25 },
  /** The opening words of a classified notice. */
  notice: { ...FACES.romanBold, weight: 27, serifWeight: 14, wide: 1.06, gap: 27 },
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
// Engraving tools. Everything below is drawn in canvas units, read off the design.

const INKLINE = { fill: 'none', stroke: K, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;

/** A hard-cornered inked shape. */
const cut = (p: number[], fill: string, sw = 2.2) =>
  path(dPoly(p), sw ? { fill, stroke: K, 'stroke-width': sw, 'stroke-linejoin': 'round' } : { fill });
/** A rounded inked shape through the points. */
const soft = (p: number[], fill: string, sw = 2.2) =>
  path(dSmooth(p, true), sw ? { fill, stroke: K, 'stroke-width': sw, 'stroke-linejoin': 'round' } : { fill });
/** A pen stroke through the points. */
const pen = (p: number[], w = 1.6, smooth = true) => path(smooth ? dSmooth(p) : dPoly(p, false), { ...INKLINE, 'stroke-width': w });
/** A leather strap: a pale band with an inked edge. */
const strap = (p: number[], w = 2.6, fill = CREAM, edge = 1) =>
  path(dSmooth(p), { ...INKLINE, 'stroke-width': w + edge * 2 }) + path(dSmooth(p), { ...INKLINE, stroke: fill, 'stroke-width': w });

/** Path data for one lock of hair: a tapered curl from a root `w` wide to a fine tip, bowed sideways by `bend`. */
function dLock(x0: number, y0: number, x1: number, y1: number, w: number, bend: number): string {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, px = -dy / len, py = dx / len;
  const cx = (x0 + x1) / 2 + px * bend, cy = (y0 + y1) / 2 + py * bend;
  return `M${n(x0 + px * w / 2)} ${n(y0 + py * w / 2)}Q${n(cx + px * w * 0.3)} ${n(cy + py * w * 0.3)} ${n(x1)} ${n(y1)}`
    + `Q${n(cx - px * w * 0.3)} ${n(cy - py * w * 0.3)} ${n(x0 - px * w / 2)} ${n(y0 - py * w / 2)}Z`;
}
/** A head of hair: a mass along `base` with locks streaming from it, each [rootX, rootY, tipX, tipY, width, bend]. */
function hair(base: number[], locks: number[][], fill: string, sw = 1.4): string {
  let d = dSmooth(base, true);
  for (const l of locks) d += dLock(l[0]!, l[1]!, l[2]!, l[3]!, l[4]!, l[5]!);
  return path(d, { fill: K, stroke: K, 'stroke-width': sw * 2, 'stroke-linejoin': 'round' }) + path(d, { fill });
}

/** Path data for a row of billows: each pair of neighbouring points is bridged by a bump `h[i]` high. */
function dBumps(p: number[], h: number[]): string {
  let d = `M${n(p[0]!)} ${n(p[1]!)}`;
  for (let i = 0; i < p.length / 2 - 1; i++) {
    const x0 = p[i * 2]!, y0 = p[i * 2 + 1]!, x1 = p[i * 2 + 2]!, y1 = p[i * 2 + 3]!;
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const k = (h[i] ?? 0) * 1.33, nx = ((y1 - y0) / len) * k, ny = (-(x1 - x0) / len) * k;
    const ex = (x1 - x0) * 0.08, ey = (y1 - y0) * 0.08;
    d += `C${n(x0 + nx + ex)} ${n(y0 + ny + ey)} ${n(x1 + nx - ex)} ${n(y1 + ny - ey)} ${n(x1)} ${n(y1)}`;
  }
  return d;
}

/** A cloud in outline, its line swelling on the upper right of every billow, standing on inked base strokes. */
function cloud(p: number[], h: number[], base: number[][], sw = 1.3, swell = 1.8): string {
  const d = dBumps(p, h) + 'Z';
  let out = path(d, { fill: K, stroke: K, 'stroke-width': sw, 'stroke-linejoin': 'round' });
  out += path(d, { fill: PAGE, transform: `translate(${n(-swell * 0.45)} ${n(swell)})` });
  for (const b of base) out += path(dPoly(b), { fill: K });
  return out;
}

/** A mass of rolling dust: billows along the top, closed along the ground. */
function dust(p: number[], h: number[], floor: number, fill = CREAM): string {
  const d = `${dBumps(p, h)}L${n(p[p.length - 2]!)} ${n(floor)}L${n(p[0]!)} ${n(floor)}Z`;
  let crease = '';
  for (let i = 0; i < p.length / 2 - 1; i++) {
    const x0 = p[i * 2]!, y0 = p[i * 2 + 1]!, x1 = p[i * 2 + 2]!, y1 = p[i * 2 + 3]!, hh = h[i] ?? 0;
    if (hh < 8 || i % 2 === 1) continue;
    // A short curl under the left shoulder of the billow, where it rolls over the one behind.
    const mx = x0 + (x1 - x0) * 0.3, my = y0 + (y1 - y0) * 0.3 + hh * 0.9;
    crease += `M${n(mx - 3)} ${n(my - 3)}Q${n(mx)} ${n(my + 3)} ${n(mx + (x1 - x0) * 0.32)} ${n(my + 1)}`;
  }
  return path(d, { fill }) + path(dBumps(p, h), { ...INKLINE, 'stroke-width': 2.2 }) + path(crease, { ...INKLINE, 'stroke-width': 1.5 });
}

/** A sage bush: slender serrated fronds fanning from a short foot centred on `cx` out to the given tips. */
function sage(cx: number, y: number, tips: number[]): string {
  let d = '', lo = Infinity, hi = -Infinity;
  for (let i = 0; i < tips.length; i += 2) {
    const tx = tips[i]!, ty = tips[i + 1]!, bx = cx + (tx - cx) * 0.42;
    lo = Math.min(lo, bx); hi = Math.max(hi, bx);
    const len = Math.hypot(tx - bx, ty - y) || 1;
    const ux = (tx - bx) / len, uy = (ty - y) / len, px = -uy, py = ux;
    const w = Math.max(2.4, len * 0.1);
    const at = (t: number, o: number) => `${n(bx + ux * len * t + px * w * o)} ${n(y + uy * len * t + py * w * o)}`;
    // Each side climbs to the tip, throwing off small leaves that point up and out.
    const leaf = (s: number, t: number) => [at(t - 0.06, s * (1 - t * 0.85)), at(t + 0.07, s * (2.1 - t * 1.2)), at(t + 0.01, s * (0.8 - t * 0.7))];
    const up = [0.22, 0.4, 0.57, 0.74].flatMap((t) => leaf(-1, t));
    const down = [0.8, 0.64, 0.47, 0.3].flatMap((t) => leaf(1, t).reverse());
    d += `M${at(0, -1)}L${up.join('L')}L${at(1, 0)}L${down.join('L')}L${at(0, 1)}Z`;
  }
  d += `M${n(lo - 14)} ${n(y + 2)}L${n(lo - 2)} ${n(y - 4)}L${n((lo + hi) / 2)} ${n(y - 7)}L${n(hi + 2)} ${n(y - 4)}L${n(hi + 16)} ${n(y + 2.6)}L${n((lo + hi) / 2)} ${n(y + 4)}Z`;
  return path(d, { fill: DARK });
}

/** A low tuft of grass: a flat fan of spikes on a stroke of ground. */
function grassTuft(x: number, y: number, s: number, seed: number, tall = 0.5): string {
  const r = rng(seed);
  let d = '';
  const blades = 11;
  for (let i = 0; i < blades; i++) {
    const t = (i / (blades - 1)) * 2 - 1;
    const bx = x + t * s * 0.6, w = s * 0.07;
    const tx = x + t * s * (0.9 + r() * 0.2), ty = y - s * (tall + r() * 0.16) * (1.05 - Math.abs(t) * 0.8);
    d += `M${n(bx - w)} ${n(y)}L${n(tx)} ${n(ty)}L${n(bx + w)} ${n(y)}Z`;
  }
  d += `M${n(x - s * 1.15)} ${n(y - 0.4)}L${n(x + s * 1.2)} ${n(y - s * 0.03)}L${n(x + s * 0.6)} ${n(y + s * 0.07)}L${n(x - s * 0.7)} ${n(y + s * 0.06)}Z`;
  return path(d, { fill: DARK });
}

/** A coach wheel seen a little from the side: an upright oval rim with its thickness showing on one edge. */
function wheel(cx: number, cy: number, rx: number, ry: number, side: number): string {
  let out = ellipse(cx + side * 3.4, cy + 1, rx, ry, { fill: CREAM, stroke: K, 'stroke-width': 2.2 });
  out += ellipse(cx, cy, rx, ry, { fill: CREAM, stroke: K, 'stroke-width': 2.2 });
  const ix = rx - 7.4, iy = ry - 8.6;
  out += ellipse(cx, cy, ix, iy, { fill: DARK, stroke: K, 'stroke-width': 2 });
  let d = '';
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    d += `M${n(cx + Math.cos(a) * 4)} ${n(cy + Math.sin(a) * 6)}L${n(cx + Math.cos(a) * (ix - 1))} ${n(cy + Math.sin(a) * (iy - 1))}`;
  }
  out += path(d, { fill: 'none', stroke: K, 'stroke-width': 5.2 });
  out += path(d, { fill: 'none', stroke: CREAM, 'stroke-width': 3.2 });
  out += ellipse(cx, cy, 8.4, 11.6, { fill: CREAM, stroke: K, 'stroke-width': 2 });
  out += ellipse(cx - side * 1.8, cy, 4.6, 7, { fill: CREAM, stroke: K, 'stroke-width': 1.6 });
  return out;
}

/** Sky and far country behind the coach. */
function coachCountry(): string {
  let out = '';
  out += cloud([443, 604, 470, 597, 487, 594, 513, 588, 549, 584, 609, 582, 633, 590, 656, 598, 699, 603],
    [0.3, 0.6, 6, 7.5, 19, 4, 3.5, 1.2], [[443, 604.6, 600, 601.4, 640, 603, 602, 605.4], [586, 597.6, 660, 597.2, 699, 603.4, 650, 600.6, 600, 600.4]]);
  out += cloud([710, 603, 740, 596, 753, 592, 762, 590, 786, 578, 820, 576, 844, 584, 866, 592, 884, 598.4],
    [0.2, 0.4, 3, 9, 12, 5, 0.8, 0.4], [[710, 603.6, 790, 599, 828, 599.4, 780, 602], [782, 595.6, 850, 595.4, 884, 598.6, 846, 599.2, 800, 598.6]]);
  out += cloud([685, 663, 707, 658.4, 729, 656, 743, 659, 766, 663.2], [0.2, 6.5, 2.4, 0.3], [[685, 663.4, 730, 661.6, 766, 663.2, 730, 665]], 1.2, 1.4);

  // The left mesa: a long table stepping down to the right, its clefts in shadow.
  out += cut([404, 643, 425, 640, 443, 637, 447, 630, 462, 627.4, 478, 627, 493, 629, 520, 630, 533, 632, 539, 640, 545, 652,
    562, 655, 570, 658, 576, 672, 583, 685, 600, 691, 622, 698, 600, 700, 404, 700], PAGE, 2.2);
  out += rect(404, 692, 222, 12, { fill: PAGE });
  let shade = '';
  shade += 'M427 640L431 640L424 666L421 664Z';
  shade += 'M441 638L447 631L441 655L430 669L435 652Z';
  shade += 'M459.4 631L461.4 631L460.4 641Z';
  shade += 'M470 631L473.6 631L466 652L461.4 664Z';
  shade += 'M480 654L482 655L478.4 667Z';
  shade += 'M493 629L503.4 630L508 660L515 675L526 688L509 676L500 667L497.4 650Z';
  shade += 'M519.4 631L522.6 631L523.4 641Z';
  shade += 'M527 632L533 632L539 640L545 652L562 655L570 658L576 672L583 685L600 691L622 698L592 693L570 685L560 679L553 660L546 655L551 676L558 686L549 676L540 656L533 642Z';
  shade += 'M556 659L560 660L568 679L563.4 676.4Z';
  out += path(shade, { fill: DARK, stroke: K, 'stroke-width': 0.8, 'stroke-linejoin': 'round' });
  out += cut([554.6, 660, 557.4, 660.6, 564.6, 677, 562, 675.4], PAGE, 0);
  out += pen([527, 675, 540, 680, 550, 683, 558, 690], 1.6);
  out += path('M543 692L548 695M568 698L574 700M585 700.6L590 702', { ...INKLINE, 'stroke-width': 1.5 });
  // Timber along its foot.
  out += cut([404, 692, 420, 690, 425, 686, 428, 690, 432, 684, 436, 678, 440, 686, 445, 690, 450, 684, 455, 678, 458, 683,
    463, 692, 468, 696, 472, 690, 476, 694, 480, 690, 484, 697, 490, 700, 496, 698, 500, 702, 506, 703, 512, 704, 520, 706,
    530, 708, 538, 710, 500, 709.4, 480, 709, 465, 710, 450, 712, 470, 716, 478, 718, 460, 717.4, 445, 715, 425, 717.4, 404, 717.4], DARK, 0.8);
  out += path('M432 734L438 733.4L438 735ZM443 733L456 732.4L456 734.4L444 734.6Z', { fill: DARK });

  // The far butte with its two pillars.
  out += cut([761, 698, 777, 689, 787, 676, 801, 670, 807, 664, 810, 648, 811, 639, 817.5, 638, 818.4, 652, 820, 648, 821.5, 626,
    838, 625, 846, 627, 860.6, 628.5, 863, 642.5, 867, 654, 871, 659.5, 873, 640, 882, 640, 884, 659.5, 888, 664, 891, 671, 912, 681,
    912, 700, 761, 700], PAGE, 2.2);
  shade = 'M837.6 625.6L840.2 626L839.6 646L838 642.6Z';
  shade += 'M846 627L860.6 628.5L863 642.5L867 654L871 659.5L872.4 648L877.4 641L882 640L884 659.5L888 664L891 671L912 681L912 689L895 681L880 672L872 665L862 661L852 663L848 661L847 640Z';
  shade += 'M812.6 640L814.2 640L813.4 656L811.6 662Z';
  out += path(shade, { fill: DARK, stroke: K, 'stroke-width': 0.8, 'stroke-linejoin': 'round' });
  out += cut([849.6, 630, 852, 631, 853.4, 644, 851, 641], PAGE, 0);
  out += cut([801, 674.6, 820, 672.6, 846, 671, 822, 674], K, 0);
  out += cut([818, 690.4, 850, 687, 861, 684.6, 863, 680.6, 866, 684, 871, 687.6, 912, 687.4, 912, 690, 860, 689.6], DARK, 0.8);
  // The small butte before it.
  out += cut([679.4, 703, 706, 699, 742.5, 690.5, 752, 685, 756.5, 678.5, 763.5, 677, 770.5, 677, 773, 680, 784.5, 680.6, 777, 689,
    770.5, 694.7, 761, 698, 730, 706], PAGE, 2.2);
  out += cut([679.4, 703, 706, 699, 742.5, 690.5, 752, 685, 753, 687.6, 743, 693.6, 706, 701.6], DARK, 0.6);
  out += cut([706, 704.6, 742.5, 695.6, 750, 692, 744, 697.6], DARK, 0.6);
  out += cut([763.5, 677.6, 765, 678, 765, 686, 763.8, 684], K, 0);
  out += cut([761, 698, 770.5, 694.7, 777, 689, 784.5, 680.6, 780, 688.4, 773, 695], DARK, 0.6);
  out += cut([773, 692.6, 784, 692.2, 784, 693.8], K, 0);
  // Scrub across the middle distance.
  out += cut([681, 726.5, 706, 721.4, 712, 719.6, 716, 721, 722, 718, 728, 720, 734, 716.6, 740, 718.6, 745, 714, 749, 716, 753.6, 710.5,
    758, 713.6, 762, 712, 767.6, 718, 773, 715, 778, 717, 784.5, 713.8, 789, 715, 795.7, 709.5, 800, 711.6, 807, 706.7, 812, 708.6,
    818, 703.5, 823, 704.6, 829, 698, 834, 702, 840.5, 704.5, 846, 701.6, 851.7, 704, 857, 700.6, 863, 699.7, 867, 701, 871, 696.5,
    876, 699.6, 882.5, 699, 888, 700.6, 893.7, 698, 900, 700.6, 912, 700, 912, 711.5, 891, 711.5, 863, 715.7, 829, 718.6, 801, 721.4,
    767.6, 725.6, 737, 730.4, 756.5, 724.8, 720, 726], DARK, 0.8);
  out += cut([818, 713.5, 830, 709, 842, 704.5, 838, 709, 826, 713.4], PAGE, 0);
  out += cut([887, 718.6, 897, 714.6, 912, 713.5, 912, 717.6], DARK, 0.6);
  out += path('M711 743.8L717 743.4L717 745.2ZM721.5 743.8L727 743.6L727 745.4L721.5 745.2ZM728.5 744.6L737 744.2L734 746Z', { fill: DARK });
  return out;
}

/** The coach itself: body, boots, roof load and running gear. */
function coachBody(): string {
  let out = '';
  // Running gear and the front boot, in shadow.
  out += cut([462, 818, 476, 812, 494, 838, 502, 843, 566, 850, 572, 845, 590, 800, 603.6, 748, 612, 728, 626, 724, 640, 740,
    662, 768, 690, 776, 712, 788, 704, 798, 676, 806, 660, 816, 650, 826, 646, 850, 640, 875, 628, 892, 606, 904, 585, 890,
    547, 881, 534, 884, 531, 896, 517, 896, 514, 882, 500, 880, 470, 864, 458, 840], DARK, 2.2);
  // The leather rear boot: a lit tan hide, creased where it is strapped down.
  out += soft([466, 762, 455, 768, 447, 780, 441, 793, 432, 803, 424, 814, 426, 824, 440, 828, 458, 824, 472, 815, 470, 790], TAN, 2.2);
  out += soft([466, 764, 470, 790, 472, 815, 462, 821, 464, 800, 462, 780], DARK, 0);
  out += soft([428, 818, 440, 816, 452, 818, 446, 826, 432, 825], BROWN, 0);
  out += pen([458, 772, 450, 786, 446, 800], 1.6) + pen([447, 800, 440, 810, 436, 820], 1.4) + pen([452, 770, 446, 777], 1.2);
  out += pen([432, 806, 438, 808, 444, 812], 1.3) + pen([462, 790, 457, 806, 452, 814], 1.3);
  out += cut([440, 794, 444, 790, 446, 798, 441, 804], TAN_LIGHT, 0);
  // The load on the roof.
  out += cut([492, 730, 497, 722, 506, 719, 516, 720, 521, 712, 530, 707.6, 541, 706, 550, 709, 556, 714, 562, 718, 570, 713.6, 580, 711,
    590, 712, 598, 716, 603, 722, 605, 730], DARK, 2);
  out += cut([522, 719.6, 525, 713, 532, 709.4, 541, 708, 548, 711, 551, 716, 545, 719, 534, 718], TAN, 1);
  out += cut([531, 711.6, 540, 710, 545, 712.4, 537, 713.4], TAN_LIGHT, 0);
  out += cut([499, 727, 501, 723.4, 508, 721.4, 516, 722.4, 519, 726, 512, 727.6], BROWN, 1);
  out += cut([541, 727, 546, 721.6, 556, 720, 563, 722.6, 560, 727], TAN, 1);
  out += cut([569, 721, 572, 716, 580, 713.4, 588, 714.6, 591, 719, 584, 721.6], BROWN, 1);
  out += cut([574, 716.6, 580, 715, 585, 716.4, 579, 717.6], TAN, 0);
  // The roof rail.
  out += cut([474, 730, 549, 725, 603, 723.6, 603, 730.5, 549, 732, 474, 737], DARK, 0);
  out += cut([512, 730.6, 546, 728.4, 546, 731, 512, 733.4], TAN, 0) + cut([553, 728.4, 584, 727, 584, 729.6, 553, 731], TAN, 0);
  out += strap([474, 737, 511, 734, 549, 732, 588, 730.6, 603, 730.5], 1.7, CREAM, 0.9);
  for (const x of [473.6, 509, 549, 587, 602.4]) {
    const top = 728.6 - (x - 473) * 0.048, foot = 737 - (x - 473) * 0.05;
    out += strap([x, top, x + 0.2, foot], 1.6, CREAM, 0.9);
  }
  out += strap([473, 728.6, 511, 726, 549, 723.6, 602, 722.4, 622, 724], 2.2, CREAM, 1);
  // Roof: a pale arched band.
  const roofTop = [461, 744, 480, 740.5, 505, 737.5, 530, 736, 560, 735.8, 590, 736.6, 607, 738];
  const roofFoot = [605, 746.5, 590, 745, 560, 744, 530, 744.4, 505, 746, 480, 749.5, 464, 753];
  out += cut([...roofTop, ...roofFoot], CREAM, 2.2);
  out += pen([463, 748.6, 480, 745, 505, 741.8, 530, 740.4, 560, 740, 590, 740.8, 606, 742.4], 1.2);
  // Body: lighter panels above the belt, deeper below.
  const leftEdge = [464, 754, 466, 775, 470, 795, 476, 814, 484, 828, 494, 838, 502, 843];
  const rightEdge = [572, 845, 582, 822, 590, 800, 598, 775, 603.6, 748];
  out += cut([...leftEdge, 520, 847, 540, 850, 566, 850, ...rightEdge], TAN_LIGHT, 0);
  out += path(`${dSmooth([477, 810, 505, 812.5, 530, 814, 555, 812.5, 585, 808])}L582 822L572 845L566 850L540 850L520 847L502 843L494 838L484 828Z`, { fill: TAN });
  out += cut([...leftEdge, 520, 847, 540, 850, 566, 850, ...rightEdge], 'none', 2.2);
  out += pen([477, 810, 505, 812.5, 530, 814, 555, 812.5, 585, 808], 1.5);
  // Pale corner posts following the curve of the body.
  out += cut([464, 754, 466, 775, 470, 795, 476, 814, 484, 828, 494, 838, 497.4, 835.6, 488, 825.6, 480.4, 812, 474.6, 794, 470.6, 775, 468.6, 754], CREAM, 1.5);
  out += cut([603.6, 748, 598, 775, 590, 800, 582, 822, 572, 845, 568, 843, 577.6, 821, 585.6, 799, 593.4, 774, 599, 748], CREAM, 1.5);
  // Door stiles below the belt.
  out += cut([503.6, 812.6, 508.6, 813, 509.4, 846, 505, 845], CREAM, 1.3) + cut([543.6, 813.4, 549, 813, 549.6, 850, 544.6, 850], CREAM, 1.3);
  // Windows: pale frames, dark glass with a glint.
  const light = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    const cx = (x0 + x1 + x2 + x3) / 4, cy = (y0 + y1 + y2 + y3) / 4;
    const inset = (x: number, y: number) => [x + Math.sign(cx - x) * 3.4, y + Math.sign(cy - y) * 4];
    return cut([x0, y0, x1, y1, x2, y2, x3, y3], CREAM, 1.8)
      + cut([...inset(x0, y0), ...inset(x1, y1), ...inset(x2, y2), ...inset(x3, y3)], DARK, 1.2)
      + cut([x0 + 5, y0 + 9, x0 + 6.4, y0 + 7, x3 + 6.6, y3 - 12, x3 + 5.4, y3 - 9], CREAM, 0);
  };
  out += light(478, 754, 504, 752, 504.5, 804, 481.4, 802);
  out += light(551, 750, 583, 751.5, 580, 803, 551.5, 804);
  out += cut([509, 750, 548, 750, 548.5, 814, 509.5, 814], CREAM, 1.8);
  out += cut([513.6, 754, 542.4, 754, 542.4, 799, 513.6, 799], DARK, 1.2);
  out += cut([515.6, 762, 517, 760, 517, 790, 515.6, 792], CREAM, 0);
  out += path('M512.4 806L512.4 803.6L540 803.6L540 806', { ...INKLINE, 'stroke-width': 1.5 }) + ellipse(527, 810, 1.6, 0.9, { fill: K });
  out += path('M522 817.6L523.6 817.6', { ...INKLINE, 'stroke-width': 1.4 });
  // Lamps.
  out += rect(469, 761, 7, 12.6, { rx: 2.2, fill: CREAM, stroke: K, 'stroke-width': 2 });
  out += rect(585, 755.6, 10, 12, { rx: 3, fill: CREAM, stroke: K, 'stroke-width': 2.6 });
  // The sill the body hangs on.
  out += cut([499, 846, 520, 850.4, 545, 853, 571, 852, 573, 857, 546, 859.6, 520, 857, 501, 852.6], CREAM, 1.6);
  out += pen([510, 852, 530, 854.6], 1);
  // Driver's seat, the box under it, the side lamp and the dash rail.
  out += rect(616, 775.5, 23, 21.5, { fill: TAN_LIGHT, stroke: K, 'stroke-width': 1.6 });
  out += cut([614, 767.5, 642, 767.5, 644, 770.6, 642, 774, 614, 774], CREAM, 1.8);
  out += pen([615, 770.8, 642, 770.8], 0.9);
  out += rect(600, 781, 21, 11, { rx: 3, fill: TAN, stroke: K, 'stroke-width': 2 });
  out += rect(613, 782.4, 7, 8.2, { rx: 2, fill: DARK });
  out += path(dSmooth([641, 774, 640, 796, 646, 806, 658, 808, 666, 802, 672, 788, 678, 784, 706, 784]), { ...INKLINE, stroke: CREAM, 'stroke-width': 1.7 });
  out += path('M610 802L609.4 832M600 829L620 828M606 832L601 838', { ...INKLINE, stroke: CREAM, 'stroke-width': 1.5 });
  out += path('M616.6 754L620 765M667 772.6L672.6 783M685 777.6L686.6 781.6', { ...INKLINE, stroke: CREAM, 'stroke-width': 1.8 });
  return out;
}

/** The driver on the box, reins in both hands. */
function coachDriver(): string {
  let out = '';
  // Far arm reaching forward, then the body.
  out += cut([662, 724, 672, 732, 679, 736, 677, 744, 668, 742.6, 658, 736], DARK, 2);
  out += soft([640, 699, 650, 697.6, 661, 703, 664.4, 712, 666.3, 721, 670, 730, 675, 738, 671, 745, 662, 748, 664, 760, 640, 757,
    631, 751, 629, 740.6, 626, 733, 624, 725, 626, 714.6, 628, 706.8, 634, 701], DARK, 2.2);
  // Shirt sleeve.
  out += cut([631, 706, 637.7, 708.8, 641.6, 714.6, 642.3, 718.5, 639, 725, 637.7, 731, 649.4, 733.5, 650.7, 739.3, 645.5, 740.6,
    632.5, 738, 629.3, 732.8, 628, 722.4, 627.3, 712], BROWN, 1.6);
  out += path('M636 710.6L639.6 716L640 720M632 727L636.6 728.6M640 735L646 736', { ...INKLINE, 'stroke-width': 1.3 });
  // Gloved hands.
  out += circle(679.6, 740, 4.2, { fill: CREAM, stroke: K, 'stroke-width': 2.6 });
  out += ellipse(659.4, 737.4, 6.4, 4.8, { fill: CREAM, stroke: K, 'stroke-width': 1.8 });
  out += cut([650.4, 733, 653.6, 733.4, 653.4, 741.6, 650.6, 741], CREAM, 1.5);
  // Legs: the thigh along the seat, the boot dropping to the footboard.
  out += cut([628, 760, 633.8, 753.6, 643, 752.6, 652, 755, 657.9, 760, 657, 764, 652, 765.3, 649.4, 770.5, 643, 764, 633.8, 762.7], BROWN, 1.6);
  out += cut([649.4, 770.5, 652, 765.3, 657, 764, 660, 774, 661, 784, 654, 785, 652, 777], DARK, 1.6);
  out += path(dLock(654, 772, 662, 792, 6, 2) + dLock(657, 773, 658, 788, 4, -1), { fill: BROWN });
  // Head and hat: a lit face with a dark moustache under a flat-crowned, wide-brimmed hat.
  out += cut([647, 692, 662, 692.6, 662.4, 699, 659, 703.6, 653, 705, 648.6, 701], PAGE, 1.4);
  out += cut([646, 692, 649.4, 692.6, 649.6, 700.6, 648.4, 702.6, 646.4, 699], DARK, 0);
  out += cut([654, 700, 659.6, 699.6, 660.4, 702.4, 657.4, 703.6, 655, 702], DARK, 0);
  out += cut([654, 694, 662, 694.4, 661.4, 696.2, 655, 696], DARK, 0);
  out += cut([646.6, 689, 647, 679.6, 649.6, 676.4, 655, 677.4, 660.6, 676, 662.6, 679, 663, 689, 655, 690.4], DARK, 2);
  out += soft([632, 689, 640, 686.5, 652, 686.6, 664, 687.6, 672, 690.5, 668, 693.5, 655, 695, 642, 693.5, 634, 691.5], DARK, 2);
  out += cut([650, 679.5, 648.4, 684.6, 653.4, 683.4], BROWN, 0);
  out += path('M641.6 688.6L661 690.6', { ...INKLINE, stroke: TAN, 'stroke-width': 1.3 });
  return out;
}

/** The off-side horse: bay head and neck, dark body, both forelegs thrown forward. */
function farHorse(): string {
  let out = '';
  // Hind leg seen between the near horse's legs.
  out += soft([640, 850, 654, 862, 653, 900, 657, 915, 664, 934, 668, 944, 656, 945, 648, 926, 642, 900, 636, 870], DARK, 2);
  out += path(`${dSmooth([688, 876, 697, 903, 695, 924, 687, 932, 677, 929, 672, 918, 666, 900, 668, 884], true)}${dSmooth([676.6, 908, 685, 906.4, 688.6, 915, 686.4, 924, 680, 924.6], true)}`,
    { fill: DARK, stroke: K, 'stroke-width': 1.8, 'fill-rule': 'evenodd', 'stroke-linejoin': 'round' });
  // Body.
  out += soft([857, 798, 858.5, 812, 857, 826, 857.6, 834, 854, 848, 852, 859, 850, 870, 840, 880, 829, 882, 804, 883, 774, 881,
    750, 876, 745, 850, 770, 835, 800, 830, 835, 837, 844, 815, 852, 796], DARK, 2.2);
  // Forelegs: one reaching, one folded.
  out += soft([851, 868, 867, 878.6, 874, 885.5, 875.5, 894.5, 869.5, 908, 864, 917, 861.6, 926.4, 853.6, 929.5, 844.5, 934.3,
    835.5, 935.5, 833.6, 929.8, 837.7, 920.7, 844.5, 919.5, 853.6, 918.4, 857, 908, 861.6, 894.5, 858, 887.7, 844.5, 883, 832, 880], DARK, 2.2);
  out += soft([822, 882, 819.5, 897, 815, 908, 808, 916, 797, 923, 787.7, 929.8, 787.7, 942, 782, 950, 776.4, 949, 774, 940,
    779.8, 929.8, 790, 919.5, 801.4, 912.7, 806, 906, 808, 892, 803.6, 879], DARK, 2.2);
  out += soft([806, 872, 850, 866, 848, 878, 830, 880.6, 806, 881], DARK, 0);
  // Harness marks on the dark coat.
  out += path('M772 860C770 866 768 872 767 876M785.6 858C787 866 790 874 792.4 881M788.6 858C790 866 793 874 795 880M842 853.6C842.6 860 841 868 838 873',
    { ...INKLINE, stroke: CREAM, 'stroke-width': 1.4 });
  // Neck and shoulder.
  out += cut([858, 765, 846, 772, 834, 779, 824, 790, 814, 806, 797, 818, 793, 836, 820, 834, 835, 838, 839, 830, 844, 816, 848, 803, 853, 794, 855, 789], TAN, 1.8);
  out += cut([854, 789, 869, 807, 875, 812, 878, 819, 868, 822, 859, 813, 857.4, 799, 853, 796], DARK, 1.6);
  // Mane, blown back off the crest.
  out += hair([860, 757, 848, 757, 836, 763, 824, 773, 814, 785, 806, 800, 820, 806, 834, 790, 846, 777, 856, 768],
    [[858, 757, 836, 746, 8, -4], [848, 759, 822, 755, 9, -5], [838, 764, 810, 766, 9, -5], [828, 771, 800, 778, 8, -4],
      [818, 782, 796, 792, 7, -3], [810, 794, 792, 806, 6, -2]], DARK);
  // Head.
  out += cut([870, 764, 873.8, 751.7, 878.6, 761, 878, 767], BROWN, 1.8);
  out += soft([858.5, 765, 866, 761, 878.3, 763.4, 885.5, 776, 891, 794, 895.4, 808.4, 894.5, 815.6, 889, 822, 882, 822.4, 878, 819,
    874.7, 812, 869.3, 806.6, 856.7, 795.8, 854, 788.6, 854, 775], TAN, 2.2);
  out += cut([856.6, 767, 858.5, 750, 864.6, 759.4, 866, 765.6], TAN, 1.8);
  out += cut([859.4, 757, 861, 763, 863, 763.6], BROWN, 0);
  out += cut([872, 763, 879, 763.4, 886, 774, 889.6, 784, 884, 777, 880, 769], DARK, 0);
  out += cut([880.6, 774, 882.4, 775, 885, 787, 883, 784], CREAM, 0);
  // Bridle.
  out += strap([854.8, 772, 855.4, 792], 1.6);
  out += strap([858.5, 770.6, 866, 767, 874.7, 765], 2.2);
  out += strap([859, 772, 866, 790, 875, 809.3], 2);
  out += strap([876.5, 802, 883, 799, 890, 797.6], 2.4);
  out += circle(875, 809.3, 2.6, { fill: CREAM, stroke: K, 'stroke-width': 1.6 }) + circle(875, 809.3, 0.9, { fill: K });
  out += circle(859, 771.6, 1.6, { fill: CREAM, stroke: K, 'stroke-width': 1.2 });
  out += ellipse(872, 781.7, 2.7, 3, { fill: K }) + ellipse(887.4, 812, 1.9, 2.6, { fill: K });
  out += pen([880, 820.4, 884, 818.6, 888, 819.6], 1.2);
  // Collar and the strap dropping from it.
  out += cut([799, 838.6, 820.7, 833.6, 829.7, 834, 846, 843.5, 842.4, 845.6, 835, 841.8, 817, 839.6], CREAM, 1.5);
  out += cut([788.6, 819.6, 794.6, 820, 791.6, 834, 787, 833.6], CREAM, 1.4);
  return out;
}

/** The near horse: a dun at full gallop, hind legs gathered under, one foreleg folded. */
function nearHorse(): string {
  let out = '';
  // Tail streaming down and back from the croup.
  out += hair([653, 822, 645, 830, 642, 842, 648, 850, 655, 838],
    [[651, 824, 608, 864, 16, -8], [647, 832, 610, 884, 16, -5], [647, 840, 620, 894, 14, -2], [651, 846, 636, 892, 10, 1],
      [652, 826, 604, 846, 9, -7]], TAN);
  out += path(dLock(646, 834, 614, 880, 6, -4) + dLock(648, 842, 624, 888, 5, -2) + dLock(649, 828, 612, 860, 4, -6), { fill: DARK });
  // The off foreleg, in shadow.
  out += soft([700, 872, 700, 896, 694, 912, 686, 930, 680, 944, 676, 953, 674, 961, 688, 964, 691, 950, 698, 938,
    710, 922, 720, 908, 727, 894, 730, 876], DARK, 2.2);
  // Near hind leg.
  out += soft([660, 858, 692, 866, 690, 884, 678, 896, 670, 903, 668.6, 910, 672, 922, 676, 937.7, 674, 946, 664, 946,
    662, 930, 653, 916, 648.6, 901, 649, 881, 647, 860], TAN, 2.2);
  // Near foreleg: forearm thrust out, cannon folded back, hoof clear of the ground.
  out += soft([745, 860, 749, 875, 767, 885.5, 776.4, 893.4, 778.6, 899, 774, 908, 767, 918.4, 764, 927.5, 762, 933.6, 753.6, 937.7,
    748, 931, 754.8, 927.5, 762.7, 917, 769.6, 906, 766, 899.5, 753.6, 894.5, 740, 885.5, 735, 870], TAN, 2.2);
  out += cut([776.4, 893.8, 778.4, 899, 774, 908, 767, 918.4, 764, 927.5, 762.4, 932.6, 759.4, 930, 765.6, 915, 771.6, 904, 771, 897], DARK, 0);
  out += soft([749, 928.6, 743.4, 928.4, 733.6, 940, 735, 946.4, 746.8, 943.6, 754, 938, 754.6, 931.6], CREAM, 2.2);
  out += pen([741, 931.6, 739.6, 938, 741, 944.6], 1.4);
  // Body and neck.
  out += soft([649, 824, 656, 814, 668, 808, 684, 805, 700, 806.4, 712, 810, 728, 810, 744, 806, 758, 796, 770, 781, 780, 769, 787, 768,
    784, 794, 783, 801, 775, 812, 770, 826, 768.6, 837, 763, 850, 753, 861, 746, 866.6, 730, 875, 708, 873, 690, 868, 670, 867,
    654, 863, 646.6, 850, 645.6, 836], TAN, 2.2);
  out += cut([654, 858, 686, 865, 682, 877, 655, 875], TAN, 0) + cut([737, 866, 750, 862, 753, 876, 741, 879], TAN, 0);
  // Muscle and shadow.
  out += pen([674, 818, 670, 832, 667, 848], 1.6) + pen([686, 866, 681, 872, 684, 880], 1.4);
  out += cut([772, 800, 779.4, 799, 776, 812, 771, 826, 769.6, 837, 765, 846, 766, 830, 768.6, 814], DARK, 0);
  out += pen([746, 866, 750, 870, 748, 876], 1.3) + pen([735, 870, 741, 877, 752, 884], 1.2);
  // Mane, in locks streaming back off the crest.
  out += hair([789, 760, 780, 757, 766, 761, 752, 770, 738, 782, 724, 794, 710, 806, 728, 810, 744, 806, 758, 796, 770, 781, 780, 770, 788, 768],
    [[786, 759, 762, 748, 8, -4], [776, 760, 748, 756, 9, -5], [764, 765, 734, 764, 10, -6], [752, 773, 722, 778, 10, -5],
      [740, 783, 710, 792, 9, -4], [728, 794, 700, 806, 8, -3], [716, 803, 694, 814, 6, -2]], DARK);
  // Head.
  out += cut([797, 766, 800, 754.4, 804.6, 763, 803.6, 769], BROWN, 1.8);
  out += soft([786, 766, 795, 763, 804.6, 768.8, 810, 776, 817, 794, 821.7, 808.4, 824.4, 813.8, 822.6, 819, 818, 823.7, 811.8, 824.6,
    806.4, 821, 802, 815.6, 792, 804.8, 785.7, 799.4, 783, 794, 781.6, 780], TAN, 2.2);
  out += cut([783, 768, 784, 751.7, 790.6, 761.6, 791.6, 767], TAN, 1.8);
  out += cut([785.6, 758.6, 787, 765, 789.4, 765.6], BROWN, 0);
  out += cut([806, 775, 808, 776, 810.6, 784.6, 808.4, 782], CREAM, 0);
  out += cut([788, 801.6, 801, 813.6, 804, 819.6, 797, 813, 786, 803], DARK, 0);
  // Bridle.
  out += strap([782, 772.6, 782.4, 786, 783, 799], 1.6);
  out += strap([785.7, 772.4, 793, 769, 801, 767], 2.3);
  out += strap([786.4, 777.8, 794, 796, 802.4, 814], 2);
  out += strap([802.8, 805.7, 810, 801.6, 819, 799.4], 2.5);
  out += circle(785.8, 777, 1.7, { fill: CREAM, stroke: K, 'stroke-width': 1.2 });
  out += ellipse(798, 784, 2.8, 3.1, { fill: K }) + ellipse(816, 815, 1.9, 2.7, { fill: K });
  out += pen([808.6, 822.6, 813, 820.6, 817.6, 821.6], 1.2);
  return out;
}

/** Straps, pole and reins: everything that ties the team to the coach. */
function coachHarness(): string {
  let out = '';
  // Saddle strap and girth, then the breast collar.
  out += strap([709, 812, 705.6, 832, 707, 852, 712, 870, 717, 880], 3.8);
  out += strap([738, 808, 739.6, 822, 745, 832, 750, 838], 5.4);
  out += pen([742.6, 812, 743.6, 824, 748, 832], 0.9);
  // The pole and its swingletree.
  out += cut([600, 866.5, 634, 860, 748, 837, 752, 840, 770, 845, 775, 848.4, 768, 850, 750, 845, 635, 864.8, 600, 870.6], CREAM, 1.8);
  out += cut([752, 840, 764, 838.6, 770, 841, 760, 842.6], CREAM, 1.4);
  out += ellipse(708, 848.2, 1.7, 1, { fill: K }) + ellipse(740, 841.4, 1.8, 1, { fill: K }) + ellipse(661, 857.6, 0.9, 0.9, { fill: K });
  // Reins: one pair down to the near horse's bit, one across to the far horse, and the whip.
  out += path('M682 745L736 778', { ...INKLINE, 'stroke-width': 2.6 });
  out += path(dSmooth([664, 742, 686, 766, 712, 786, 730, 795]), { ...INKLINE, 'stroke-width': 3.2 });
  out += path(dSmooth([664, 742, 686, 766, 712, 786, 730, 795]), { ...INKLINE, stroke: TAN_LIGHT, 'stroke-width': 0.9 });
  out += strap([722, 790.6, 734, 797, 748, 803, 774, 811, 800, 815], 2.2);
  out += strap([820.7, 800, 836, 806, 852, 810, 873, 811.6], 1.6);
  out += circle(802.4, 814, 2.8, { fill: CREAM, stroke: K, 'stroke-width': 1.6 }) + circle(802.4, 814, 1, { fill: K });
  return out;
}

/** The stagecoach engraving. */
function stagecoach(): string {
  const x0 = 411.1, y0 = 541.1, w = 497, h = 535;
  let out = coachCountry();
  // Open ground: short strokes and the shadows thrown by team and dust.
  out += path('M496 986L503 985.6L503 987.4ZM509 986.6L516 986.4L516 988L509 988ZM452.6 981.6L455 981.6L455 983ZM603 995.6L617 994.4L617 996.4L604 996.8Z'
    + 'M596 1044L603 1044.4L603 1045.8L596 1045.4ZM666 995.6L680 995L697 996L680 997.4ZM718 942.6L728 942L728 943.8L718 944Z'
    + 'M795 948.6L812 948L818 945.6L824 948L835 948.6L824 950L800 950Z', { fill: DARK });
  out += cut([698, 962, 720, 961, 770, 963, 820, 967, 886, 972, 850, 972.6, 830, 974, 775, 975.4, 740, 973, 700, 972.4], DARK, 0.6);
  out += cut([433.5, 964, 448, 962, 473.4, 965, 470, 967.6, 440, 967.6], DARK, 0.6);
  out += cut([499, 960, 510, 967, 540, 968, 580, 970, 625, 977, 580, 975, 540, 974.6, 522, 973, 504, 969], DARK, 0.6);

  out += farHorse();
  out += coachBody();
  out += coachDriver();
  out += wheel(459, 875, 40, 60, -1);
  out += wheel(574, 896, 27.5, 44, 1);
  out += nearHorse();
  out += coachHarness();

  // Dust rolling off the wheels and the hooves.
  // Two rows of small billows, the back row riding up over the wheels, the front row low on the road.
  out += dust([404, 918, 426, 914, 446, 922, 466, 930, 482, 916, 500, 906, 524, 900, 546, 912, 568, 926, 590, 936, 612, 938, 636, 930,
    660, 934, 680, 944, 697, 972],
    [7, 9, 6, 7, 10, 12, 11, 10, 8, 9, 10, 9, 8, 6], 972);
  out += dust([505, 968, 516, 952, 540, 946, 562, 956, 588, 950, 612, 956, 636, 950, 660, 958, 682, 962, 698, 972],
    [6, 12, 9, 11, 10, 9, 10, 8, 4], 972);
  out += dust([404, 962, 418, 950, 442, 954, 464, 956, 480, 970], [7, 10, 9, 4], 972);
  out += path('M404 966L433 964.4L473 966L499 962L522 971L625 976L698 972L698 980L404 980Z', { fill: PAGE });
  out += path('M404 965.4L420 963.6L434 965.4L418 966.6ZM425 962L432 957L436 962L444 958L449 963L458 959L462 964L473.4 965L470 968.6L440 969Z'
    + 'M499 961L506 964L512 960L518 966L527 962L532 968L543 964L548 970L560 966L566 971L580 968L586 972L600 970L625 976.6L580 977L540 976.4L522 975L504 970.6Z'
    + 'M640 970L648 965L653 969L662 964L668 969L680 965L690 970L698 972L660 973.6Z', { fill: DARK });

  // Foreground sage and grass.
  out += sage(481, 1061, [436, 995, 456, 1002, 476, 985, 423, 1018, 420, 1036, 494, 997, 504.5, 1010, 515, 1028, 532.5, 1043, 545, 1048, 428, 1052]);
  out += sage(838, 1061, [808, 1000, 823, 995, 844, 987, 867, 995, 887, 1010, 902.5, 1033, 897, 1051, 793, 1018, 772, 1035.6, 762, 1048]);
  out += grassTuft(552, 1008, 27, 1) + grassTuft(641, 1025, 33, 2) + grassTuft(742, 1020, 30, 3, 0.4) + grassTuft(708, 1062, 36, 4)
    + grassTuft(568, 1063, 18, 6) + grassTuft(878, 953, 22, 5, 0.42);
  return `<clipPath id="np-coach"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath>`
    + g({ 'clip-path': 'url(#np-coach)' }, out)
    + rect(x0, y0, w, h, { fill: 'none', stroke: K, 'stroke-width': 2.3 });
}

/** Path data for an inked pine: drooping tiers narrowing to a spike. */
function dPine(x: number, base: number, top: number): string {
  const h = base - top, tiers = Math.max(3, Math.round(h / 9));
  let left = '', right = '';
  for (let i = 0; i < tiers; i++) {
    const y0 = top + (h * 0.94 * (i + 0.15)) / tiers, y1 = top + (h * 0.94 * (i + 1)) / tiers;
    const w0 = h * 0.02 + (h * 0.11 * i) / tiers, w1 = h * 0.07 + (h * 0.2 * (i + 1)) / tiers;
    left = `L${n(x - w1)} ${n(y1)}L${n(x - w0)} ${n(y0)}` + left;
    right += `L${n(x + w0)} ${n(y0)}L${n(x + w1)} ${n(y1 + h * 0.01)}`;
  }
  return `M${n(x)} ${n(top)}${right}L${n(x + h * 0.035)} ${n(base - h * 0.06)}L${n(x + h * 0.035)} ${n(base)}L${n(x - h * 0.035)} ${n(base)}L${n(x - h * 0.035)} ${n(base - h * 0.06)}${left}Z`;
}

/** Masthead, left: a cliffed mesa stepping down to the right, pines at its foot, two clouds. */
function mastheadLeft(): string {
  let out = '';
  out += cloud([240, 65, 254, 58, 271, 56.4, 279.6, 50, 297, 44.4, 331, 44.6, 345.6, 52, 356, 56.4, 385, 59.6, 418, 66],
    [0.5, 2.5, 4, 5, 9.5, 3.5, 2.5, 1.5, 0.4], [[240, 65.2, 320, 63.4, 418, 66, 330, 66.6]], 1.7, 1.8);
  out += cloud([350, 105.6, 364, 103.4, 373, 101.6, 393, 101.8, 402, 103.4, 425, 106], [0.3, 1.6, 5, 1.4, 0.3],
    [[350, 105.6, 388, 104.8, 425, 106, 388, 107]], 1.1, 1.2);
  // The mesa and its lower benches.
  out += cut([72, 131, 77, 98, 82, 76, 88.2, 54, 104, 51.4, 125.6, 48.7, 131, 46.4, 145.4, 43, 163, 41.7, 187.2, 45.2, 211.4, 48.7,
    212.6, 62, 213.6, 76, 218, 87, 233.4, 80.4, 248.8, 82.6, 270.8, 87, 272.6, 98, 275.2, 109, 301.6, 109, 312.6, 120, 328, 125.3,
    385.2, 131], PAGE, 2);
  let d = 'M122.6 49.6L127 49.2L124.6 68L122 90Z';                               // clefts in the cliff
  d += 'M136 46.4L140 45.6L141.6 60L140 72Z';
  d += 'M147.6 43.6L150 43.6L152.6 58L150.6 56Z';
  d += 'M171 43.6L173.4 44L176.4 96L174 80Z';
  d += 'M155.6 66L158 66.6L160 90L157 84Z';
  d += 'M102 56L103.4 56L101.6 70ZM110.4 58L112 58L111.4 68ZM93 60L94.6 60L92 74Z';
  d += 'M200 47L211.4 48.7L212.6 62L213.6 76L218 87L222 93L214 86L206 72L203 58Z';  // the cliff's shaded corner
  d += 'M218 87L233.4 80.4L236 92L240 112L228 104L221 96Z';                        // first bench
  d += 'M249.6 84L253 84.4L258 114L254 108ZM263 86.6L270.8 87L272.6 98L275.2 109L277 121L268 112Z';
  d += 'M275.2 109L301.6 109L312.6 120L328 125.3L385.2 131L300 129.6L288 124L279 118Z'; // lowest bench and the fall of ground
  out += path(d, { fill: DARK, stroke: K, 'stroke-width': 0.7, 'stroke-linejoin': 'round' });
  out += pen([176, 88, 196, 96, 222, 106, 250, 118, 282, 128], 1.3);
  out += pen([134, 88, 150, 84, 170, 86], 1);
  out += cut([288, 111, 292, 111.4, 295, 119, 292, 118], PAGE, 0);
  // Pines along the foot.
  let pines = '';
  for (const [x, top] of [[46.4, 96], [64, 65], [86, 80.4], [101.4, 96], [112, 106], [121, 98], [131, 108], [139, 100],
    [152, 111], [161, 116], [169.6, 111], [178, 119], [185, 117], [192, 122], [198, 121], [205, 124.6], [211, 124], [218, 126.6]] as const) {
    pines += dPine(x, 131.4, top);
  }
  out += path(pines, { fill: DARK });
  out += cut([37.6, 122, 60, 119.4, 90, 120.6, 130, 121.4, 170, 124, 200, 127, 224, 130, 224, 132.4, 37.6, 132.4], DARK, 0);
  out += path('M40 132L385.2 131.6', { ...INKLINE, 'stroke-width': 1.4 });
  return out;
}

/** Masthead, right: a butte with two pillars on a long skirt of talus, a small mesa before it, one cloud. */
function mastheadRight(): string {
  let out = '';
  out += cloud([1563, 67.2, 1577, 63.6, 1602.8, 59, 1611.6, 52.6, 1624, 47, 1652, 47.4, 1659, 53, 1672, 55, 1683, 59, 1700, 63, 1732.6, 67.6],
    [0.3, 1.6, 3.6, 4, 8.4, 3.4, 3.6, 3, 1.4, 0.3], [[1563, 67.2, 1650, 65.4, 1732.6, 67.6, 1650, 68.4]], 1.3, 1.6);
  // The whole rise in outline.
  out += cut([1565.4, 129.7, 1600, 122, 1624, 117.4, 1627, 114.7, 1638, 114.7, 1641, 117.6, 1668.8, 113.4, 1693, 106, 1695.2, 104.6,
    1699.6, 96.7, 1715, 96.7, 1719.4, 103.3, 1743.6, 102.4, 1757, 97, 1770, 91.4, 1776, 86, 1778.8, 82.6, 1781, 66, 1783.2, 51.8, 1792, 50.5,
    1794.4, 66, 1796, 52, 1798.6, 40, 1820, 39.4, 1844.8, 40.6, 1848, 58, 1853.6, 82.6, 1862.4, 82.6, 1864, 68, 1866.8, 56.2, 1877.8, 54.9,
    1882, 70, 1886.6, 84.8, 1902, 93.6, 1924, 104.6, 1950.4, 113.4, 1961.4, 117.8, 1961.4, 129.7], PAGE, 2);
  let d = 'M1829.4 40.2L1844.8 40.6L1848 58L1853.6 82.6L1838 82L1836.6 64L1833.6 78L1831.4 60Z'; // the tower's shaded side
  d += 'M1822 41L1824 41L1824.6 62L1822.6 56ZM1808 42L1809.4 42L1809 56Z';
  d += 'M1853.6 82.6L1862.4 82.6L1864 68L1862 60L1856 62L1851 68Z';                            // the gap behind the right pillar
  d += 'M1873 55.4L1877.8 54.9L1882 70L1886.6 84.8L1875 84Z';
  d += 'M1788.6 51L1792 50.5L1794.4 66L1794 80.4L1790.6 78Z';
  d += 'M1846 82L1886.6 84.8L1902 93.6L1924 104.6L1950.4 113.4L1961.4 117.8L1961.4 129.7L1948 121L1922 110L1898 99L1880 91L1852 87.6Z'; // the shaded east slope
  d += 'M1715 96.7L1719.4 103.3L1736 102.8L1722 106.4L1712 104Z';                               // small mesa's face
  d += 'M1638 114.7L1641 117.6L1652 116L1640 120L1632 119Z';
  d += 'M1565.4 129.7L1600 122L1624 117.4L1627 114.7L1629 118L1612 123L1650 119.4L1668.8 113.4L1693 106L1680 113L1700 110L1730 104.6L1706 113L1680 119.6L1650 124L1620 127L1590 129.7Z'; // dark ground below the mesas
  out += path(d, { fill: DARK, stroke: K, 'stroke-width': 0.7, 'stroke-linejoin': 'round' });
  out += pen([1770, 91.4, 1790, 90, 1815, 92, 1840, 91.4, 1858, 93], 1.4);
  out += pen([1757, 97, 1740, 106, 1716, 116, 1700, 122], 1.2);
  out += pen([1856, 95, 1868, 104, 1888, 112, 1912, 119], 1.1);
  // Scrub on the talus and the dark foot of the rise.
  out += cut([1750, 119, 1758, 116, 1762, 117.4, 1768, 113.6, 1773, 115.6, 1779, 112, 1785, 114.4, 1791, 111, 1797, 113.4, 1804, 110.4, 1810, 113,
    1817, 110, 1824, 112.6, 1831, 110.6, 1838, 113, 1846, 111.4, 1852, 114, 1860, 113.4, 1880, 119, 1910, 124, 1961.4, 126, 1961.4, 130.4,
    1640, 130.4, 1690, 125, 1720, 122.6], DARK, 0.7);
  out += cut([1778, 122.6, 1800, 119, 1828, 118.4, 1842, 120.6, 1820, 124.4, 1795, 125], PAGE, 0);
  out += path('M1565.4 130L1961.4 130', { ...INKLINE, 'stroke-width': 1.6 });
  return out;
}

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
