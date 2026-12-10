// The job board outside the sheriff's office: a wanted poster, three job notices and a telegram
// pinned to a timber board at sunset. Design: Screen-design-for-Dustline-printed-pa.png
import {
  EVENING, INK, PAPER_LIGHT, circle, clip, cloud, dSmooth, ellipse, g, horseIcon, line, paper, path, poly, rect, star, svgDoc, text,
} from '@dustline/render';
import type { TextOptions } from '@dustline/render';
import { dashes, fitText, hud, inkGrass, pin, runningHorse, steer, tack, timber } from './notices.ts';

const WOOD = '#b9623a', WOOD_LIT = '#d27c46', WOOD_DARK = '#8c4632', GRAIN = '#6a3026';
const CREAM = '#fed193', CREAM_SHADE = '#e2b07a', CLAP = '#b98a62';
const LILAC = '#85626e', LILAC_DARK = '#5e4452', LILAC_LIT = '#99605c';
const SHADOW = '#6e4d6c';
const SHEET = '#fbe2bc';
const SEPIA = '#3a2218';
const TURQ = '#3fc6bb';
const OL = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' } as const;
const OL2 = { stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' } as const;
const OL4 = { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' } as const;

/** One run of lettering set between two measured x positions. */
function fit(s: string, x0: number, x1: number, y: number, size: number, o: TextOptions = {}): string {
  return fitText(s, (x0 + x1) / 2, y, size, x1 - x0, o);
}

/** Sunset sky with its clouds. */
function sky(): string {
  let out = rect(0, 0, 2000, 160, { fill: '#de6639' }) + rect(0, 150, 2000, 190, { fill: '#e87840' })
    + rect(0, 330, 2000, 160, { fill: '#f0914a' }) + rect(0, 480, 2000, 300, { fill: '#f6ab58' });
  out += path('M610 150C900 138 1300 160 2000 146L2000 164C1400 170 900 156 610 164Z', { fill: '#e36f3c' });
  out += path('M1280 108C1330 96 1352 70 1400 72C1420 40 1480 30 1520 52C1548 24 1600 28 1612 58C1640 60 1660 80 1650 100C1560 112 1400 112 1280 108Z', { fill: EVENING.cloudLit });
  out += path('M1280 108C1400 96 1500 100 1560 92C1590 70 1630 74 1650 100C1560 112 1400 112 1280 108Z', { fill: '#a488b4' });
  out += path('M1500 88C1540 78 1580 80 1600 92L1500 96Z', { fill: '#7d6aa0' });
  out += path('M1730 262C1780 250 1800 222 1850 226C1870 196 1930 190 1960 214C1980 204 2000 206 2000 206L2000 268C1900 272 1800 270 1730 262Z', { fill: EVENING.cloudLit });
  out += path('M1730 262C1820 248 1900 252 1940 236C1970 226 1990 232 2000 240L2000 268C1900 272 1800 270 1730 262Z', { fill: '#a488b4' });
  out += path('M1740 410C1800 400 1900 396 2000 392L2000 404C1900 408 1800 412 1740 410ZM1290 462C1330 452 1380 450 1420 456C1380 460 1330 464 1290 462ZM1930 392C1950 380 1980 378 2000 384L2000 394Z', { fill: EVENING.cloudLit });
  out += cloud(1080, 60, 150, 26, EVENING, 3);
  return out;
}

/** The mesa country, water tower and homestead seen past the porch rail. */
function country(): string {
  let out = '';
  // far ranges and the mesa
  out += path('M1700 560C1760 520 1840 500 1900 496L2000 500L2000 640L1700 640Z', { fill: '#8f80b8' });
  out += path('M1700 590C1780 560 1860 548 1940 540L2000 536L2000 640L1700 640Z', { fill: '#7868a4' });
  out += poly([1896, 520, 1908, 462, 1926, 454, 1960, 456, 1972, 462, 1984, 458, 2000, 462, 2000, 524], { fill: '#f08a58', stroke: '#8a3c3c', 'stroke-width': 1.5 });
  out += poly([1960, 456, 1972, 462, 1984, 458, 2000, 462, 2000, 524, 1968, 522], { fill: '#d55f4a' });
  out += path('M1916 470L1912 516M1934 462L1932 518M1948 460L1950 518M1988 464L1990 520', { fill: 'none', stroke: '#b84c44', 'stroke-width': 1.6 });
  out += path('M1720 590C1780 560 1850 530 1900 516L2000 520L2000 600C1900 596 1800 600 1720 610Z', { fill: '#f49a6c' });
  out += path('M1720 590C1780 572 1840 566 1880 548C1920 540 1960 552 2000 548L2000 600C1900 596 1800 600 1720 610Z', { fill: '#e2735a' });
  out += path('M1790 572C1830 560 1860 566 1890 552L1900 580L1800 590ZM1930 560C1950 556 1980 560 2000 556L2000 586L1940 584Z', { fill: '#9a6aa0', opacity: 0.8 });
  out += path('M1700 620C1780 592 1880 600 2000 580L2000 680L1700 680Z', { fill: '#8a6aa4' });
  out += path('M1700 640C1800 624 1900 628 2000 612L2000 690L1700 690Z', { fill: '#6e5a8c' });
  // the plain
  out += rect(1700, 660, 300, 471, { fill: '#f6c264' });
  out += path('M1700 664C1800 652 1900 656 2000 644L2000 676L1700 690Z', { fill: '#f3a85c' });
  out += path('M1700 740L2000 728L2000 760L1700 770Z', { fill: '#f9d27a' });
  out += rect(1700, 820, 300, 311, { fill: '#f4b45a' });
  // trees along the foot of the hills
  for (const [x, y, r] of [[1950, 672, 18], [1974, 664, 22], [1996, 676, 20], [1728, 690, 12], [1746, 694, 10], [1936, 684, 12], [1900, 660, 9], [1880, 664, 8]]) out += circle(x!, y!, r!, { fill: '#5f5674' });
  out += path('M1940 668C1950 656 1966 652 1980 656C1966 658 1954 664 1946 674Z', { fill: '#7f7a86' });
  // water tower
  const leg = { fill: 'none', stroke: '#4a2c34', 'stroke-width': 4, 'stroke-linecap': 'round' } as const;
  out += path('M1786 650L1770 726M1846 650L1862 726M1806 650L1800 726M1828 650L1834 726', leg);
  out += path('M1783 668H1849M1778 690H1854M1774 710H1858M1784 668L1854 690M1848 668L1778 690M1778 690L1858 710M1854 690L1774 710', { ...leg, 'stroke-width': 2.2 });
  out += rect(1768, 640, 96, 10, { fill: '#7a4034', stroke: '#3a2228', 'stroke-width': 2 });
  out += path('M1772 640V630H1860V640M1790 630V640M1812 630V640M1836 630V640', { ...leg, 'stroke-width': 1.8 });
  out += rect(1780, 588, 72, 46, { fill: '#b86a42', stroke: '#3a2228', 'stroke-width': 2.5 }) + rect(1780, 588, 24, 46, { fill: '#de8c56' }) + rect(1834, 588, 18, 46, { fill: '#8a4638' });
  out += path('M1780 600H1852M1780 620H1852M1792 588V634M1804 588V634M1818 588V634M1834 588V634', { fill: 'none', stroke: '#5a2c2c', 'stroke-width': 1.5 });
  out += rect(1780, 588, 72, 46, { fill: 'none', stroke: '#3a2228', 'stroke-width': 2.5 });
  out += poly([1772, 590, 1816, 568, 1860, 590], { fill: '#c87646', stroke: '#3a2228', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }) + poly([1816, 568, 1860, 590, 1830, 590], { fill: '#8a4638' });
  out += line(1816, 568, 1816, 558, { stroke: '#3a2228', 'stroke-width': 2.5 });
  // homestead and shed
  out += rect(1876, 694, 104, 32, { fill: '#f6dca6', stroke: '#4a2c34', 'stroke-width': 2 }) + rect(1946, 694, 34, 32, { fill: '#c8a08c' });
  out += poly([1868, 696, 1890, 670, 1972, 670, 1988, 696], { fill: '#dc844c', stroke: '#4a2c34', 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += rect(1890, 704, 10, 12, { fill: '#5a4660' }) + rect(1914, 704, 10, 12, { fill: '#5a4660' }) + rect(1934, 704, 9, 22, { fill: '#8a4a3a' }) + rect(1958, 704, 10, 12, { fill: '#5a4660' });
  out += rect(1740, 704, 34, 18, { fill: '#f0d09c', stroke: '#4a2c34', 'stroke-width': 1.6 }) + poly([1736, 705, 1746, 694, 1770, 694, 1778, 705], { fill: '#c8743f', stroke: '#4a2c34', 'stroke-width': 1.6 });
  out += path('M1700 726H2000', { fill: 'none', stroke: '#d99a4c', 'stroke-width': 3 });
  // scrub in the field beyond the rail
  out += inkGrass(1730, 1990, 880, 31, '#c8843c', 16) + inkGrass(1760, 1990, 960, 32, '#b8743a', 22) + inkGrass(1830, 1990, 1000, 33, '#8a5a4a', 26);
  out += path('M1740 850C1800 844 1900 846 2000 838M1760 930C1840 922 1920 926 2000 918', { fill: 'none', stroke: '#e89a4a', 'stroke-width': 5, 'stroke-linecap': 'round' });
  for (const [x, y, r] of [[1750, 862, 8], [1766, 858, 10], [1812, 884, 9], [1960, 940, 12], [1978, 934, 10]]) out += circle(x!, y!, r!, { fill: '#b8804a' });
  return out;
}

/** The porch rail running off to the right. */
function rail(): string {
  let out = '';
  const post = (x: number, w: number, y0: number, y1: number) => rect(x, y0, w, y1 - y0, { fill: '#d98248', ...OL })
    + rect(x + w * 0.55, y0, w * 0.45, y1 - y0, { fill: '#7c3c3e' }) + rect(x, y0, w, y1 - y0, { fill: 'none', ...OL })
    + rect(x, y0, w, 26, { fill: SHADOW, opacity: 0.55 });
  out += poly([1722, 1004, 2000, 1082, 2000, 1112, 1722, 1026], { fill: '#b05c3c', ...OL });
  out += post(1736, 24, 796, 1012) + post(1778, 30, 800, 1028) + post(1838, 38, 806, 1048) + post(1934, 50, 812, 1086);
  out += poly([1722, 764, 2000, 778, 2000, 830, 1722, 802], { fill: '#c86e40', ...OL4 });
  out += poly([1722, 764, 2000, 778, 2000, 794, 1722, 776], { fill: '#f0a460' });
  out += path('M1760 790L1900 800M1820 812L1990 822', { fill: 'none', stroke: GRAIN, 'stroke-width': 1.8, 'stroke-linecap': 'round' });
  return out;
}

/** The porch floor with the long evening shadows across it. */
function floor(): string {
  let out = poly([0, 884, 1722, 884, 1722, 1012, 2000, 1096, 2000, 1131, 0, 1131], { fill: '#fdb682' });
  out += poly([90, 884, 460, 884, 460, 930, 90, 950], { fill: '#fec690' });
  out += poly([90, 984, 440, 1040, 440, 1076, 90, 1030], { fill: SHADOW });
  out += poly([0, 1056, 430, 1094, 400, 1131, 0, 1131], { fill: '#fec690' });
  out += poly([420, 1074, 1745, 1074, 2000, 1131, 390, 1131], { fill: SHADOW });
  out += poly([700, 1080, 1000, 1080, 1016, 1102, 690, 1102], { fill: '#fdb682' }) + poly([1040, 1080, 1560, 1080, 1590, 1102, 1050, 1102], { fill: '#fdb682' });
  out += poly([1745, 1040, 2000, 1110, 2000, 1131, 1790, 1131], { fill: '#e8935a' });
  out += path('M92 922L447 908M92 968L447 962M0 1102L420 1098M560 1102L1640 1102M1740 1060L2000 1128M0 1070L60 1074', { fill: 'none', stroke: '#a8583c', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  return out;
}

/** Clapboard lines across a wall. */
function clapboard(x: number, y0: number, w: number, y1: number, step: number, stroke: string, width = 2.5): string {
  let d = '';
  for (let y = y0; y < y1; y += step) d += `M${x} ${y}H${x + w}`;
  return path(d, { fill: 'none', stroke, 'stroke-width': width });
}

/** A barrel standing on the porch. */
function barrel(cx: number, top: number, w: number, h: number): string {
  const x0 = cx - w / 2, x1 = cx + w / 2, b = w * 0.1;
  const side = (xa: number, xb: number) => `M${xa} ${top}C${xa - b} ${top + h * 0.3} ${xa - b} ${top + h * 0.7} ${xa} ${top + h}L${xb} ${top + h}C${xb + b} ${top + h * 0.7} ${xb + b} ${top + h * 0.3} ${xb} ${top}Z`;
  let out = ellipse(cx + 16, top + h, w * 0.62, 16, { fill: SHADOW });
  out += path(side(x0, x1), { fill: '#d98248', ...OL4 });
  out += path(`M${cx + w * 0.12} ${top}C${cx + w * 0.18} ${top + h * 0.3} ${cx + w * 0.18} ${top + h * 0.7} ${cx + w * 0.12} ${top + h}L${x1} ${top + h}C${x1 + b} ${top + h * 0.7} ${x1 + b} ${top + h * 0.3} ${x1} ${top}Z`, { fill: '#a8563a' });
  let d = '';
  for (let i = 1; i < 6; i++) {
    const t = i / 6 - 0.5, x = cx + t * w;
    d += `M${x} ${top}C${x + t * b * 2.4} ${top + h * 0.3} ${x + t * b * 2.4} ${top + h * 0.7} ${x} ${top + h}`;
  }
  out += path(d, { fill: 'none', stroke: INK, 'stroke-width': 2 });
  const hoop = (y: number, hh: number) => path(`M${x0 - b * 0.55} ${y}C${cx - w * 0.2} ${y + 12} ${cx + w * 0.2} ${y + 12} ${x1 + b * 0.55} ${y}L${x1 + b * 0.66} ${y + hh}C${cx + w * 0.2} ${y + hh + 12} ${cx - w * 0.2} ${y + hh + 12} ${x0 - b * 0.66} ${y + hh}Z`, { fill: '#7d6a7c', ...OL })
    + path(`M${x0 - b * 0.4} ${y + 3}C${cx - w * 0.2} ${y + 14} ${cx} ${y + 14} ${cx} ${y + 12}L${cx} ${y + 18}C${cx - w * 0.2} ${y + 19} ${cx - w * 0.3} ${y + 14} ${x0 - b * 0.4} ${y + 9}Z`, { fill: '#a898a4' });
  out += hoop(top + h * 0.13, h * 0.1) + hoop(top + h * 0.7, h * 0.1);
  out += ellipse(cx, top, w / 2, w * 0.1, { fill: '#e89a5a', ...OL4 }) + ellipse(cx, top + 1, w * 0.4, w * 0.065, { fill: '#b8683e', ...OL2 });
  out += path(side(x0, x1), { fill: 'none', ...OL4 });
  return out;
}

/** The sheriff's office: porch post, shaded wall, door, window, bench and barrel. */
function office(): string {
  const cd = clip('jb-door', rect(170, 430, 92, 246));
  const cw = clip('jb-win', rect(336, 440, 68, 262));
  let out = `<defs>${cd.def}${cw.def}</defs>`;
  // shaded wall under the porch roof and the upper storey
  out += rect(88, 0, 524, 890, { fill: LILAC }) + clapboard(88, 22, 524, 890, 44, LILAC_DARK);
  out += poly([420, 0, 612, 0, 612, 130, 420, 104], { fill: '#fdd49a' }) + clapboard(420, 14, 192, 110, 34, CLAP, 2);
  out += poly([520, 0, 612, 0, 612, 300, 520, 300], { fill: LILAC }) + clapboard(520, 30, 92, 300, 44, LILAC_DARK);
  out += rect(596, 0, 18, 420, { fill: LILAC_DARK, ...OL2 });
  // roof edge above
  out += poly([600, -4, 660, -4, 770, 104, 730, 104], { fill: '#5a3440', ...OL }) + poly([560, -4, 604, -4, 734, 104, 700, 104], { fill: '#7a4638', ...OL2 });
  // lit lower wall by the door
  out += rect(288, 716, 160, 170, { fill: '#fdd49a' }) + clapboard(288, 740, 160, 886, 36, CLAP, 2);
  out += rect(100, 760, 60, 126, { fill: '#9a7078' });
  // door frame and door
  out += rect(140, 392, 152, 500, { fill: LILAC_LIT, ...OL }) + rect(140, 392, 152, 16, { fill: '#b89ab0', ...OL2 });
  out += rect(160, 414, 112, 478, { fill: '#cb704a', ...OL }) + rect(160, 414, 14, 478, { fill: '#a05438' });
  out += rect(170, 430, 92, 246, { fill: '#3a2630' });
  out += g({ 'clip-path': cd.ref },
    path('M170 592C200 580 230 596 262 584L262 640L170 640Z', { fill: '#f08a48' }), path('M170 612C200 604 236 616 262 606L262 676L170 676Z', { fill: '#f6b060' }),
    path('M170 640C200 634 240 644 262 638L262 676L170 676Z', { fill: '#5a3c50' }), poly([170, 430, 210, 430, 170, 520], { fill: '#4e3844' }));
  out += path('M170 512H262M170 594H262M201 430V676M232 430V676', { fill: 'none', stroke: '#8a4634', 'stroke-width': 6 }) + rect(170, 430, 92, 246, { fill: 'none', ...OL2 });
  out += rect(176, 700, 38, 170, { fill: '#b05e3c', ...OL2 }) + rect(222, 700, 38, 170, { fill: '#b05e3c', ...OL2 }) + rect(176, 700, 10, 170, { fill: '#8a4634' }) + rect(222, 700, 10, 170, { fill: '#8a4634' });
  out += rect(258, 668, 10, 40, { rx: 4, fill: '#6a5a70', ...OL2 }) + circle(263, 690, 7, { fill: '#8d8794', ...OL2 });
  // window
  out += rect(318, 422, 104, 298, { fill: '#e9cfa6', ...OL }) + rect(312, 708, 116, 18, { fill: '#f3dcb4', ...OL });
  out += rect(336, 440, 68, 262, { fill: '#3e2a38' });
  out += g({ 'clip-path': cw.ref },
    path('M336 560C360 548 384 566 404 552L404 640L336 640Z', { fill: '#f08a48' }), path('M336 600C360 590 384 606 404 596L404 660L336 660Z', { fill: '#f6b060' }),
    rect(336, 650, 68, 60, { fill: '#6a4a5c' }), poly([336, 440, 380, 440, 336, 540], { fill: '#54404c' }));
  out += path('M370 440V702M336 500H404M336 636H404', { fill: 'none', stroke: '#e9cfa6', 'stroke-width': 5 }) + rect(332, 562, 76, 14, { fill: '#e9cfa6', ...OL2 });
  out += rect(336, 440, 68, 262, { fill: 'none', ...OL2 });
  // turned porch post
  out += rect(420, 100, 40, 790, { fill: '#a07a80', ...OL }) + rect(444, 100, 16, 790, { fill: '#835c64' });
  out += rect(414, 398, 52, 14, { rx: 4, fill: '#b48a8c', ...OL2 }) + ellipse(440, 426, 24, 12, { fill: '#a07a80', ...OL2 }) + rect(416, 440, 48, 12, { rx: 4, fill: '#b48a8c', ...OL2 });
  // porch beam, brace and ceiling boards
  out += poly([0, 0, 430, 0, 430, 80, 0, 64], { fill: '#af6757' }) + path('M0 22L430 34M0 44L430 58M120 0L96 62M250 0L232 70M372 0L360 76', { fill: 'none', stroke: '#6a3a3c', 'stroke-width': 3 }) + poly([300, 0, 430, 0, 430, 40], { fill: '#7b4a48', opacity: 0.7 });
  out += poly([0, 56, 520, 76, 520, 122, 0, 100], { fill: WOOD, ...OL }) + poly([0, 56, 520, 76, 520, 88, 0, 68], { fill: WOOD_LIT });
  out += poly([300, 92, 356, 96, 474, 330, 440, 352], { fill: '#d98248', ...OL }) + poly([338, 95, 356, 96, 474, 330, 462, 338], { fill: '#f0a460' });
  out += path('M330 130L420 300M350 140L400 240', { fill: 'none', stroke: GRAIN, 'stroke-width': 1.8, 'stroke-linecap': 'round' });
  // bench against the wall
  out += rect(376, 786, 16, 140, { fill: '#7a4038', ...OL2 }) + rect(430, 786, 16, 130, { fill: '#5e3034', ...OL2 });
  out += poly([368, 770, 452, 770, 452, 790, 368, 790], { fill: '#8a4a3a', ...OL });
  // near wall and the corner post
  out += rect(-4, 100, 36, 1040, { fill: '#fdcf90' }) + clapboard(-4, 130, 36, 1131, 84, CLAP, 2.5);
  out += rect(30, 96, 62, 1012, { fill: CREAM, ...OL4 }) + rect(72, 96, 20, 1012, { fill: CREAM_SHADE }) + rect(30, 96, 62, 1012, { fill: 'none', ...OL4 });
  out += poly([-4, 1100, 100, 1100, 60, 1131, -4, 1131], { fill: SHADOW });
  out += barrel(150, 768, 112, 222);
  return out;
}

/** The hanging office sign on its iron bracket. */
function sign(): string {
  const iron = { fill: 'none', stroke: INK, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
  let out = rect(76, 124, 16, 118, { rx: 3, fill: INK });
  out += path('M88 194L336 162', { ...iron, 'stroke-width': 9 });
  out += path('M90 236C110 200 150 186 200 180', { ...iron, 'stroke-width': 6 });
  out += path('M92 176C92 140 136 130 138 156C140 172 116 174 116 160C116 152 126 150 128 156', { ...iron, 'stroke-width': 6 });
  out += circle(330, 162, 9, { fill: INK });
  for (const [x, y] of [[172, 184], [318, 166]]) {
    out += ellipse(x!, y! + 12, 6, 10, { ...iron, 'stroke-width': 4 }) + ellipse(x!, y! + 28, 4, 9, { ...iron, 'stroke-width': 4 }) + ellipse(x!, y! + 42, 6, 9, { ...iron, 'stroke-width': 4 });
  }
  // shaped board
  const board = 'M130 222L160 222C170 206 200 200 240 196C280 200 310 206 322 222L350 222C352 232 358 236 364 238L364 378C358 382 352 386 350 402L130 402C128 390 122 384 116 380L116 238C122 236 128 232 130 222Z';
  out += path(board, { fill: INK, opacity: 0.3, transform: 'translate(7 8)' });
  out += path(board, { fill: '#a8562e', ...OL4 });
  out += path('M140 234L166 234C178 220 206 212 240 209C274 212 304 220 314 234L340 234C342 240 346 244 352 247L352 370C346 374 342 380 340 390L140 390C138 382 134 376 128 372L128 247C134 244 138 240 140 234Z', { fill: CREAM, ...OL2 });
  out += star(240, 250, 27, INK) + line(176, 256, 206, 256, { stroke: INK, 'stroke-width': 2.5 }) + line(274, 256, 304, 256, { stroke: INK, 'stroke-width': 2.5 });
  out += fit("SHERIFF'S", 146, 334, 322, 33) + fit('OFFICE', 170, 310, 365, 33);
  out += path('M180 380H300', { fill: 'none', stroke: INK, 'stroke-width': 1.8 });
  out += circle(140, 384, 3, { fill: INK }) + circle(340, 384, 3, { fill: INK });
  return out;
}

/** The timber frame of the board with its title plaque. */
function frame(): string {
  let out = '';
  // backing planks
  out += timber(520, 262, 1132, 756, { fill: '#a5563a', grain: GRAIN, planks: 8, seed: 3, stroke: 0, density: 0.5 });
  out += rect(520, 262, 1132, 22, { fill: '#6e3430', opacity: 0.7 }) + rect(520, 262, 16, 756, { fill: '#6e3430', opacity: 0.5 });
  // posts
  const post = (x: number, w: number, seed: number) => timber(x, 186, w, 950, { fill: WOOD, grain: GRAIN, vertical: true, seed, stroke: 4, density: 0.7 })
    + rect(x + 3, 186, w * 0.3, 948, { fill: WOOD_LIT, opacity: 0.7 }) + rect(x + w - 14, 186, 12, 948, { fill: WOOD_DARK, opacity: 0.7 });
  out += post(450, 74, 5) + post(1648, 76, 6);
  const cap = (x: number, w: number) => poly([x, 192, x + 6, 142, x + 22, 130, x + w - 22, 130, x + w - 6, 142, x + w, 192], { fill: WOOD, ...OL4 })
    + poly([x + 6, 142, x + 22, 130, x + w - 22, 130, x + w - 6, 142], { fill: WOOD_LIT, ...OL2 }) + poly([x + w * 0.72, 144, x + w - 6, 144, x + w - 1, 190, x + w * 0.72, 190], { fill: WOOD_DARK, opacity: 0.6 });
  out += cap(447, 130) + cap(1598, 132);
  // beams
  out += timber(444, 190, 1292, 76, { fill: WOOD, grain: GRAIN, seed: 7, stroke: 4, density: 0.8 }) + rect(447, 193, 1286, 14, { fill: WOOD_LIT, opacity: 0.85 }) + rect(447, 252, 1286, 12, { fill: WOOD_DARK, opacity: 0.7 });
  out += timber(426, 1014, 1316, 62, { fill: WOOD, grain: GRAIN, seed: 8, stroke: 4, density: 0.8 }) + rect(429, 1017, 1310, 12, { fill: WOOD_LIT, opacity: 0.85 }) + rect(429, 1062, 1310, 12, { fill: WOOD_DARK, opacity: 0.7 });
  out += tack(508, 224, 11) + tack(1677, 227, 11) + tack(482, 1047, 11) + tack(1692, 1047, 11);
  // title plaque on its arched backing
  out += path('M686 196C690 160 706 150 730 146C736 128 756 116 790 114L1380 114C1420 116 1440 128 1448 146C1470 150 1480 164 1484 196L1484 250L686 250Z', { fill: WOOD, ...OL4 });
  out += path('M700 180C706 162 716 156 736 154C744 136 764 126 792 124L1378 124C1410 126 1432 136 1440 154C1460 156 1468 164 1472 180C1460 166 1448 164 1432 162C1424 146 1404 136 1376 134L794 134C768 136 750 146 744 162C724 164 710 168 700 180Z', { fill: WOOD_LIT });
  out += paper(712, 140, 750, 104, { fill: SHEET, seed: 41, rough: 2, notch: 18, shadow: 5 });
  out += fit('THE JOB BOARD', 814, 1376, 221, 63);
  out += star(770, 191, 18, INK) + star(1412, 191, 18, INK);
  out += circle(736, 160, 3, { fill: INK }) + circle(1440, 160, 3, { fill: INK }) + circle(736, 226, 3, { fill: INK }) + circle(1440, 226, 3, { fill: INK });
  return out;
}

/** Silas Kett as the poster prints him: a sepia bust under a battered hat. */
function silas(): string {
  const hat = '#b87c4c', hatLit = '#e09a60', hatDark = '#4f3729', skin = '#e8b07a', skinShade = '#9a6c48', beard = '#5c3e2a', hair = '#4e3527';
  const coat = '#e3a36d', coatDark = '#b47a50', scarf = '#cc7448', scarfDark = '#8a4430';
  const o3 = { stroke: SEPIA, 'stroke-width': 3, 'stroke-linejoin': 'round' } as const;
  const o2 = { stroke: SEPIA, 'stroke-width': 2, 'stroke-linejoin': 'round' } as const;
  const ink = { fill: 'none', stroke: SEPIA, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
  const c = clip('jb-silas', rect(550, 530, 400, 301));
  let out = '';
  // coat
  out += path('M558 832C560 790 580 760 630 736L700 712L850 736C900 760 922 790 928 832Z', { fill: coat, ...o3 });
  out += path('M558 832C560 800 574 778 600 760L640 832Z', { fill: coatDark, opacity: 0.6 }) + path('M880 760C906 780 920 800 928 832L880 832Z', { fill: coatDark, opacity: 0.7 });
  out += poly([640, 734, 700, 712, 730, 790, 690, 832, 660, 800], { fill: coatDark, ...o3 }) + poly([820, 740, 860, 748, 884, 800, 850, 832, 816, 800], { fill: coatDark, ...o3 });
  out += poly([648, 760, 668, 752, 676, 832, 654, 832], { fill: hatDark, ...o2 });
  out += path('M600 770C596 790 596 810 600 830M700 800C704 812 706 822 706 832M900 790C906 804 908 818 908 830', ink);
  // neckerchief
  out += path('M700 716C720 740 760 752 800 748C830 744 850 736 858 726L874 770C860 800 830 820 800 832L740 832C726 800 710 760 700 716Z', { fill: scarf, ...o3 });
  out += path('M740 832C736 806 748 786 770 776C790 790 800 810 800 832Z', { fill: scarfDark }) + path('M720 744C740 764 760 772 770 776M858 740C840 760 800 774 770 776M770 776C790 790 800 810 802 830', ink);
  // shaggy hair behind the face
  out += poly([704, 622, 678, 638, 662, 666, 666, 690, 652, 704, 670, 708, 664, 728, 682, 722, 686, 740, 700, 728, 714, 702, 718, 650], { fill: hair, ...o2 });
  out += poly([828, 624, 846, 650, 850, 690, 842, 716, 832, 700, 836, 670], { fill: hair, ...o2 });
  out += path('M690 640C680 656 676 676 680 696M704 650C698 668 696 690 700 712', { fill: 'none', stroke: SEPIA, 'stroke-width': 1.8, 'stroke-linecap': 'round' });
  // face
  out += path(dSmooth([712, 626, 750, 610, 800, 608, 834, 622, 843, 660, 839, 694, 826, 718, 800, 742, 772, 746, 742, 732, 720, 706, 711, 668], true), { fill: skin, ...o3 });
  out += path('M712 626C750 610 800 608 834 622L838 646C820 640 800 650 790 652C776 644 750 640 716 652Z', { fill: skinShade });
  out += path(dSmooth([713, 650, 716, 700, 740, 730, 730, 696, 728, 664], true), { fill: skinShade });
  // beard: mid brown with a ragged lower edge, and a darker moustache
  out += poly([716, 684, 730, 694, 748, 700, 770, 694, 792, 698, 816, 694, 834, 700, 842, 684, 846, 706, 838, 716, 840, 730, 828, 734, 826, 748, 812, 746, 806, 758, 792, 752, 780, 760, 770, 750, 756, 752, 750, 740, 736, 738, 732, 724, 720, 716, 722, 704], { fill: beard, ...o2 });
  out += path('M748 708C762 692 782 690 792 698C802 690 820 692 834 706C838 716 836 724 832 732C826 718 814 711 792 711C770 711 758 716 752 730C746 722 744 714 748 708Z', { fill: '#3c2218' });
  out += path('M774 720C784 716 800 716 810 720C800 727 784 727 774 720Z', { fill: skinShade, stroke: SEPIA, 'stroke-width': 1.5 });
  out += path('M734 706L738 720M744 712L748 728M760 730L762 744M776 734L776 750M792 732L794 748M808 730L812 742M822 722L828 732M726 696L728 708', { fill: 'none', stroke: '#3c2218', 'stroke-width': 2, 'stroke-linecap': 'round' });
  // scowl: heavy brows drawn down to the nose, narrowed eyes
  out += poly([734, 640, 760, 640, 782, 652, 782, 661, 758, 652, 736, 650], { fill: SEPIA }) + poly([800, 654, 820, 642, 838, 640, 838, 649, 822, 651, 802, 663], { fill: SEPIA });
  out += path('M746 658C754 654 768 656 776 663C766 666 754 665 746 658Z', { fill: PAPER_LIGHT, ...o2 }) + circle(763, 660, 3.4, { fill: SEPIA })
    + path('M806 663C812 656 824 654 832 657C826 664 814 666 806 663Z', { fill: PAPER_LIGHT, ...o2 }) + circle(818, 660, 3.4, { fill: SEPIA });
  out += path('M790 654C788 670 798 684 802 692C798 700 788 700 780 696M786 644L790 656M794 644L792 656M748 670C756 674 766 674 774 670M808 672C814 675 824 674 830 670M724 668C728 678 730 688 730 696M780 698C776 700 774 702 774 706', ink);
  out += path('M802 692C800 698 794 700 788 700C794 694 798 690 798 684Z', { fill: skinShade });
  // hat: brim, crown and the dark underside
  out += path('M590 654C596 628 640 612 690 606C740 590 800 584 840 586C880 574 904 582 906 604C900 640 866 660 836 664C820 636 780 620 740 626C690 634 640 668 590 654Z', { fill: hatDark, ...o3 });
  out += path('M596 646C604 628 644 616 690 610C740 596 800 590 840 592C874 582 896 588 902 600C880 594 860 596 840 600C800 598 740 604 692 618C650 624 616 634 596 646Z', { fill: hat });
  out += path('M716 628C750 618 800 620 836 640L838 660C820 640 780 628 744 632Z', { fill: '#2e1c16' });
  out += path('M684 612C680 580 692 552 716 542C740 548 760 538 784 540C808 540 826 560 832 590C790 584 730 594 684 612Z', { fill: hat, ...o3 });
  out += path('M716 542C740 548 760 538 784 540C770 548 750 552 730 552C712 560 700 580 698 604L684 612C680 580 692 552 716 542Z', { fill: hatLit });
  out += path('M686 604C730 588 790 578 832 584L834 596C790 590 732 600 688 618Z', { fill: hatDark });
  out += path('M800 548C814 558 822 572 826 586C812 584 804 584 796 584Z', { fill: hatDark, opacity: 0.5 });
  out += path('M740 552C750 560 764 560 776 552M610 646C630 640 650 632 668 622M860 596C876 596 890 600 898 608', ink);
  return `<defs>${c.def}</defs>` + g({ 'clip-path': c.ref }, out) + line(560, 831, 930, 831, { stroke: SEPIA, 'stroke-width': 2.5 });
}

/** The wanted poster. */
function wanted(): string {
  let out = paper(540, 293, 450, 702, { fill: SHEET, seed: 43, rough: 4, notch: 10, shadow: 7 });
  out += fit('WANTED', 632, 905, 380, 58) + dashes(768, 358, 148, 46, 5);
  out += fit('SILAS KETT', 585, 955, 455, 58);
  out += fit('for the robbery of the', 630, 908, 490, 22, { face: 'italicBold', weight: 20 });
  out += fit('Gallows Creek stage —', 613, 922, 522, 22, { face: 'italicBold', weight: 20 });
  out += silas();
  out += rect(557, 852, 406, 70, { rx: 5, fill: '#a23c30', stroke: SEPIA, 'stroke-width': 2.5 }) + rect(563, 858, 394, 58, { rx: 3, fill: 'none', stroke: '#d98a70', 'stroke-width': 1.2 });
  out += fit('$200 REWARD', 580, 948, 910, 46, { fill: '#fbe6c0' });
  out += fit('alive or dead', 663, 858, 956, 25, { face: 'italicBold', weight: 20 }) + dashes(760, 948, 116, 56, 2.5);
  out += tack(568, 315) + tack(968, 312) + tack(552, 972) + tack(966, 973);
  return out;
}

/** Ink silhouette of a mounted drover facing left; `x,y` is the ground under the horse. */
function drover(x: number, y: number, s: number): string {
  return g({ transform: `translate(${x} ${y}) scale(${-s} ${s})` },
    horseIcon(0, -24, 1, INK, 0),
    path('M14 -34L20 -44L27 -48L28 -43L34 -36L31 -32L25 -36L20 -24Z', { fill: INK }),
    g({ transform: 'translate(-2 -32) scale(0.78)' },
      path('M-7 0L-8 -22C-8 -28 -2 -30 3 -28L7 -20L16 -12L14 -8L6 -13L5 -3L12 14L7 16L-2 2Z', { fill: INK }),
      circle(-1, -33, 4.8, { fill: INK }), ellipse(-1, -36.5, 11, 2.4, { fill: INK }), rect(-5.5, -43, 9, 7, { rx: 2, fill: INK })));
}

/** The selected notice, ringed in turquoise, with its proof tag. */
function cattleDrive(): string {
  let out = rect(1030, 296, 560, 286, { rx: 4, fill: INK, opacity: 0.3 });
  out += path('M1024 290L1300 286L1582 290L1586 430L1582 574L1300 577L1022 573L1020 430Z', { fill: TURQ, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  out += paper(1033, 299, 539, 264, { fill: SHEET, seed: 45, rough: 2, notch: 6, shadow: 0, strokeWidth: 2.5 });
  out += fit('CATTLE DRIVE', 1116, 1508, 358, 42);
  out += fit('300 head, Bar-T Ranch to', 1156, 1468, 388, 18, { face: 'italicBold', weight: 20 });
  out += fit('Union Flats stock pens —', 1157, 1465, 417, 18, { face: 'italicBold', weight: 20 });
  out += fit('$3', 1121, 1165, 460, 30) + fit('a day per hand —', 1178, 1438, 459, 25, { face: 'romanBold', weight: 22 });
  out += fit('ask for Mr. Ruiz', 1162, 1352, 489, 18, { face: 'italicBold', weight: 20 });
  out += inkGrass(1062, 1556, 552, 51, INK, 10);
  out += steer(1143, 552, 0.96) + steer(1255, 552, 0.94) + steer(1360, 552, 0.94) + drover(1488, 548, 1.75);
  out += tack(1052, 312) + tack(1556, 310) + tack(1046, 553) + tack(1565, 553);
  out += pin(1300, 290, 14, TURQ, '#a8ece4');
  return out;
}

/** The turquoise tag saying the job can be finished. */
function proofTag(): string {
  const p = [1580, 365, 1612, 325, 1904, 325, 1918, 339, 1918, 391, 1904, 405, 1612, 405];
  let out = poly(p.map((v, i) => v + (i % 2 ? 6 : 5)), { fill: INK, opacity: 0.25 });
  out += poly(p, { fill: '#dfe6c8', stroke: INK, 'stroke-width': 10, 'stroke-linejoin': 'round' }) + poly(p, { fill: '#dfe6c8', stroke: TURQ, 'stroke-width': 5.5, 'stroke-linejoin': 'round' });
  out += path('M1610 358L1623 373L1646 342', { fill: 'none', stroke: INK, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  out += fit('Proven completable ·', 1660, 1895, 357, 18, { face: 'romanBold', weight: 20 });
  out += fit('2 days ride', 1660, 1786, 386, 18, { face: 'romanBold', weight: 20 });
  return out;
}

/** The stolen-stock notice. */
function stolenStock(): string {
  let out = paper(1005, 600, 330, 250, { fill: SHEET, seed: 47, rough: 3.4, notch: 9, shadow: 6 });
  out += fit('RECOVER', 1090, 1248, 650, 28) + fit('STOLEN STOCK', 1042, 1298, 689, 28);
  out += fit('3 horses taken from', 1066, 1278, 717, 17, { face: 'italicBold', weight: 20 });
  out += fit('the Bar-T —', 1101, 1242, 743, 17, { face: 'italicBold', weight: 20 });
  out += inkGrass(1020, 1206, 818, 53, INK, 9);
  out += runningHorse(1054, 818, 0.84) + runningHorse(1116, 818, 0.84) + runningHorse(1176, 818, 0.78);
  out += line(1221, 762, 1221, 818, { stroke: INK, 'stroke-width': 2 });
  out += fit('$40', 1238, 1318, 802, 38);
  out += pin(1177, 602);
  return out;
}

/** The wolf bounty. */
function wolfBounty(): string {
  let out = paper(1350, 600, 288, 252, { fill: SHEET, seed: 49, rough: 3.4, notch: 9, shadow: 6 });
  out += fit('WOLF', 1437, 1540, 650, 28) + fit('TAKING CALVES', 1374, 1615, 689, 28);
  out += fit('at Pine Hollow —', 1397, 1593, 717, 17, { face: 'italicBold', weight: 20 });
  // pine, mound and the howling wolf
  out += path('M1387 760L1396 778L1391 778L1401 796L1394 796L1405 816L1390 816L1390 824L1384 824L1384 816L1369 816L1380 796L1373 796L1383 778L1378 778Z', { fill: INK });
  out += path('M1370 825C1400 800 1470 790 1506 825Z', { fill: '#c89a66', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  out += path('M1420 812C1440 804 1460 804 1480 810M1400 820L1420 816', { fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' });
  out += g({ transform: 'translate(1446 803) scale(0.74)' },
    path('M-38 0L-34 -22C-36 -30 -34 -38 -28 -42L-44 -30C-50 -26 -52 -34 -46 -40L-28 -52C-16 -58 0 -56 10 -58L24 -78L28 -92L32 -82L46 -88L36 -74L34 -62C32 -50 26 -40 22 -34L24 0L17 0L13 -26L4 -30L-2 0L-9 0L-10 -30C-18 -30 -24 -28 -28 -24L-30 0Z', { fill: INK }));
  out += line(1522, 745, 1522, 818, { stroke: INK, 'stroke-width': 2 });
  out += fit('$15', 1540, 1614, 785, 40) + fit('bounty', 1541, 1614, 812, 17, { face: 'italicBold', weight: 20 });
  out += pin(1492, 602);
  return out;
}

/** The telegram slip. */
function telegram(): string {
  let out = paper(1012, 868, 620, 134, { fill: '#f3cf62', seed: 51, rough: 3.4, notch: 9, shadow: 6 });
  out += poly([1096, 892, 1070, 916, 1086, 916, 1072, 934, 1112, 906, 1094, 906, 1110, 892], { fill: INK });
  out += fit('TELEGRAM', 1042, 1127, 951, 13) + line(1042, 962, 1127, 962, { stroke: INK, 'stroke-width': 1.8 });
  out += line(1146, 893, 1146, 985, { stroke: INK, 'stroke-width': 2 });
  const o = { face: 'type', weight: 17 } as const;
  out += fit('STAGE PAYROLL ESCORT WANTED STOP', 1168, 1602, 912, 18, o) + fit('CORVALLIS TO SILVER BEND STOP', 1168, 1575, 944, 18, o) + fit('$25 STOP', 1168, 1285, 976, 18, o);
  out += pin(1055, 873) + pin(1602, 870);
  return out;
}

export function render(): string {
  return svgDoc([
    sky(), country(), rail(), floor(), office(), sign(), frame(),
    wanted(), stolenStock(), wolfBounty(), telegram(), cattleDrive(), proofTag(), hud(),
  ]);
}
