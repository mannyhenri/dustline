// Screenshots every screen in the registry and scores it against its design picture.
// The score is a coarse check of layout and colour (a 32 x 18 grid of average colours), which
// catches a screen that is missing, misplaced or in the wrong palette. A second score on a
// 128 x 72 grid checks that the illustration's shapes sit where the design has them. The finest
// detail is judged by eye with `npm run compare`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { SCREENS } from '@dustline/app';
import { CANVAS_H, CANVAS_W } from '@dustline/render';
import { chromePath, likeness, readPng, shoot } from '../src/index.ts';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const outDir = join(root, 'out', 'screens');
/** Every screen must be at least this alike to its design. */
const FLOOR = 0.86;
/** Every screen must be at least this alike to its design on the fine grid. */
const DETAIL_FLOOR = 0.9;

for (const s of SCREENS) {
  test(`${s.id}: looks like ${s.design}`, { skip: chromePath() ? false : 'Google Chrome not found' }, () => {
    mkdirSync(outDir, { recursive: true });
    const png = join(outDir, `${s.id}.png`);
    shoot(s.render(), png, CANVAS_W, CANVAS_H);
    const drawn = readPng(png);
    assert.equal(drawn.width, CANVAS_W);
    assert.equal(drawn.height, CANVAS_H);
    const design = readPng(join(root, 'docs', 'design', s.design));
    const score = likeness(drawn, design);
    const detail = likeness(drawn, design, 128, 72);
    console.log(`${s.id}: likeness ${score.toFixed(3)}, detail ${detail.toFixed(3)}`);
    assert.ok(score >= FLOOR, `${s.id} scores ${score.toFixed(3)} against its design, below ${FLOOR}`);
    assert.ok(detail >= DETAIL_FLOOR, `${s.id} scores ${detail.toFixed(3)} in detail against its design, below ${DETAIL_FLOOR}`);
  });
}
