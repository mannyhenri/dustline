// Command-line tools. `shots [id...]` renders screens to out/screens as SVG and PNG;
// `compare [id...]` also writes out/compare/<id>.png with the design above the render.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { CANVAS_H, CANVAS_W } from '@dustline/render';
import { SCREENS } from '@dustline/app';
import { shoot } from './shot.ts';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const [cmd = 'shots', ...ids] = process.argv.slice(2);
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
