// Set-based: every check runs for every screen in the registry, and the registry itself is
// checked against the design folder, so a half-built interface cannot pass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { hasGlyph, CANVAS_W, CANVAS_H } from '@dustline/render';
import { SCREENS, STYLE_SHEETS } from '../src/index.ts';

const designDir = fileURLToPath(new URL('../../../docs/design/', import.meta.url));
const designs = readdirSync(designDir).filter((f) => f.endsWith('.png')).sort();

const unescape = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

function runsOf(svg: string): string[] {
  return [...svg.matchAll(/data-t="([^"]*)"/g)].map((m) => unescape(m[1]!));
}

/** Returns the first problem found in the tag structure, or null. */
function malformed(svg: string): string | null {
  const stack: string[] = [];
  for (const m of svg.matchAll(/<(\/?)([A-Za-z][\w:-]*)((?:"[^"]*"|[^>"])*?)(\/?)>/g)) {
    const [, close, name, , selfClose] = m;
    if (close) {
      const open = stack.pop();
      if (open !== name) return `</${name}> closes <${open}>`;
    } else if (!selfClose) stack.push(name!);
  }
  return stack.length ? `unclosed <${stack.pop()}>` : null;
}

test('the registry covers every design exactly once', () => {
  const claimed = [...SCREENS.map((s) => s.design), ...STYLE_SHEETS].sort();
  assert.deepEqual(claimed, designs);
  assert.equal(new Set(SCREENS.map((s) => s.id)).size, SCREENS.length);
  assert.equal(SCREENS.length, 15);
});

for (const screen of SCREENS) {
  test(`${screen.id}: draws as one code-drawn SVG on the interface canvas`, () => {
    const svg = screen.render();
    assert.match(svg, new RegExp(`^<svg [^>]*viewBox="0 0 ${CANVAS_W} ${CANVAS_H}"`));
    assert.equal(malformed(svg), null);
    assert.ok(!/NaN|undefined|Infinity/.test(svg), 'contains a bad number');
    for (const banned of ['<image', '<text', '<foreignObject', '<style', '<script', 'font-family', '@font-face', 'data:', 'url(http'])
      assert.ok(!svg.includes(banned), `contains ${banned}`);
    const links = [...svg.matchAll(/href="([^"]*)"/g)].map((m) => m[1]!);
    assert.deepEqual(links.filter((l) => !l.startsWith('#')), [], 'links outside the document');
  });

  test(`${screen.id}: draws identically every time`, () => {
    assert.equal(screen.render(), screen.render());
  });

  test(`${screen.id}: shows all the lettering of its design`, () => {
    const runs = runsOf(screen.render()).map(norm);
    const stream = norm(runs.join(' '));
    const missing = screen.lettering.filter((want) => {
      const w = norm(want);
      if (runs.includes(w)) return false;
      const prose = w.length > 40;
      return !(prose && stream.includes(w));
    });
    assert.deepEqual(missing, []);
  });

  test(`${screen.id}: every character of its lettering has a code-drawn glyph`, () => {
    const chars = new Set(screen.lettering.join(''));
    assert.deepEqual([...chars].filter((c) => c !== ' ' && !hasGlyph(c)), []);
    const drawn = new Set(runsOf(screen.render()).join(''));
    assert.deepEqual([...drawn].filter((c) => c !== ' ' && !hasGlyph(c)), []);
  });
}
