// Step 1: the no-graphics world run, and the proof that separate runs agree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runWorld } from '../src/index.ts';

const script = fileURLToPath(new URL('../src/run.ts', import.meta.url));

function run(...args: string[]): Promise<string> {
  return new Promise((resolve, reject) =>
    execFile(process.execPath, [script, ...args], (err, stdout, stderr) => (err ? reject(new Error(stderr || String(err))) : resolve(stdout))));
}
const hashIn = (out: string) => /^hash\s+([0-9a-f]{32})$/m.exec(out)?.[1];

test('the same seed gives the same world hash in 100 separate runs', async () => {
  const hashes: string[] = [];
  for (let batch = 0; batch < 10; batch++) {
    const outs = await Promise.all(Array.from({ length: 10 }, () => run('1884', '3')));
    for (const out of outs) {
      const h = hashIn(out);
      assert.ok(h, `no hash in:\n${out}`);
      hashes.push(h);
    }
  }
  assert.equal(hashes.length, 100);
  assert.equal(new Set(hashes).size, 1, `${new Set(hashes).size} different hashes`);
  assert.equal(hashes[0], runWorld(1884, 3).hash, 'and it matches the hash computed inside this process');
});

test('different seeds give different hashes, in separate runs', async () => {
  const outs = await Promise.all(Array.from({ length: 20 }, (_, i) => run(String(i + 1), '2')));
  assert.equal(new Set(outs.map(hashIn)).size, 20);
});

test('the command prints the seed, the date reached, the hash and the time taken', async () => {
  const out = await run('Dry Fork', '2');
  assert.match(out, /^seed\s+\d+ \(Dry Fork\)$/m);
  assert.match(out, /^ran\s+2 days, 172800 steps$/m);
  assert.match(out, /^date\s+Thursday, April 3, 1884, 6:00 AM$/m);
  assert.match(out, /^events\s+\d+$/m);
  assert.match(out, /^hash\s+[0-9a-f]{32}$/m);
  assert.match(out, /^took\s+\d+(\.\d+)? ms$/m);
  await assert.rejects(run('5', 'many'), /days/);
});

test('runWorld reports what it did and holds no clock time', () => {
  const r = runWorld(12, 1);
  assert.deepEqual(Object.keys(r).sort(), ['date', 'days', 'events', 'hash', 'seed', 'ticks']);
  assert.deepEqual([r.seed, r.days, r.ticks], [12, 1, 86400]);
  assert.deepEqual(runWorld(12, 1), r);
  assert.notEqual(runWorld(12, 2).hash, r.hash, 'a longer run is a different world state');
});
