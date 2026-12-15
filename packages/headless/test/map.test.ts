// Step 2: the shaded map of a territory, exported as an SVG picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTerrain } from '@dustline/world';
import { mapSvg } from '../src/index.ts';

test('the shaded map is a self-contained SVG drawn from the land', () => {
  const a = mapSvg(createTerrain(5));
  assert.match(a, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="\d+" height="\d+" viewBox="0 0 \d+ \d+"/);
  assert.ok(a.trimEnd().endsWith('</svg>'));
  assert.doesNotMatch(a, /<image|href=|<text|font/);
  const rects = a.match(/<rect /g)?.length ?? 0;
  assert.ok(rects > 2000, `${rects} rects`);
  assert.ok(a.length < 4_000_000, `${a.length} bytes`);
  assert.ok(new Set(a.match(/fill="#[0-9a-f]{6}"/g)).size >= 20, 'height tints and shading give many colours');
  assert.equal(mapSvg(createTerrain(5)), a, 'the same seed draws the same map');
  assert.notEqual(mapSvg(createTerrain(6)), a);
});
