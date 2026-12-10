// Command-line tools. `shots [id...]` renders screens to out/screens as SVG and PNG;
// `compare [id...]` also writes out/compare/<id>.png with the design above the render;
// `score [id...]` prints the likeness scores and a map of where a screen differs most;
// `zoom <id> <x> <y> <w> <h>` writes out/compare/<id>-zoom.png, that canvas region of the design
// (left) beside the same region of the render (right).
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { CANVAS_H, CANVAS_W } from '@dustline/render';
import { SCREENS } from '@dustline/app';
import { shoot } from './shot.ts';
import { grid, likeness, readPng } from './png.ts';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const [cmd = 'shots', ...rest] = process.argv.slice(2);
const ids = cmd === 'zoom' ? rest.slice(0, 1) : rest;
const chosen = ids.length ? SCREENS.filter((s) => ids.includes(s.id)) : SCREENS;
if (ids.length && chosen.length !== ids.length) {
  console.error(`unknown screen; choose from: ${SCREENS.map((s) => s.id).join(', ')}`);
  process.exit(1);
}

const outDir = join(root, 'out', 'screens');
mkdirSync(outDir, { recursive: true });
for (const s of chosen) {
  const svg = s.render();
  writeFileSync(join(outDir, `${s.id}.svg`), svg);
  if (cmd === 'render') { console.log(`${s.id}: ${svg.length} bytes`); continue; }
  shoot(svg, join(outDir, `${s.id}.png`), CANVAS_W, CANVAS_H);
  console.log(`${s.id}: out/screens/${s.id}.png`);
  const designFile = join(root, 'docs', 'design', s.design);
  if (cmd === 'score') {
    const a = readPng(join(outDir, `${s.id}.png`)), b = readPng(designFile);
    console.log(`${s.id}: likeness ${likeness(a, b).toFixed(3)}, detail ${likeness(a, b, 128, 72).toFixed(3)}`);
    // 16 x 9 map of the colour difference, 0 (same) to 9 (very different); each cell is 125 x 126 canvas pixels
    const ga = grid(a, 16, 9), gb = grid(b, 16, 9);
    for (let y = 0; y < 9; y++) {
      let row = '  ';
      for (let x = 0; x < 16; x++) {
        const i = (y * 16 + x) * 3;
        row += Math.min(9, Math.round(Math.hypot(ga[i]! - gb[i]!, ga[i + 1]! - gb[i + 1]!, ga[i + 2]! - gb[i + 2]!) / 8));
      }
      console.log(row);
    }
  }
  if (cmd === 'zoom') {
    const [x = 0, y = 0, w = 500, h = 500] = rest.slice(1).map(Number);
    const dir = join(root, 'out', 'compare');
    mkdirSync(dir, { recursive: true });
    const k = Math.min(1000 / w, 1000 / h), W = Math.round(w * k), H = Math.round(h * k);
    const view = (href: string, dx: number) => `<svg x="${dx}" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}"><image href="file://${href}" width="${CANVAS_W}" height="${CANVAS_H}"/></svg>`;
    const page = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2 + 8}" height="${H}">${view(designFile, 0)}${view(join(outDir, `${s.id}.png`), W + 8)}</svg>`;
    shoot(page, join(dir, `${s.id}-zoom.png`), W * 2 + 8, H);
    console.log(`${s.id}: out/compare/${s.id}-zoom.png (design left, render right)`);
  }
  if (cmd === 'compare') {
    const dir = join(root, 'out', 'compare');
    mkdirSync(dir, { recursive: true });
    const w = 1400, h = Math.round((w * CANVAS_H) / CANVAS_W);
    const design = `file://${join(root, 'docs', 'design', s.design)}`;
    // The comparison sheet is a throwaway page for looking at; it is not part of the game.
    const page = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h * 2}"><image href="${design}" width="${w}" height="${h}"/><image href="file://${join(outDir, `${s.id}.png`)}" y="${h}" width="${w}" height="${h}"/></svg>`;
    shoot(page, join(dir, `${s.id}.png`), w, h * 2);
    console.log(`${s.id}: out/compare/${s.id}.png (design above, render below)`);
  }
}
