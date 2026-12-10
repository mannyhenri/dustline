// Title screen and main menu. Design: Same-art-direction-as-the-reference-exac.png
import {
  EVENING, INK, PAPER, PAPER_LIGHT, bullet, circle, cloud, ellipse, grass, paper, path, patch, pines, poly, rect,
  riderBack, rock, rule, selectBar, shrubs, skyBands, star, svgDoc, text, textWidth,
} from '@dustline/render';
import { bigMesa, place, vistaLand } from './vista.ts';

const P = EVENING;

/** The rope-bordered title board. */
function titleBoard(): string {
  const d = 'M545 42H1455A103 103 0 0 1 1455 248H545A103 103 0 0 1 545 42Z';
  let out = path(d, { fill: '#f0a268' });
  out += rect(560, 62, 880, 166, { fill: '#f8cf9c', rx: 83, opacity: 0.55 }) + rect(640, 78, 720, 134, { fill: '#fbe2b8', rx: 67, opacity: 0.6 });
  out += path(d, { fill: 'none', stroke: INK, 'stroke-width': 17 }) + path(d, { fill: 'none', stroke: PAPER, 'stroke-width': 12 })
    + path(d, { fill: 'none', stroke: INK, 'stroke-width': 12, 'stroke-dasharray': '1.5 7', opacity: 0.8 });
  // the knot under the board
  for (const [x, r] of [[975, -18], [1025, 18]] as const) {
    out += ellipse(x, 256, 30, 11, { fill: PAPER, stroke: INK, 'stroke-width': 3, transform: `rotate(${r} ${x} 256)` });
  }
  out += ellipse(1000, 250, 26, 17, { fill: PAPER, stroke: INK, 'stroke-width': 3 }) + ellipse(1000, 250, 12, 7, { fill: 'none', stroke: INK, 'stroke-width': 2.5 });
  out += star(512, 148, 40) + star(1488, 148, 40);
  out += text('DUSTLINE', 1000, 216, 150, { face: 'slab', anchor: 'middle', maxWidth: 800, weight: 37 });
  return out;
}

/** The paper menu on the right. */
function menu(): string {
  let out = paper(1432, 322, 536, 698, { seed: 4, notch: 9, shadow: 7 });
  out += star(1494, 376, 17) + star(1918, 376, 17);
  out += text('MAIN MENU', 1706, 398, 48, { face: 'slab', anchor: 'middle', maxWidth: 350 });
  out += rule(1460, 1940, 426, { double: true });
  out += selectBar(1458, 458, 484, 66, 2) + bullet(1506, 490, 17, PAPER_LIGHT, 4);
  out += text('CONTINUE', 1562, 504, 30, { face: 'slab', fill: PAPER_LIGHT });
  const rows = ['NEW TERRITORY', 'SEED: 77412', 'LOAD', 'SETTINGS', 'QUIT'];
  rows.forEach((label, i) => {
    const y = 575 + i * 73;
    out += rule(1470, 1932, y - 35, { width: 2 }) + bullet(1506, y, 17) + text(label, 1562, y + 14, 30, { face: 'slab' });
  });
  out += rule(1470, 1932, 908, { width: 2 }) + rule(1460, 1940, 940, { double: true });
  // footer: three facts spread across the panel with dots between
  const facts = ['A territory of 64 km²', '5 towns', '400 souls'];
  const widths = facts.map((f) => textWidth(f, 17, { face: 'italic' }));
  const gap = (452 - widths.reduce((a, b) => a + b, 0)) / 2;
  let x = 1470;
  facts.forEach((f, i) => {
    out += text(f, x, 982, 17, { face: 'italic' });
    x += widths[i]! + gap;
    if (i < 2) out += circle(x - gap / 2, 975, 2.5, { fill: INK });
  });
  return out;
}

/** The near hillside, the rock ledge and the rider on it. */
function foreground(): string {
  const blades = ['#c88a2a', '#dba032', '#f3c250', '#b87a26', '#f8d468'];
  const stone = { lit: '#e09a78', side: '#b06a5c' };
  let out = '';
  out += poly([-20, 690, 120, 720, 300, 770, 520, 830, 700, 880, 900, 960, 1100, 1010, 1500, 1090, 1700, 1140, -20, 1140], { fill: P.ground });
  out += patch([-20, 700, 160, 740, 360, 800, 300, 830, 100, 800, -20, 790], P.groundLit);
  out += shrubs(140, 800, 330, 790, 9, 9, P.tree, P.treeLit, 21);
  out += pines(0, 760, 70, 830, 4, 120, P, 31) + pines(70, 830, 300, 900, 8, 90, P, 32) + pines(20, 700, 180, 720, 5, 44, P, 33);
  out += rock(0, 870, 110, 80, P, stone) + rock(60, 930, 150, 70, P, stone);
  out += grass([-20, 900, 300, 960, 200, 1140, -20, 1140], 40, 150, blades, 41, 70);
  // the ledge
  out += poly([60, 1140, 150, 1050, 330, 990, 520, 950, 690, 938, 840, 962, 900, 1060, 1010, 1100, 1040, 1140], { fill: stone.lit, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += poly([520, 950, 690, 938, 840, 962, 900, 1060, 760, 1040, 700, 990, 560, 1000], { fill: '#eeb48c' });
  out += poly([330, 1060, 560, 1000, 700, 990, 760, 1040, 620, 1100, 420, 1140, 300, 1140], { fill: stone.side, opacity: 0.8 });
  out += poly([760, 1140, 800, 1080, 900, 1060, 1010, 1100, 1040, 1140], { fill: stone.side, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += path('M150 1050L300 1076L330 1140M690 938L700 990M560 1000L520 950M840 962L760 1040', { fill: 'none', stroke: INK, 'stroke-width': 2, opacity: 0.6 });
  out += grass([880, 1040, 1700, 1100, 1720, 1140, 900, 1140], 60, 110, blades, 42, 50) + grass([-20, 1040, 150, 1060, 130, 1140, -20, 1140], 12, 190, blades, 43, 150);
  out += shrubs(1500, 1100, 2000, 1110, 9, 15, P.tree, P.treeLit, 44) + shrubs(1000, 960, 1500, 1040, 10, 14, P.tree, P.treeLit, 45);
  out += riderBack(482, 1046, 0.88, undefined, { dust: false });
  return out;
}

export function render(): string {
  const sky = skyBands(P, [115, 230, 340, 445, 525, 600])
    + cloud(110, 352, 540, 90, P, 3) + cloud(580, 478, 850, 200, P, 5) + cloud(1540, 292, 450, 80, P, 8)
    + cloud(840, 520, 230, 16, P, 9) + cloud(1210, 552, 190, 22, P, 12);
  return svgDoc([
    sky,
    rect(0, 598, 2000, 240, { fill: P.sky[5] ?? P.sky[4]! }),
    place(-188, 276, 0.9, vistaLand(P, { xMax: 2450, yMax: 1000, waypoint: false })),
    place(-40, 276, 0.9, bigMesa(P)),
    foreground(),
    titleBoard(),
    menu(),
  ]);
}
