// The job board outside the sheriff's office: a wanted poster, three job notices and a telegram
// pinned to a timber board at sunset. Design: Screen-design-for-Dustline-printed-pa.png
import {
  EVENING, INK, PAPER_LIGHT, circle, clip, cloud, dSmooth, ellipse, g, horseIcon, line, paper, path, poly, rect, star, svgDoc, text,
} from '@dustline/render';
import type { TextOptions } from '@dustline/render';
import { dashes, fitText, hud, pin, tack, timber } from './notices.ts';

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
  let out = rect(0, 0, 2000, 100, { fill: '#df6846' }) + rect(0, 96, 2000, 70, { fill: '#ec7749' }) + rect(0, 160, 2000, 80, { fill: '#f9864d' }) + rect(0, 230, 2000, 110, { fill: '#fa9452' })
    + rect(0, 330, 2000, 80, { fill: '#fba057' }) + rect(0, 400, 2000, 50, { fill: '#fcb264' }) + rect(0, 446, 2000, 340, { fill: '#fdc37c' });
  out += path('M610 150C900 138 1300 160 2000 146L2000 164C1400 170 900 156 610 164Z', { fill: '#f57c48' });
  // the long cloud over the board: stepped billows, mauve streaks beneath
  out += win(1300, 0, 520, path('M0 195C40 180 90 160 130 160C160 150 200 160 220 165C240 140 270 125 290 130C300 105 340 75 400 78C420 70 450 75 470 70C480 50 520 40 545 55C570 60 585 80 580 100C600 105 605 120 600 130C620 122 640 128 640 140L690 160L690 195Z', { fill: '#fde0b4' })
    + path('M0 200C100 190 200 185 280 180C330 165 420 160 520 168L440 190L690 195L690 205C500 215 200 215 0 205ZM520 150C540 125 580 115 595 128C620 135 650 150 690 160L690 168C620 160 560 158 520 150Z', { fill: '#8d7594' }));
  // the heaped evening cloud right of the board: lit cream billows over a mauve underside
  out += win(1660, 100, 340, path('M210 490C260 470 300 450 330 440C340 415 380 400 410 410C430 385 470 370 500 380C510 350 560 335 600 345C610 305 660 285 700 295C730 275 780 280 800 310C830 315 850 340 860 375C880 385 890 395 900 410C930 395 970 400 1000 425L1000 490Z', { fill: '#fde0b4' })
    + path('M210 490C330 480 430 470 520 455C540 440 580 425 620 428C660 432 700 440 730 430C760 415 780 395 790 378C820 368 870 375 885 400C900 420 950 430 1000 435L1000 490C900 500 800 490 720 500L560 502L540 488Z', { fill: '#8d7594' })
    + path('M330 440C360 436 380 440 400 432M500 380C530 384 550 378 570 384M700 295C720 300 740 296 760 304', { fill: 'none', stroke: '#f0c090', 'stroke-width': 5, 'stroke-linecap': 'round' }));
  out += path('M1920 396C1940 382 1962 380 1976 386C1988 380 2000 382 2000 382L2000 400C1970 402 1940 400 1920 396Z', { fill: '#fde0b4' });
  out += path('M1716 458C1736 450 1752 448 1764 450C1776 440 1800 440 1812 448C1832 450 1850 456 1866 460C1820 465 1760 463 1716 458Z', { fill: '#fde0b4' }) + path('M1716 458C1760 461 1820 462 1866 460C1820 468 1760 467 1716 458Z', { fill: '#f6a868' });
  out += path('M1720 412C1800 406 1900 408 2000 402L2000 408C1900 414 1800 414 1720 412Z', { fill: '#f6a070' });
  out += cloud(1080, 60, 150, 26, EVENING, 3);
  return out;
}

/** The mesa country, water tower and homestead seen past the porch rail. */
function country(): string {
  let out = '';
  // far ranges, the butte and its talus: drawn in a working window, 2 units = 1 px, origin 1660,380
  let f = '';
  f += path('M80 222C200 214 300 236 380 228L490 244L490 320L80 340Z', { fill: '#99a9d2' });
  f += path('M80 336C200 316 300 304 420 272L480 256L680 258L680 540L80 540Z', { fill: '#867ca3' });
  let pines = '';
  for (const [x, y, h] of [[270, 312, 16], [286, 306, 20], [302, 304, 16], [320, 298, 22], [338, 294, 18], [356, 290, 22], [374, 284, 18], [392, 280, 20], [410, 274, 16], [430, 268, 14]]) pines += `M${x! - 7} ${y}L${x} ${y! - h!}L${x! + 7} ${y}Z`;
  f += path(pines, { fill: '#6f6a94' });
  f += poly([478, 258, 498, 172, 522, 150, 600, 148, 612, 160, 640, 158, 680, 166, 680, 262], { fill: '#f6906a' });
  f += poly([478, 258, 498, 172, 522, 150, 530, 152, 512, 258], { fill: '#a9739a' }) + poly([590, 149, 612, 160, 624, 159, 640, 262, 600, 262], { fill: '#c9647a' }) + poly([650, 160, 680, 166, 680, 262, 664, 262], { fill: '#e2735a' });
  f += path('M540 158L536 250M560 152L562 240M580 150L576 256M664 166L660 250M520 160L514 230M550 190L548 256M600 156L598 220M628 162L630 252M646 162L648 240', { fill: 'none', stroke: '#c9564a', 'stroke-width': 3 }) + path('M500 214L680 210', { fill: 'none', stroke: '#fbb48a', 'stroke-width': 3 });
  f += path('M128 384C220 362 330 322 420 296C450 282 468 266 480 256L680 258L680 404C620 392 570 412 520 402C440 384 330 394 220 392Z', { fill: '#f58f70' });
  f += path('M410 300C470 290 560 296 680 290L680 304C580 308 480 306 400 312Z', { fill: '#fbcf9c' });
  f += path('M250 356C320 340 380 330 440 316L470 330C400 346 330 366 270 372ZM500 320L620 316L680 330L680 350L560 344ZM160 380C200 372 240 372 280 376L220 392Z', { fill: '#e2675c' });
  f += path('M556 304L600 304L590 336L566 344ZM470 344C500 340 530 350 560 362L520 402C480 394 440 388 400 388ZM620 360L680 352L680 404L640 396Z', { fill: '#8b6f9c' });
  f += path('M330 470C420 440 520 436 680 424L680 524L330 524Z', { fill: '#a98aa6' });
  f += path('M80 524C200 512 300 520 420 512L680 520L680 560L80 560Z', { fill: '#f9c57a' });
  let firs = '';
  for (const [x, y, h] of [[556, 520, 26], [574, 520, 34], [592, 520, 40], [612, 520, 30], [634, 520, 44], [654, 520, 56], [672, 520, 40]]) firs += `M${x! - 10} ${y}L${x} ${y! - h!}L${x! + 10} ${y}Z`;
  f += path(firs, { fill: '#5d5a7c' });
  f += path('M400 524C420 512 440 514 452 520C470 510 500 512 520 524ZM130 540C150 530 180 530 200 540Z', { fill: '#6f6a94' });
  out += `<g transform="translate(1660 380) scale(0.5)">${f}</g>`;
  // the plain
  out += rect(1700, 656, 300, 475, { fill: '#f9c96e' });
  out += path('M1700 664C1800 656 1900 660 2000 650L2000 672L1700 682Z', { fill: '#f6b06c' });
  out += path('M1700 740L2000 728L2000 760L1700 770Z', { fill: '#fbd680' });
  out += rect(1700, 820, 300, 311, { fill: '#f6b860' });
  out += path('M1890 738C1920 734 1960 734 1990 738C1960 742 1920 742 1890 738ZM1730 742C1750 739 1780 739 1800 742C1780 745 1750 745 1730 742Z', { fill: '#f0a058' });
  // tower, homestead and shed: drawn in a working window, 1 unit = 0.28 px, origin 1720,540
  const INKW = '#3a2228';
  const ow = { stroke: INKW, 'stroke-width': 8, 'stroke-linejoin': 'round' } as const;
  let h = '';
  // trees behind the homestead, the bank of brush behind the shed
  h += path('M800 600C790 540 800 470 850 440C860 400 900 380 930 400C960 380 1000 390 1000 420L1000 600Z', { fill: '#6a5262' });
  h += path('M920 470C940 440 980 430 1000 440L1000 600L930 600C920 560 912 510 920 470Z', { fill: '#8a7450' });
  h += path('M0 580C0 530 30 498 70 492C120 486 170 520 185 580Z', { fill: '#a8804c' }) + path('M0 580C10 550 40 536 70 540C50 548 30 562 24 580Z', { fill: '#86683e' });
  // shed
  h += rect(75, 578, 105, 52, { fill: '#f6d8a0', ...ow, 'stroke-width': 5 }) + poly([64, 580, 84, 556, 172, 556, 190, 580], { fill: '#d98a52', ...ow, 'stroke-width': 5 }) + rect(92, 590, 12, 12, { fill: '#6a5262' }) + rect(120, 590, 12, 12, { fill: '#6a5262' });
  // water tower: four raked legs, two tiers of cross braces, the balcony, the hooped tank and its cone
  const legW = { fill: 'none', stroke: INKW, 'stroke-width': 17, 'stroke-linecap': 'round' } as const;
  const legL = { fill: 'none', stroke: '#9a5540', 'stroke-width': 8, 'stroke-linecap': 'round' } as const;
  const brace = 'M222 465L462 465M200 560L484 560M240 350L370 465M440 350L300 465M222 465L380 560M462 465L290 560M205 560L330 650M480 560L400 650M300 350L226 465M385 350L458 465';
  h += path(brace, { fill: 'none', stroke: INKW, 'stroke-width': 9, 'stroke-linecap': 'round' }) + path(brace, { fill: 'none', stroke: '#7a4238', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
  const legs = 'M236 345L182 652M446 345L504 652M300 345L276 664M386 345L388 660';
  h += path(legs, legW) + path(legs, legL);
  h += path('M228 196L228 296C290 312 392 312 454 296L454 196Z', { fill: '#d98a52', ...ow });
  h += path('M228 196L228 296C250 302 275 306 300 308L300 196Z', { fill: '#9c5a42' }) + path('M410 196L410 304C428 302 442 300 454 296L454 196Z', { fill: '#b06a48' }) + rect(330, 198, 44, 108, { fill: '#e89c60' });
  h += path('M264 198V302M300 198V306M336 198V308M374 198V308M410 198V304M432 198V300', { fill: 'none', stroke: '#6a3430', 'stroke-width': 3 });
  h += path('M228 222C290 236 392 236 454 222M228 272C290 288 392 288 454 272', { fill: 'none', stroke: INKW, 'stroke-width': 5 });
  h += path('M228 196L228 296C290 312 392 312 454 296L454 196Z', { fill: 'none', ...ow });
  h += path('M210 190C280 204 400 204 470 190L343 126Z', { fill: '#de8c54', ...ow }) + path('M343 126L470 190C440 196 410 199 380 200Z', { fill: '#a85e42' }) + path('M343 126L210 190C230 194 250 197 270 198Z', { fill: '#c0744a' });
  h += circle(343, 118, 10, { fill: '#c0744a', ...ow, 'stroke-width': 6 });
  h += path('M196 332C280 348 404 348 488 332L488 344C404 362 280 362 196 344Z', { fill: '#7a4238', ...ow, 'stroke-width': 6 });
  h += path('M196 332V300M488 332V300M196 300C280 316 404 316 488 300M196 316C280 332 404 332 488 316M232 306V338M268 311V342M304 313V345M378 313V345M414 311V342M450 306V338', { fill: 'none', stroke: INKW, 'stroke-width': 4 });
  // homestead: shaded gable end toward us, sunlit long wall, the roof catching the evening
  h += poly([552, 548, 615, 468, 690, 548, 690, 660, 552, 660], { fill: '#8c7088', ...ow, 'stroke-width': 6 });
  h += rect(690, 550, 226, 110, { fill: '#f6dcaa', ...ow, 'stroke-width': 6 });
  h += poly([615, 466, 862, 468, 932, 546, 690, 548], { fill: '#ea9258', ...ow, 'stroke-width': 6 }) + path('M690 500L880 500M720 470L770 546M800 470L850 546', { fill: 'none', stroke: '#c0683e', 'stroke-width': 3 });
  h += poly([532, 552, 615, 456, 628, 468, 552, 556], { fill: '#5e4860', ...ow, 'stroke-width': 4 });
  h += rect(604, 574, 24, 84, { fill: '#4e3a4c' }) + rect(574, 578, 14, 34, { fill: '#4e3a4c' }) + rect(644, 578, 12, 34, { fill: '#4e3a4c' }) + rect(612, 510, 10, 16, { fill: '#4e3a4c' });
  h += rect(734, 574, 38, 38, { fill: '#4e3a4c' }) + rect(836, 574, 40, 38, { fill: '#4e3a4c' }) + path('M753 576V610M736 592H770M856 576V610M838 592H874', { fill: 'none', stroke: '#f6dcaa', 'stroke-width': 4 });
  h += path('M40 650C120 630 190 640 240 660C160 668 90 664 40 650ZM420 640C480 626 540 630 580 652C520 662 460 656 420 640ZM860 640C900 630 950 632 1000 644L1000 660L880 660Z', { fill: '#6a5262' });
  out += `<g transform="translate(1720 540) scale(0.28)">${h}</g>`;
  out += path('M1700 726H2000', { fill: 'none', stroke: '#d99a4c', 'stroke-width': 3 });
  return out;
}

/** The porch rail running off to the right, the scrub seen between its balusters. */
function rail(): string {
  // working window: origin 1640,740, 1 unit = 0.391 px
  const DARK = '#674140', FACE = '#f09050', BUSH = '#8a6878';
  let r = '';
  // scrub in the field beyond
  const bush = (x: number, y: number, w: number, h: number) => path(`M${x} ${y}C${x - w * 0.05} ${y - h * 0.5} ${x + w * 0.1} ${y - h * 0.7} ${x + w * 0.22} ${y - h * 0.62}C${x + w * 0.26} ${y - h} ${x + w * 0.5} ${y - h * 1.05} ${x + w * 0.58} ${y - h * 0.74}C${x + w * 0.74} ${y - h * 0.9} ${x + w * 0.92} ${y - h * 0.6} ${x + w * 0.9} ${y - h * 0.3}C${x + w} ${y - h * 0.24} ${x + w} ${y - h * 0.06} ${x + w} ${y}Z`, { fill: BUSH });
  const blades = (x: number, y: number, n: number, h: number, fill: string) => {
    let d = '';
    for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; d += lick(x + i * 14, y, x + i * 14 + t * h * 1.1, y - h * (1 - Math.abs(t) * 0.7), 9); }
    return path(d, { fill });
  };
  r += bush(270, 320, 70, 44) + bush(420, 410, 150, 80) + bush(600, 400, 170, 110) + bush(880, 400, 60, 40);
  r += blades(460, 415, 5, 34, '#6a5068') + blades(640, 405, 5, 40, '#f6b060');
  r += blades(420, 620, 6, 60, BUSH) + blades(600, 660, 9, 100, BUSH) + blades(660, 668, 5, 60, '#5a4660') + blades(880, 690, 4, 60, '#f0a050');
  r += path('M270 500C300 492 320 500 330 508L270 510ZM410 496C440 490 460 498 470 506L410 508ZM640 458C670 452 700 456 720 462L640 466ZM880 516C900 510 915 514 921 520L880 524ZM650 730C680 722 710 728 730 738L660 742Z', { fill: '#ee6a4a' });
  r += path('M300 240C380 234 460 236 540 240M620 270C700 264 760 268 820 272M600 500C680 496 760 498 840 504', { fill: 'none', stroke: '#f6a860', 'stroke-width': 7, 'stroke-linecap': 'round' });
  r += bush(480, 76, 130, 62) + bush(630, 78, 90, 30) + bush(410, 70, 50, 18);
  r += path('M480 76C478 50 500 34 520 40C530 20 570 14 585 36C600 40 610 56 610 76Z', { fill: '#6a5a58' });
  // porch floor along the rail, with the balusters' long shadows
  r += poly([215, 620, 921, 930, 921, 1000, 215, 1000], { fill: '#fdc08c' });
  r += poly([215, 628, 921, 935, 921, 1000, 215, 690], { fill: '#705357' });
  r += poly([215, 885, 650, 880, 700, 925, 330, 930, 420, 1000, 215, 1000], { fill: '#705357' });
  r += path('M280 790L600 790M520 965L760 965', { fill: 'none', stroke: '#c8805a', 'stroke-width': 5, 'stroke-linecap': 'round' });
  r += path('M215 620L921 930', { fill: 'none', stroke: INK, 'stroke-width': 6 });
  // balusters: dark side, lit face, the rail's shadow slanting across their heads
  const bal = (x0: number, xm: number, x1: number, y0: number, y1: number) => {
    const w = x1 - x0, drop = w * 0.42;
    return poly([x0, y0, x1, y0 + w * 0.12, x1, y1 + drop, x0, y1], { fill: DARK })
      + poly([xm, y0 + 150, x1, y0 + 150 - (x1 - xm) * 1.4, x1, y1 + drop, xm, y1 + drop * 0.5], { fill: FACE })
      + path(lick(xm + (x1 - xm) * 0.5, y0 + 260, xm + (x1 - xm) * 0.45, y0 + 380, 5), { fill: '#b85c38' })
      + poly([x0, y0, x1, y0 + w * 0.12, x1, y1 + drop, x0, y1], { fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  };
  r += bal(205, 215, 268, 150, 610) + bal(328, 368, 407, 158, 665) + bal(492, 535, 592, 170, 735) + bal(760, 815, 880, 185, 855);
  // top rail: lit cap, shaded face
  r += poly([215, 85, 921, 110, 921, 195, 215, 165], { fill: '#8a4c48', stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' });
  r += poly([215, 135, 921, 165, 921, 193, 215, 163], { fill: '#6e3c42' });
  r += poly([215, 60, 921, 90, 921, 110, 215, 85], { fill: '#f0a868', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' });
  r += path(lick(300, 118, 560, 128, 5) + lick(620, 150, 860, 158, 5) + lick(760, 122, 780, 132, 8), { fill: '#4a2a30' });
  return `<g transform="translate(1640 740) scale(0.391)">${r}</g>`;
}

/** The porch floor with the long evening shadows across it. */
function floor(): string {
  const SH = '#604b57';
  let out = poly([0, 884, 1722, 884, 1722, 1131, 0, 1131], { fill: '#fdb682' });
  out += poly([90, 884, 460, 884, 460, 930, 90, 950], { fill: '#fec690' });
  out += poly([90, 984, 440, 1040, 440, 1076, 90, 1030], { fill: SH });
  out += poly([0, 1056, 430, 1094, 400, 1131, 0, 1131], { fill: '#fec690' });
  out += poly([420, 1074, 1724, 1074, 1724, 1131, 390, 1131], { fill: SH });
  out += poly([572, 1078, 648, 1078, 640, 1101, 566, 1101], { fill: '#fdb682' }) + rect(524, 1077, 30, 54, { fill: '#3a2426' });
  out += poly([700, 1080, 1000, 1080, 1016, 1102, 690, 1102], { fill: '#fdb682' }) + poly([1040, 1080, 1560, 1080, 1590, 1102, 1050, 1102], { fill: '#fdb682' });
  out += path('M92 922L447 908M92 968L447 962M0 1102L420 1098M0 1070L60 1074', { fill: 'none', stroke: '#a8583c', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  // plank seams running toward the viewer under the board
  out += path('M640 1079L616 1131M840 1079L838 1131M944 1079L952 1131M1012 1079L1028 1131M1092 1079L1116 1131M1200 1079L1240 1131M1320 1079L1376 1131M1450 1079L1520 1131M1580 1079L1664 1131M520 1079L480 1131', { fill: 'none', stroke: '#3a2a34', 'stroke-width': 2.5 });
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
  let out = '';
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
  let out = '';
  // shaded wall under the porch roof and the upper storey
  out += rect(88, 0, 524, 890, { fill: LILAC }) + clapboard(88, 22, 524, 890, 44, LILAC_DARK);
  out += poly([420, 0, 612, 0, 612, 130, 420, 104], { fill: '#fdd49a' }) + clapboard(420, 14, 192, 110, 34, CLAP, 2);
  out += poly([520, 0, 612, 0, 612, 300, 520, 300], { fill: LILAC }) + clapboard(520, 30, 92, 300, 44, LILAC_DARK);
  out += rect(596, 0, 18, 420, { fill: LILAC_DARK, ...OL2 });
  // roof edge above
  out += poly([602, 0, 640, 0, 740, 104, 640, 110, 610, 104, 602, 112], { fill: '#35262a' });
  out += poly([612, -4, 666, -4, 764, 96, 732, 102], { fill: '#a65a40', ...OL }) + poly([612, -4, 632, -4, 740, 100, 732, 102], { fill: '#7a4034' }) + path(lick(640, 10, 730, 90, 2.5), { fill: GRAIN });
  // everything else is drawn in a working window: 1000 units = 620 px, origin at canvas 0,60
  const o = { stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' } as const;
  const o3 = { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' } as const;
  const LIT = '#fdd59c', LINE = '#c99a6a', GLASS = '#392c2f', GLOW = '#faaf6b', GLOW_DEEP = '#ee8848', MESA = '#734e47';
  const boards = (x: number, y0: number, w: number, y1: number, step: number, stroke: string) => {
    let d = '';
    for (let y = y0; y < y1; y += step) d += `M${x} ${y}H${x + w}`;
    return path(d, { fill: 'none', stroke, 'stroke-width': 3.5 });
  };
  let w = '';
  // porch floor: warm planks, the long evening shadows across them
  w += poly([150, 1329, 735, 1329, 735, 1727, 0, 1727, 0, 1664, 150, 1664], { fill: '#fcb27b' });
  w += poly([150, 1609, 580, 1630, 640, 1640, 560, 1727, 0, 1727, 0, 1664, 150, 1664], { fill: '#fdb884' });
  w += poly([330, 1344, 735, 1339, 735, 1399, 600, 1404, 330, 1384], { fill: '#604b57' });
  w += poly([150, 1574, 735, 1574, 735, 1727, 560, 1727, 640, 1640, 580, 1630, 150, 1609], { fill: '#604b57' });
  w += path('M150 1440L735 1425M150 1490L735 1470M150 1540L735 1520M330 1392L735 1384M150 1660L600 1640M250 1727L420 1630M400 1727L520 1640M0 1700L150 1690', { fill: 'none', stroke: '#a8583c', 'stroke-width': 4, 'stroke-linecap': 'round' });
  // sunlit clapboards low on the wall
  w += rect(490, 860, 180, 470, { fill: LIT }) + boards(490, 896, 180, 1330, 40, LINE);
  w += rect(150, 880, 66, 250, { fill: LIT }) + boards(150, 916, 66, 1130, 40, LINE);
  // the turned porch post behind the brace
  w += rect(668, 100, 66, 1230, { fill: '#9a7078', ...o }) + rect(668, 900, 66, 430, { fill: '#f0c498' }) + rect(712, 100, 22, 1230, { fill: '#6a4a58', opacity: 0.45 });
  w += rect(668, 100, 66, 1230, { fill: 'none', ...o });
  w += rect(660, 556, 82, 14, { rx: 4, fill: '#b48a8c', ...o3 }) + rect(664, 572, 74, 26, { rx: 12, fill: '#a07a80', ...o3 }) + rect(660, 600, 82, 12, { rx: 4, fill: '#b48a8c', ...o3 });
  // door: trim, the leaf with nine panes reflecting the sunset, two panels, latch
  w += rect(215, 560, 245, 792, { fill: LILAC_LIT, ...o }) + rect(217, 900, 36, 450, { fill: LIT });
  w += rect(430, 578, 30, 774, { fill: GLASS });
  w += rect(255, 578, 175, 774, { fill: '#c46a4c', ...o }) + rect(257, 580, 171, 300, { fill: '#8f4c3c' });
  w += rect(266, 596, 144, 393, { fill: GLASS }) + poly([266, 596, 330, 596, 266, 740], { fill: '#4e3844' });
  w += path('M266 846C300 834 350 850 410 838V920H266Z', { fill: GLOW_DEEP }) + path('M266 872C310 862 360 876 410 866V930H266Z', { fill: GLOW });
  w += path('M266 918C290 902 310 912 330 906C350 914 380 896 410 906V989H266Z', { fill: MESA });
  w += path('M316 596V989M366 596V989M266 700H410M266 842H410', { fill: 'none', stroke: '#8a4634', 'stroke-width': 9 }) + rect(266, 596, 144, 393, { fill: 'none', ...o3 });
  w += rect(270, 1044, 62, 292, { fill: '#b05e3c', ...o3 }) + rect(350, 1044, 62, 292, { fill: '#b05e3c', ...o3 }) + rect(272, 1046, 16, 288, { fill: '#8a4634' }) + rect(352, 1046, 16, 288, { fill: '#8a4634' });
  w += rect(414, 978, 18, 72, { rx: 6, fill: '#6a5a70', ...o3 }) + circle(423, 1012, 10, { fill: '#8d8794', ...o3 });
  w += rect(460, 860, 30, 474, { fill: LIT, ...o3 });
  // window: shaded above, sunlit frame below, the same sunset in the glass
  w += rect(515, 580, 150, 474, { fill: '#9a7078', ...o }) + rect(517, 850, 146, 202, { fill: '#f3dcb4' });
  w += rect(540, 615, 110, 414, { fill: '#544b5e' }) + poly([540, 615, 610, 615, 540, 770], { fill: '#65597a' });
  w += path('M540 836C570 826 610 842 650 830V912H540Z', { fill: GLOW_DEEP }) + path('M540 862C580 852 620 866 650 858V920H540Z', { fill: GLOW });
  w += path('M540 912C560 900 590 908 610 900C630 906 640 900 650 904V1029H540Z', { fill: '#a05a3c' }) + rect(540, 960, 110, 69, { fill: MESA });
  w += path('M577 615V850M613 615V850M540 730H650', { fill: 'none', stroke: '#b08a8c', 'stroke-width': 7 }) + path('M577 850V1029M613 850V1029M540 880H650M540 990H650', { fill: 'none', stroke: '#f3dcb4', 'stroke-width': 7 });
  w += rect(536, 944, 118, 16, { fill: '#f3dcb4', ...o3 }) + rect(540, 615, 110, 414, { fill: 'none', ...o3 });
  w += rect(506, 1044, 176, 34, { fill: '#f3dcb4', ...o });
  // bench against the wall
  w += rect(606, 1170, 20, 160, { fill: '#5e3034', ...o3 }) + rect(692, 1170, 30, 200, { fill: '#7a4038', ...o3 }) + rect(632, 1170, 40, 230, { fill: '#8a4a3a', ...o3 });
  w += rect(595, 1144, 140, 26, { fill: '#6a3a34', ...o });
  // under the porch roof: shadow, the cream fascia, the block it carries, the brace
  w += poly([150, -97, 665, -97, 665, 250, 150, 340], { fill: '#fecb8c' });
  w += poly([152, 87, 510, 161, 548, 239, 458, 219], { fill: LILAC }) + poly([290, 35, 497, 52, 548, 161, 458, 129], { fill: '#8a6470' });
  w += poly([310, -97, 665, -97, 664, 129, 548, 129, 432, 52, 310, 36], { fill: '#412921' });
  w += poly([310, -97, 665, -97, 665, -30, 540, -14, 310, 6], { fill: '#a8614f', ...o3 }) + path(lick(350, -30, 520, -44, 3) + lick(480, -70, 640, -76, 3), { fill: '#6a3830' });
  w += path('M152 87L458 219M290 35L458 129', { fill: 'none', stroke: INK, 'stroke-width': 3.5 });
  w += poly([690, -97, 790, -97, 790, -20, 690, -20], { fill: '#fecb8c', ...o3 }) + rect(752, -97, 38, 77, { fill: CREAM_SHADE });
  w += poly([640, -36, 800, -36, 800, 44, 640, 44], { fill: '#fed59c', ...o3 }) + rect(642, 26, 156, 16, { fill: CREAM_SHADE }) + path(lick(660, -10, 740, -8, 3) + lick(720, 8, 780, 9, 2.5), { fill: '#c99a6a' });
  w += poly([600, 40, 860, 40, 860, 112, 660, 112, 600, 76], { fill: '#fecb8c', ...o3 }) + poly([660, 96, 860, 96, 860, 112, 660, 112], { fill: CREAM_SHADE }) + path(lick(640, 62, 760, 64, 3) + lick(780, 78, 840, 79, 2.5), { fill: '#c99a6a' });
  w += poly([500, 55, 575, 60, 748, 335, 748, 450, 690, 400], { fill: '#d98248', ...o }) + poly([500, 55, 532, 57, 716, 422, 690, 400], { fill: '#f0a460' });
  w += path(lick(560, 110, 700, 340, 4) + lick(590, 130, 680, 270, 3) + lick(620, 250, 730, 420, 3), { fill: GRAIN });
  // the near wall and the cream corner post
  w += rect(-10, -100, 60, 1766, { fill: '#fdce8f' }) + path('M-10 60L50 66M-10 170L50 176M-10 280L50 286M-10 390L50 396M-10 500L50 506M-10 610L50 616M-10 720L50 726M-10 830L50 836M-10 940L50 946M-10 1050L50 1056M-10 1160L50 1166M-10 1270L50 1276M-10 1380L50 1386M-10 1490L50 1496M-10 1600L50 1606', { fill: 'none', stroke: '#c17762', 'stroke-width': 7 });
  w += rect(48, -100, 104, 150, { fill: '#7b5860', ...o3 }) + path(lick(60, -10, 140, -6, 3), { fill: '#4e3640' });
  w += rect(44, 40, 18, 1626, { fill: '#c17762' });
  w += rect(60, 40, 90, 1626, { fill: '#fdd193', ...o }) + rect(62, 42, 22, 1622, { fill: CREAM_SHADE });
  w += path(lick(96, 300, 100, 420, 3) + lick(112, 700, 108, 860, 3) + lick(92, 1100, 98, 1260, 3) + lick(116, 1380, 112, 1500, 3), { fill: '#c99a6a' });
  w += rect(60, 40, 90, 1626, { fill: 'none', ...o });
  out += win(0, 60, 620, w);
  out += rect(93, 772, 70, 216, { fill: '#3e2e34' });
  out += barrel(149, 757, 108, 236);
  return out;
}

/** The hanging office sign on its iron bracket. */
function sign(): string {
  const iron = { fill: 'none', stroke: INK, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
  let out = rect(72, 118, 14, 150, { fill: '#b88a58', ...OL2 }) + rect(80, 124, 14, 118, { rx: 3, fill: INK });
  out += path('M88 194L336 162', { ...iron, 'stroke-width': 13 }) + path('M96 190L326 160', { fill: 'none', stroke: '#6a5560', 'stroke-width': 3, 'stroke-linecap': 'round' });
  out += path('M90 236C110 200 150 186 200 180', { ...iron, 'stroke-width': 6 });
  out += path('M92 176C92 140 136 130 138 156C140 172 116 174 116 160C116 152 126 150 128 156', { ...iron, 'stroke-width': 8 });
  out += circle(330, 162, 9, { fill: INK });
  for (const [x, y] of [[172, 184], [318, 166], [246, 175]]) {
    out += ellipse(x!, y! + 12, 6, 10, { ...iron, 'stroke-width': 4 }) + ellipse(x!, y! + 28, 4, 9, { ...iron, 'stroke-width': 4 }) + ellipse(x!, y! + 42, 6, 9, { ...iron, 'stroke-width': 4 });
  }
  // shaped board
  const board = 'M130 222L160 222C170 206 200 200 240 196C280 200 310 206 322 222L350 222C352 232 358 236 364 238L364 378C358 382 352 386 350 402L130 402C128 390 122 384 116 380L116 238C122 236 128 232 130 222Z';
  out += path(board, { fill: INK, opacity: 0.3, transform: 'translate(7 8)' });
  out += path(board, { fill: '#a8562e', ...OL4 });
  out += path('M140 234L166 234C178 220 206 212 240 209C274 212 304 220 314 234L340 234C342 240 346 244 352 247L352 370C346 374 342 380 340 390L140 390C138 382 134 376 128 372L128 247C134 244 138 240 140 234Z', { fill: CREAM, ...OL2 });
  out += star(240, 250, 30, '#5a382c') + [0, 1, 2, 3, 4].map((i) => circle(240 + 30 * Math.sin(i * 1.2566), 250 - 30 * Math.cos(i * 1.2566), 3.6, { fill: '#5a382c' })).join('') + line(176, 256, 206, 256, { stroke: INK, 'stroke-width': 2.5 }) + line(274, 256, 304, 256, { stroke: INK, 'stroke-width': 2.5 });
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
  // seams between the backing planks, and the shadow the posts throw on them
  out += path('M520 356H1652M520 452H1652M520 546H1652M520 640H1652M520 736H1652M520 830H1652M520 924H1652', { fill: 'none', stroke: '#5a2c28', 'stroke-width': 3.5 });
  out += rect(1630, 266, 22, 750, { fill: '#3e2226' }) + rect(520, 266, 10, 750, { fill: '#3e2226' });
  // posts
  const post = (x: number, w: number, seed: number) => timber(x, 186, w, 950, { fill: WOOD, grain: GRAIN, vertical: true, seed, stroke: 4, density: 0.7 })
    + rect(x + 3, 186, w * 0.3, 948, { fill: WOOD_LIT, opacity: 0.7 }) + rect(x + w - 14, 186, 12, 948, { fill: WOOD_DARK, opacity: 0.7 });
  out += post(450, 74, 5) + post(1648, 76, 6);
  const cap = (x: number, w: number) => poly([x, 192, x + 6, 142, x + 22, 130, x + w - 22, 130, x + w - 6, 142, x + w, 192], { fill: WOOD, ...OL4 })
    + poly([x + 6, 142, x + 22, 130, x + w - 22, 130, x + w - 6, 142], { fill: WOOD_LIT, ...OL2 }) + poly([x + w * 0.72, 144, x + w - 6, 144, x + w - 1, 190, x + w * 0.72, 190], { fill: WOOD_DARK, opacity: 0.6 });
  out += cap(447, 130) + cap(1598, 132);
  // the caps' shadowed left faces and a knot in each post
  out += poly([447, 192, 453, 142, 469, 130, 481, 130, 473, 192], { fill: '#5e2e28', ...OL2 }) + poly([1598, 192, 1604, 142, 1620, 130, 1632, 130, 1624, 192], { fill: '#5e2e28', ...OL2 });
  out += ellipse(486, 640, 7, 12, { fill: '#6a3428', ...OL2 }) + ellipse(1690, 760, 7, 12, { fill: '#6a3428', ...OL2 }) + ellipse(1000, 1046, 12, 6, { fill: '#6a3428', ...OL2 }) + ellipse(1300, 228, 12, 6, { fill: '#6a3428', ...OL2 });
  // beams
  out += timber(444, 190, 1292, 76, { fill: WOOD, grain: GRAIN, seed: 7, stroke: 4, density: 0.8 }) + rect(447, 193, 1286, 14, { fill: WOOD_LIT, opacity: 0.85 }) + rect(447, 252, 1286, 12, { fill: WOOD_DARK, opacity: 0.7 });
  out += timber(426, 1014, 1316, 62, { fill: WOOD, grain: GRAIN, seed: 8, stroke: 4, density: 0.8 }) + rect(429, 1017, 1310, 12, { fill: WOOD_LIT, opacity: 0.85 }) + rect(429, 1062, 1310, 12, { fill: WOOD_DARK, opacity: 0.7 });
  // deep cracks along the grain, the sawn ends of the caps, the beam's shadow on the planks
  out += rect(524, 266, 1124, 9, { fill: '#4a2622' });
  out += licks([
    [470, 212, 560, 214, 3], [540, 240, 700, 236, 4], [455, 250, 520, 252, 3], [600, 222, 680, 220, 2.5],
    [1500, 214, 1640, 218, 3.5], [1560, 244, 1720, 240, 4], [1700, 210, 1730, 211, 2.5], [1490, 232, 1540, 233, 2.5],
    [450, 1034, 640, 1038, 3.5], [700, 1050, 980, 1046, 4], [1040, 1030, 1200, 1033, 3], [1260, 1056, 1480, 1052, 4],
    [1520, 1034, 1700, 1038, 3.5], [860, 1026, 940, 1027, 2.5], [560, 1060, 660, 1062, 2.5],
    [470, 300, 472, 420, 3.5], [500, 520, 498, 700, 4], [480, 760, 482, 860, 3], [508, 300, 507, 380, 2.5], [466, 900, 468, 1000, 3],
    [1670, 290, 1668, 430, 3.5], [1700, 480, 1702, 640, 4], [1682, 700, 1680, 820, 3], [1708, 860, 1706, 980, 3], [1664, 560, 1665, 640, 2.5],
    [480, 1084, 482, 1126, 3], [1690, 1084, 1688, 1126, 3],
    [470, 168, 470, 190, 3], [500, 174, 500, 190, 3], [530, 170, 530, 190, 3], [556, 150, 556, 190, 3.5], [460, 160, 540, 158, 2.5],
    [1620, 168, 1620, 190, 3], [1650, 174, 1650, 190, 3], [1680, 170, 1680, 190, 3], [1708, 150, 1708, 190, 3.5], [1610, 160, 1690, 158, 2.5],
  ], '#4a2622');
  out += rect(452, 1076, 70, 22, { fill: '#4a2622', opacity: 0.75 }) + rect(1650, 1076, 72, 22, { fill: '#4a2622', opacity: 0.75 }) + rect(1592, 1077, 58, 54, { fill: '#322321' });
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

/** A working window: children are drawn in 0..1000 units mapped to `w` canvas pixels at x, y. */
function win(x: number, y: number, w: number, ...children: string[]): string {
  return g({ transform: `translate(${x} ${y}) scale(${w / 1000})` }, ...children);
}

/** Path data for a brush lick: a curved stroke that tapers to a point at both ends. */
function lick(x0: number, y0: number, x1: number, y1: number, w: number, bend = 0): string {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const c = (k: number) => `${(mx + nx * k).toFixed(1)} ${(my + ny * k).toFixed(1)}`;
  return `M${x0} ${y0}Q${c(bend * 2 + w)} ${x1} ${y1}Q${c(bend * 2 - w)} ${x0} ${y0}Z`;
}

/** Many licks in one path: each entry is `[x0, y0, x1, y1, width, bend]`. */
function licks(list: number[][], fill: string): string {
  return path(list.map((l) => lick(l[0]!, l[1]!, l[2]!, l[3]!, l[4] ?? 5, l[5] ?? 0)).join(''), { fill });
}

/**
 * Silas Kett as the poster prints him: an engraved three-quarter bust, looking to the right from
 * under a slouch hat. Drawn in a working window at canvas 540,500, 420 px wide.
 */
function silas(): string {
  const DK = '#503728', HAT = '#e2a66d', HAT_MID = '#c48350', SKIN = '#fbcd95', SKIN_SH = '#eab07c';
  const COAT = '#e4a36c', COAT_LIT = '#f4c995', SCARF = '#c26a44', SCARF_DK = '#96492f';
  const o = { stroke: DK, 'stroke-width': 6, 'stroke-linejoin': 'round' } as const;
  const c = clip('jb-silas', rect(550, 530, 400, 301));
  let out = '';
  // ---- coat, left shoulder (nearest us) ----
  out += poly([42, 790, 42, 664, 94, 612, 173, 536, 251, 499, 309, 478, 345, 470, 420, 540, 520, 640, 600, 790], { fill: COAT, ...o });
  out += poly([186, 548, 251, 506, 309, 486, 330, 512, 262, 520, 222, 546], { fill: COAT_LIT });
  out += path(lick(160, 552, 440, 672, 20, -12) + lick(246, 557, 157, 552, 8), { fill: DK });
  out += poly([267, 612, 322, 640, 293, 676], { fill: DK });
  out += poly([222, 604, 252, 600, 300, 668, 330, 730, 345, 790, 300, 790, 290, 730, 262, 668], { fill: DK });
  out += path(lick(262, 640, 318, 760, 4, 4), { fill: HAT_MID });
  out += poly([183, 714, 214, 790, 196, 790], { fill: DK }) + poly([215, 738, 256, 790, 232, 790], { fill: DK });
  // lapel with its notch
  out += poly([326, 496, 381, 523, 433, 601, 475, 680, 538, 790, 456, 790, 440, 675], { fill: SCARF });
  out += licks([[360, 530, 450, 660, 8, 3], [400, 580, 480, 720, 6, 3]], SCARF_DK);
  out += path('M314 480L440 675L390 714L414 732L382 748L456 790', { fill: 'none', ...o });
  out += poly([440, 675, 400, 712, 426, 730, 398, 746, 470, 790, 520, 790, 470, 720], { fill: DK });
  out += licks([[100, 640, 130, 636, 3], [180, 632, 205, 628, 3], [345, 545, 360, 565, 4], [356, 575, 368, 590, 3]], DK);
  // ---- coat, right shoulder and the standing collar ----
  out += poly([730, 640, 800, 672, 852, 708, 905, 760, 925, 790, 700, 790], { fill: DK, ...o });
  out += licks([[800, 700, 880, 790, 7], [770, 700, 842, 790, 5]], HAT_MID);
  out += poly([737, 711, 816, 743, 806, 790, 722, 790], { fill: COAT, ...o }) + circle(797, 756, 6, { fill: COAT_LIT, stroke: DK, 'stroke-width': 4 });
  // ---- neck and shirt ----
  out += poly([395, 440, 560, 520, 620, 560, 610, 625, 512, 600, 433, 570, 384, 524], { fill: SKIN });
  out += path('M412 486L512 590M455 500L520 570', { fill: 'none', stroke: DK, 'stroke-width': 4, 'stroke-linecap': 'round' });
  // shadow under the beard, running down behind the scarf to the collar
  out += poly([480, 520, 554, 554, 627, 549, 700, 520, 748, 607, 821, 630, 769, 670, 742, 722, 716, 790, 660, 790, 640, 640, 590, 628, 540, 596], { fill: DK });
  out += poly([562, 560, 606, 556, 596, 622], { fill: SKIN });
  out += poly([736, 612, 821, 630, 769, 670, 748, 720, 722, 700], { fill: HAT_MID, ...o });
  // ---- neckerchief ----
  out += poly([381, 523, 433, 562, 507, 588, 590, 628, 653, 643, 674, 580, 695, 601, 702, 690, 716, 790, 538, 790, 475, 680, 433, 601], { fill: SCARF, ...o });
  out += poly([590, 628, 653, 643, 674, 580, 695, 601, 702, 690, 690, 740, 640, 700, 610, 660], { fill: SCARF_DK, opacity: 0.55 });
  out += licks([[440, 590, 520, 640, 9, -3], [470, 640, 560, 672, 7, 3], [500, 610, 600, 650, 6], [540, 700, 640, 722, 8, 5], [520, 660, 580, 700, 5], [610, 740, 690, 730, 7, -4], [590, 760, 650, 770, 5]], SCARF_DK);
  out += licks([[560, 640, 640, 664, 7, 4], [630, 720, 680, 690, 5]], DK);
  out += poly([636, 590, 696, 600, 706, 640, 664, 654, 628, 628], { fill: SCARF, ...o }) + licks([[648, 604, 690, 616, 4], [644, 626, 680, 640, 4]], SCARF_DK);
  // ---- long hair behind the ear ----
  out += poly([300, 290, 286, 360, 262, 408, 246, 442, 284, 430, 296, 462, 328, 452, 345, 482, 384, 468, 404, 492, 420, 440, 420, 290], { fill: '#8a5a38', ...o });
  out += licks([[320, 300, 258, 400, 7, 5], [372, 420, 330, 446, 5], [400, 410, 380, 462, 6], [300, 420, 286, 456, 4]], DK);
  out += licks([[336, 322, 262, 412, 9, 6], [350, 340, 290, 404, 6, 4], [310, 400, 264, 436, 5, 3], [330, 410, 300, 452, 5]], HAT);
  // ---- face ----
  out += poly([436, 236, 700, 246, 706, 286, 692, 304, 704, 338, 694, 402, 700, 470, 640, 540, 520, 540, 420, 470, 404, 400, 408, 320], { fill: SKIN });
  // sideburn and the shadow at the temple
  out += poly([402, 250, 446, 244, 450, 300, 436, 340, 428, 396, 404, 404, 398, 330], { fill: DK });
  // ear
  out += path('M392 306C366 292 338 304 336 338C334 372 350 406 372 420C386 428 400 420 404 400Z', { fill: SKIN, ...o });
  out += path('M388 326C370 318 356 326 356 344C356 368 366 390 380 398C374 380 384 366 392 362C380 354 378 338 388 326Z', { fill: DK });
  // far cheek hair
  out += poly([700, 344, 716, 380, 724, 430, 708, 452, 696, 404], { fill: DK });
  // nose: shaded side, bridge, wing, and the dark below it
  out += poly([626, 286, 652, 340, 644, 352, 614, 350], { fill: SKIN_SH });
  out += path('M624 282C636 306 650 326 654 342C654 354 640 358 628 352M604 336C592 342 592 358 606 362', { fill: 'none', stroke: DK, 'stroke-width': 5, 'stroke-linecap': 'round' });
  out += path('M604 360C622 366 644 366 660 356C656 372 640 378 622 376Z', { fill: DK });
  // brows drawn down in a scowl
  out += poly([458, 268, 496, 246, 560, 254, 612, 284, 606, 300, 556, 284, 520, 280, 488, 284, 466, 282], { fill: DK });
  out += poly([630, 298, 660, 280, 704, 284, 704, 300, 668, 300, 642, 310], { fill: DK });
  out += licks([[612, 248, 620, 284, 5], [630, 252, 628, 282, 4], [520, 236, 590, 248, 4]], DK);
  // eyes: narrowed under the brows, dark irises, the socket shadow beneath
  out += path('M504 298C522 291 552 291 578 302C560 307 524 307 504 298Z', { fill: PAPER_LIGHT }) + circle(546, 298, 8, { fill: DK })
    + path('M494 298C516 288 552 288 584 304M508 306C528 312 556 312 578 306', { fill: 'none', stroke: DK, 'stroke-width': 5, 'stroke-linecap': 'round' });
  out += path('M644 313C656 308 678 308 692 315C680 319 656 319 644 313Z', { fill: PAPER_LIGHT }) + circle(670, 313, 7, { fill: DK })
    + path('M638 314C654 305 680 305 698 316M648 321C662 326 680 326 692 322', { fill: 'none', stroke: DK, 'stroke-width': 5, 'stroke-linecap': 'round' });
  out += licks([[458, 298, 490, 306, 4], [460, 312, 492, 314, 3], [468, 326, 496, 322, 3], [516, 324, 570, 330, 6, 4], [476, 360, 518, 334, 7, 3], [596, 372, 562, 396, 4, -3], [690, 336, 700, 372, 4], [648, 332, 690, 336, 4, 3]], DK);
  out += poly([440, 340, 500, 336, 530, 370, 520, 410, 470, 420, 436, 396], { fill: SKIN_SH });
  out += licks([[520, 346, 484, 402, 5, 4], [540, 356, 512, 410, 4, 3], [452, 350, 470, 392, 3], [470, 262, 560, 240, 3], [480, 250, 540, 238, 3], [600, 300, 610, 330, 4, -2], [672, 340, 690, 392, 4, 3], [574, 318, 600, 326, 3]], DK);
  // ---- beard: a dark mass, a grizzled lighter field with ragged spikes, a heavy moustache ----
  out += poly([404, 392, 428, 396, 462, 420, 500, 440, 530, 420, 700, 420, 708, 470, 700, 514, 676, 540, 640, 556, 580, 566, 520, 556, 470, 530, 432, 496, 412, 452], { fill: DK });
  out += poly([436, 408, 476, 432, 510, 448, 524, 470, 518, 502, 500, 522, 470, 506, 446, 470], { fill: HAT_MID });
  out += licks([[540, 500, 552, 540, 5], [566, 506, 574, 552, 5], [596, 512, 598, 556, 5], [626, 510, 622, 552, 5], [652, 500, 644, 542, 5], [674, 484, 668, 526, 5], [690, 456, 688, 500, 4], [520, 480, 528, 524, 4]], HAT_MID);
  out += licks([[444, 414, 458, 462, 5], [462, 428, 474, 484, 5], [482, 440, 490, 500, 5], [500, 452, 506, 510, 5], [452, 470, 470, 500, 4], [514, 462, 516, 496, 4]], DK);
  // moustache: a heavy bar drooping at both ends over the corners of the mouth
  out += path('M516 420C540 394 580 376 612 374C650 376 690 398 706 424C710 444 706 462 698 470C690 446 672 430 644 426L596 426C570 430 550 446 540 470C522 462 510 440 516 420Z', { fill: DK });
  out += path('M598 428L642 428C634 436 608 436 598 428Z', { fill: SKIN_SH });
  out += path('M598 452C612 446 632 446 646 454C642 468 630 476 620 476C610 474 602 464 598 452Z', { fill: DK });
  out += licks([[452, 422, 462, 446, 4], [474, 436, 480, 462, 4], [498, 452, 502, 480, 4], [540, 480, 546, 506, 4], [572, 470, 580, 510, 4], [660, 470, 664, 500, 4], [676, 446, 684, 470, 4], [430, 404, 440, 432, 4], [560, 386, 540, 414, 3], [590, 380, 580, 404, 3], [640, 384, 656, 408, 3], [668, 396, 684, 420, 3]], DK);
  out += licks([[600, 396, 590, 416, 3], [628, 392, 634, 414, 3]], HAT_MID);
  // ---- the hat ----
  // dark underside of the brim, shading the brow
  out += poly([120, 345, 230, 265, 335, 222, 500, 206, 672, 185, 780, 165, 835, 180, 866, 215, 866, 250, 845, 295, 800, 340, 740, 372, 720, 384, 710, 330, 706, 256, 600, 240, 520, 236, 440, 246, 420, 290, 330, 300, 300, 330, 290, 380, 270, 420, 200, 418, 140, 390], { fill: DK, ...o });
  out += poly([120, 345, 230, 265, 335, 222, 500, 206, 672, 185, 780, 165, 782, 172, 672, 194, 500, 216, 340, 234, 238, 278, 136, 354], { fill: HAT });
  out += licks([[728, 218, 764, 204, 3], [700, 250, 742, 228, 3], [846, 198, 862, 244, 4, -3], [690, 252, 722, 330, 5, 4], [676, 250, 700, 300, 4, 3]], HAT);
  // crown
  out += path('M335 224C336 180 346 146 385 112C420 100 520 98 600 90C624 88 640 92 646 100C656 124 664 150 672 186C600 194 500 206 420 216Z', { fill: HAT, ...o });
  out += poly([336, 204, 480, 186, 670, 168, 672, 188, 500, 208, 335, 226], { fill: HAT_MID });
  out += poly([452, 152, 520, 126, 600, 118, 654, 124, 660, 152, 560, 146, 500, 154], { fill: DK });
  out += poly([596, 92, 640, 92, 656, 122, 632, 126, 612, 106], { fill: DK });
  out += poly([378, 152, 410, 124, 422, 134, 398, 164, 388, 186], { fill: DK });
  out += licks([[420, 196, 540, 176, 8], [540, 174, 650, 160, 5]], '#f4c995');
  out += licks([[440, 108, 520, 112, 4], [352, 180, 372, 150, 4]], HAT_MID);
  return `<defs>${c.def}</defs>` + g({ 'clip-path': c.ref }, win(540, 500, 420, out)) + line(560, 831, 930, 831, { stroke: SEPIA, 'stroke-width': 2.5 });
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

const BRN = '#503527';

/** A tuft of printed grass: a fan of blades standing on `x,y`, `h` tall. */
function tuft(x: number, y: number, h: number, blades = 5): string {
  let d = '';
  for (let i = 0; i < blades; i++) {
    const t = blades === 1 ? 0 : i / (blades - 1) - 0.5, hh = h * (1 - Math.abs(t) * 0.9), bx = x + t * h * 0.9;
    d += `M${(bx - h * 0.09).toFixed(1)} ${y}L${(bx + t * h * 1.1).toFixed(1)} ${(y - hh).toFixed(1)}L${(bx + h * 0.09).toFixed(1)} ${y}Z`;
  }
  return path(d, { fill: BRN });
}

/** A steer walking to the left, printed as a silhouette; drawn in a 160 px working window. */
function walkingSteer(x: number, y: number): string {
  const body = [135, 90, 142, 104, 160, 108, 176, 100, 188, 108, 205, 108, 214, 96, 222, 86, 228, 100, 222, 114, 300, 118, 400, 122, 520, 115, 600, 125, 630, 140,
    644, 180, 650, 290, 665, 330, 682, 372, 655, 374, 640, 338, 600, 302, 580, 304, 544, 342, 518, 376, 490, 373, 518, 330, 538, 288,
    450, 276, 380, 270, 332, 276, 350, 330, 386, 360, 382, 374, 354, 369, 320, 336, 300, 292, 290, 282, 248, 302, 238, 340, 247, 356, 215, 363, 209, 340, 224, 292, 250, 266,
    244, 250, 215, 226, 180, 215, 150, 206, 110, 209, 94, 190, 100, 172, 125, 150, 135, 126];
  return win(x, y, 160, path(dSmooth(body, true), { fill: BRN }),
    path('M628 140C652 180 656 232 676 262C690 270 700 280 696 292C680 286 666 270 660 250C648 220 644 180 628 150Z', { fill: BRN }));
}

/** The mounted drover riding left behind the herd, on his strip of ground; a 160 px working window. */
function drover(x: number, y: number): string {
  const horse = [110, 180, 126, 200, 140, 182, 150, 206, 230, 230, 300, 270, 330, 285, 500, 285, 560, 280, 620, 300, 648, 334, 652, 400, 644, 450,
    662, 472, 682, 520, 692, 580, 686, 612, 655, 616, 655, 586, 640, 530, 606, 484, 580, 560, 546, 626, 510, 632, 505, 615, 530, 600, 556, 520, 580, 450,
    450, 472, 380, 466, 384, 470, 368, 600, 402, 616, 406, 634, 354, 634, 336, 560, 312, 472, 300, 450, 252, 484, 214, 512, 226, 560, 262, 590, 292, 602, 286, 622, 250, 620, 214, 582, 194, 522, 204, 494, 244, 440, 230, 400, 222, 380, 212, 340,
    188, 292, 150, 302, 120, 336, 95, 353, 70, 350, 62, 326, 75, 290, 100, 216];
  const tail = 'M636 306C676 312 704 356 730 420C750 450 776 458 792 464C772 482 736 478 712 462C690 440 672 400 652 372Z';
  const rider = [365, 82, 372, 110, 360, 122, 350, 180, 322, 214, 298, 246, 310, 258, 340, 250, 372, 222, 380, 262, 366, 300, 500, 300, 500, 262, 480, 262, 466, 250, 472, 180, 450, 130, 412, 112, 414, 82];
  const ground = 'M0 684C120 660 300 640 500 628C640 620 800 616 862 628C800 640 720 644 660 660C560 664 470 676 400 692C300 688 180 690 0 690Z';
  return win(x, y, 160,
    path(ground, { fill: BRN }), tuft(110, 660, 70, 6) + tuft(770, 624, 64, 6) + tuft(455, 628, 30, 4) + tuft(590, 624, 26, 3),
    path('M520 664L600 648M610 668L690 650', { fill: 'none', stroke: '#e0915c', 'stroke-width': 6, 'stroke-linecap': 'round' }),
    path(tail, { fill: BRN }), path(dSmooth(horse, true), { fill: BRN }),
    path(dSmooth(rider, true), { fill: BRN }), poly([330, 76, 446, 70, 444, 82, 332, 88], { fill: BRN }), poly([362, 50, 408, 44, 416, 76, 366, 80], { fill: BRN }),
    path('M110 328C150 338 190 352 226 368M236 396C270 370 300 330 318 296', { fill: 'none', stroke: '#e8c090', 'stroke-width': 5, 'stroke-linecap': 'round' }),
    poly([340, 222, 366, 216, 372, 244, 350, 250], { fill: SHEET }));
}

/** A loose horse running right, mane flying, on its own strip of grass; a 200 px working window. */
function looseHorse(x: number, y: number, k = 1): string {
  const body = [310, 45, 336, 50, 356, 76, 376, 100, 370, 118, 350, 123, 330, 110, 312, 116, 305, 150, 300, 190,
    302, 200, 326, 220, 321, 250, 300, 276, 284, 270, 300, 245, 290, 226, 272, 216, 276, 250, 256, 276, 244, 270, 255, 250, 246, 216,
    230, 215, 180, 212, 142, 226, 152, 232, 172, 270, 192, 300, 180, 313, 160, 300, 135, 260, 120, 240, 110, 236, 86, 270, 81, 300, 70, 313, 54, 305, 65, 270, 80, 226, 90, 190,
    84, 160, 96, 140, 110, 132, 170, 135, 230, 125, 246, 100, 266, 70, 286, 50];
  const tail = 'M98 142C66 148 50 186 44 238C60 226 74 200 92 172Z';
  const mane = 'M300 40L292 52L284 46L280 60L270 56L268 72L258 70L256 86L246 86L246 100L262 82L286 52Z';
  return g({ transform: `translate(${x} ${y}) scale(${0.2 * k})` },
    path(tail, { fill: BRN }), path(dSmooth(body, true), { fill: BRN }), path(mane, { fill: BRN }),
    path('M40 328L50 316L64 322L80 312L96 322L130 316L170 322L200 314L240 322L270 316L300 322L296 330L40 330Z', { fill: BRN }));
}

/** The wolf howling on its rock above Pine Hollow, with one pine; a 180 px working window. */
function howlingWolf(x: number, y: number): string {
  const pine = [160, 150, 175, 200, 165, 205, 190, 255, 175, 258, 215, 300, 195, 305, 235, 345, 215, 350, 250, 400, 225, 410, 275, 440, 240, 455, 200, 470, 180, 505, 130, 490, 90, 450, 120, 440, 80, 400, 105, 390, 80, 375, 110, 345, 105, 300, 125, 295, 120, 255, 140, 250, 135, 205, 150, 200];
  const wolf = [270, 370, 300, 345, 340, 300, 365, 250, 385, 215, 420, 195, 480, 180, 540, 150, 580, 110, 588, 80, 602, 92, 640, 65, 686, 40, 700, 55, 688, 70, 680, 95, 670, 140, 665, 200, 655, 260, 640, 282,
    640, 300, 640, 360, 656, 376, 600, 376, 605, 320, 590, 282, 560, 270, 490, 270, 462, 300, 480, 330, 466, 360, 480, 400, 500, 412, 455, 414, 430, 370, 440, 322, 400, 330, 376, 380, 380, 422, 355, 426, 350, 380, 368, 312, 350, 330, 320, 370, 290, 382];
  return win(x, y, 180,
    poly(pine, { fill: BRN }),
    poly([85, 536, 200, 490, 330, 440, 460, 408, 560, 400, 700, 520, 450, 526, 200, 536], { fill: '#e3925c' }),
    path('M85 536C200 490 330 440 460 408', { fill: 'none', stroke: BRN, 'stroke-width': 7, 'stroke-linecap': 'round' }),
    poly([440, 522, 480, 470, 530, 415, 600, 376, 680, 365, 720, 385, 760, 450, 800, 460, 850, 512, 700, 514, 650, 480, 580, 470, 540, 522], { fill: BRN }),
    path(lick(250, 520, 330, 490, 5) + lick(400, 470, 470, 450, 5) + lick(300, 530, 360, 512, 4), { fill: BRN }),
    poly(wolf, { fill: BRN, stroke: BRN, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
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
  out += tuft(1112, 547, 12) + tuft(1100, 548, 7, 3) + tuft(1162, 550, 5, 3) + tuft(1208, 551, 6, 3) + tuft(1318, 550, 6, 3) + tuft(1264, 551, 4, 3);
  out += walkingSteer(1080, 495) + walkingSteer(1192, 495) + walkingSteer(1297, 495) + drover(1420, 440);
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
  out += looseHorse(1010, 755) + looseHorse(1073, 755) + looseHorse(1136, 761.5, 0.9);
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
  out += howlingWolf(1355, 730);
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
    sky(), country(), floor(), rail(), office(), sign(), frame(),
    wanted(), stolenStock(), wolfBounty(), telegram(), cattleDrive(), proofTag(), hud(),
  ]);
}
