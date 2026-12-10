import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const PACKAGES = ['world', 'sim', 'anim', 'render', 'game', 'jobs', 'app', 'headless'];
const DETERMINISTIC = ['world', 'sim', 'jobs'];

function sources(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? sources(p) : p.endsWith('.ts') ? [p] : [];
  });
}

test('the monorepo has exactly the eight packages', () => {
  assert.deepEqual(readdirSync(join(root, 'packages')).filter((f) => !f.startsWith('.')).sort(), [...PACKAGES].sort());
  for (const p of PACKAGES) {
    const pkg = JSON.parse(readFileSync(join(root, 'packages', p, 'package.json'), 'utf8'));
    assert.equal(pkg.name, `@dustline/${p}`);
    assert.ok(existsSync(join(root, 'packages', p, 'src', 'index.ts')), `${p} has no src/index.ts`);
  }
});

test('PROGRESS.md lists steps 0 to 48', () => {
  const progress = readFileSync(join(root, 'PROGRESS.md'), 'utf8');
  for (let i = 0; i <= 48; i++) assert.match(progress, new RegExp(`^- \\[[ x]\\] Step ${i}\\. `, 'm'));
});

test('CLAUDE.md and docs/DESIGN.md hold the rules and the fixed choices', () => {
  const rules = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
  for (const phrase of ['One step at a time', 'No AI or machine learning', 'Math.random', 'drawn by code',
    'No stored animations', 'Nothing is invented after the fact', 'Report only numbers that were measured',
    'git bundle create handoff/dustline-latest.bundle --all', 'stuck after three attempts'])
    assert.ok(rules.includes(phrase), `CLAUDE.md lacks: ${phrase}`);
  const design = readFileSync(join(root, 'docs', 'DESIGN.md'), 'utf8');
  for (const phrase of ['8 km by 8 km', '1880s', 'Third person', '400 residents', 'square chunks', 'no gore'])
    assert.ok(design.includes(phrase), `DESIGN.md lacks: ${phrase}`);
});

test('the deterministic packages use no randomness, clock or browser', () => {
  for (const p of DETERMINISTIC)
    for (const file of sources(join(root, 'packages', p, 'src'))) {
      const code = readFileSync(file, 'utf8');
      for (const banned of ['Math.random', 'Date.now', 'new Date', 'performance.now', 'window.', 'document.'])
        assert.ok(!code.includes(banned), `${file} uses ${banned}`);
    }
});

test('no image, font, model or audio files are in the packages', () => {
  const banned = /\.(png|jpe?g|gif|webp|svg|ttf|otf|woff2?|mp3|ogg|wav|glb|gltf|obj|fbx)$/i;
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      if (f === 'node_modules' || f === 'dist') return [];
      const p = join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  assert.deepEqual(walk(join(root, 'packages')).filter((f) => banned.test(f)), []);
});
