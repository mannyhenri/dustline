// Step 1: the fixed time step, the calendar and clock, the scheduler, the event log and the world hash.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DAY, HOUR, MINUTE, START, TICK_SECONDS, advance, createLog, createScheduler, createWorld, dateAt, formatDate,
  step, tickOf, worldHash,
} from '../src/index.ts';
import type { World } from '../src/index.ts';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

test('time moves in fixed whole steps', () => {
  assert.equal(TICK_SECONDS, 1);
  assert.deepEqual([MINUTE, HOUR, DAY], [60, 3600, 86400]);
  const w = createWorld(1);
  assert.equal(w.tick, 0);
  step(w);
  assert.equal(w.tick, 1);
  advance(w, 999);
  assert.equal(w.tick, 1000);
  assert.throws(() => advance(w, -1));
  assert.throws(() => advance(w, 1.5));
});

test('the calendar agrees with the real one for every kind of date', () => {
  assert.deepEqual(START, { year: 1884, month: 4, day: 1, hour: 6, minute: 0, second: 0 });
  const epoch = Date.UTC(1884, 3, 1, 6, 0, 0);
  const check = (tick: number) => {
    const real = new Date(epoch + tick * 1000), d = dateAt(tick);
    assert.deepEqual(
      [d.year, d.month, d.day, d.hour, d.minute, d.second, d.weekday],
      [real.getUTCFullYear(), real.getUTCMonth() + 1, real.getUTCDate(), real.getUTCHours(), real.getUTCMinutes(),
        real.getUTCSeconds(), real.getUTCDay()], `tick ${tick}`);
    assert.equal(tickOf(d), tick, `tickOf round trip at ${tick}`);
  };
  // every hour for five years (covers 1884's leap day's absence, 1888's leap day), then far ahead past 1900
  for (let t = 0; t < 5 * 366 * DAY; t += HOUR + 61) check(t);
  for (let t = 0; t < 40 * 366 * DAY; t += 7 * DAY + 12345) check(t);
  for (const t of [0, 1, DAY - 1, DAY, 18 * HOUR - 1, 18 * HOUR]) check(t);
  assert.throws(() => dateAt(-1));
  assert.throws(() => dateAt(0.5));
});

test('dates are written the way a newspaper would', () => {
  assert.equal(formatDate(0), 'Tuesday, April 1, 1884, 6:00 AM');
  assert.equal(formatDate(18 * HOUR), 'Wednesday, April 2, 1884, 12:00 AM');
  assert.equal(formatDate(6 * HOUR + 5 * MINUTE), 'Tuesday, April 1, 1884, 12:05 PM');
  const d = dateAt(275 * DAY);
  assert.equal(formatDate(275 * DAY), `${WEEKDAYS[d.weekday]}, ${MONTHS[d.month - 1]} ${d.day}, ${d.year}, 6:00 AM`);
});

test('the scheduler hands events back in time order, first come first served', () => {
  const s = createScheduler();
  const ids = [s.schedule(50, 'b', 1), s.schedule(10, 'a', 2), s.schedule(50, 'c', 3), s.schedule(10, 'd', 4),
    s.schedule(30, 'e', 5)];
  assert.equal(new Set(ids).size, 5);
  assert.equal(s.size, 5);
  assert.equal(s.nextAt(), 10);
  assert.equal(s.take(9), undefined, 'nothing is due before its time');
  const order: string[] = [];
  for (let e = s.take(50); e; e = s.take(50)) order.push(`${e.at}${e.type}`);
  assert.deepEqual(order, ['10a', '10d', '30e', '50b', '50c']);
  assert.equal(s.size, 0);
  assert.equal(s.nextAt(), undefined);
});

test('the scheduler keeps its order under ten thousand mixed additions and cancellations', () => {
  const s = createScheduler();
  let x = 12345;
  const r = () => (x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296;
  const live = new Map<number, { at: number; id: number }>();
  for (let i = 0; i < 10_000; i++) {
    const at = Math.floor(r() * 500);
    const id = s.schedule(at, 't', i);
    live.set(id, { at, id });
    if (r() < 0.3) {
      const victim = [...live.keys()][Math.floor(r() * live.size)]!;
      assert.equal(s.cancel(victim), true);
      assert.equal(s.cancel(victim), false, 'a cancelled event cannot be cancelled twice');
      live.delete(victim);
    }
  }
  assert.equal(s.size, live.size);
  const expected = [...live.values()].sort((a, b) => a.at - b.at || a.id - b.id).map((e) => e.id);
  assert.deepEqual(s.pending().map((e) => e.id), expected, 'pending() lists what is left, in order');
  const got: number[] = [];
  for (let e = s.take(Infinity); e; e = s.take(Infinity)) got.push(e.id);
  assert.deepEqual(got, expected);
});

test('the event log only ever grows, and cannot be altered', () => {
  const log = createLog();
  const data = { who: 'Ada', items: [1, 2] };
  const first = log.append(5, 'met', data);
  data.who = 'changed';
  data.items.push(3);
  assert.deepEqual(first, { seq: 0, tick: 5, type: 'met', data: { who: 'Ada', items: [1, 2] } });
  assert.equal(log.append(5, 'left', null).seq, 1);
  assert.equal(log.length, 2);
  assert.throws(() => log.append(4, 'early', null), 'the log never goes back in time');
  assert.throws(() => { (first as { type: string }).type = 'x'; });
  assert.throws(() => { (first.data as { who: string }).who = 'x'; });
  assert.throws(() => { (first.data as { items: number[] }).items.push(9); });
  assert.throws(() => { (log.entries as unknown[]).pop(); });
  assert.throws(() => { (log.entries as unknown[]).length = 0; });
  assert.equal(log.entries.length, 2);
  assert.equal(log.at(0), first);
  for (const key of Object.keys(log)) assert.doesNotMatch(key, /remove|delete|clear|set|pop|splice/i);
  assert.throws(() => log.append(6, 'bad', { f: () => 1 }), 'only plain data may be logged');
});

test('the log fingerprint follows its contents', () => {
  const build = (types: string[]) => { const l = createLog(); types.forEach((t, i) => l.append(i, t, { i })); return l.hash(); };
  assert.equal(build(['a', 'b', 'c']), build(['a', 'b', 'c']));
  assert.notEqual(build(['a', 'b', 'c']), build(['a', 'c', 'b']));
  assert.notEqual(build(['a', 'b']), build(['a', 'b', 'c']));
  const l = createLog();
  const empty = l.hash();
  l.append(0, 'a', 1);
  assert.notEqual(l.hash(), empty);
});

/** A small busy world: handlers that draw from streams, record what they do and schedule more. */
function busy(seed: number): World {
  const w = createWorld(seed);
  const trade = w.stream('test.trade'), herd = w.stream('test.herd');
  w.on('test.wagon', (world, data) => {
    const load = trade.int(40);
    world.record('test.arrived', { wagon: data, load });
    world.after(60 + trade.int(4 * HOUR), 'test.wagon', data);
    if (trade.chance(0.2)) world.after(0, 'test.gossip', { about: data });
  });
  w.on('test.gossip', (world, data) => world.record('test.heard', data));
  w.system('test.herd', (world) => {
    if (world.tick % 600 === 0 && herd.chance(0.5)) world.record('test.strayed', { head: herd.int(12) + 1 });
  });
  for (let i = 0; i < 5; i++) w.after(1 + trade.int(HOUR), 'test.wagon', i);
  return w;
}

test('a world keeps a new-day entry for every midnight, stamped with the date', () => {
  const w = createWorld(9);
  assert.equal(w.log.at(0)!.type, 'world.created');
  assert.deepEqual(w.log.at(0)!.data, { seed: 9 });
  advance(w, 10 * DAY);
  const days = w.log.entries.filter((e) => e.type === 'clock.day');
  assert.equal(days.length, 10);
  assert.deepEqual(days[0], { seq: 1, tick: 18 * HOUR, type: 'clock.day', data: { year: 1884, month: 4, day: 2, weekday: 3 } });
  for (const d of days) {
    const date = dateAt(d.tick);
    assert.deepEqual([date.hour, date.minute, date.second], [0, 0, 0]);
  }
  assert.deepEqual(days[9]!.data, { year: 1884, month: 4, day: 11, weekday: 5 });
});

test('events fire on their tick, in order, and same-tick follow-ups fire in the same step', () => {
  const w = createWorld(1);
  const fired: string[] = [];
  w.on('x', (world, data) => {
    fired.push(`${world.tick}:${data}`);
    if (data === 'first') world.after(0, 'x', 'follow-up');
  });
  w.at(5, 'x', 'second');
  w.at(3, 'x', 'first');
  w.at(5, 'x', 'third');
  const dropped = w.at(4, 'x', 'cancelled');
  assert.equal(w.cancel(dropped), true);
  advance(w, 2);
  assert.deepEqual(fired, []);
  advance(w, 10);
  assert.deepEqual(fired, ['3:first', '3:follow-up', '5:second', '5:third']);
  assert.throws(() => w.at(w.tick, 'x', 'now'), 'the present tick has already been played');
  assert.throws(() => w.at(1, 'x', 'past'));
  assert.throws(() => w.on('x', () => {}), 'one handler per event type');
  w.at(w.tick + 1, 'nobody-listens', 1);
  assert.throws(() => step(w), /nobody-listens/);
});

test('systems run every step in the order they were added', () => {
  const w = createWorld(1);
  const order: string[] = [];
  w.system('second-added-first?', () => order.push('a'));
  w.system('b', () => order.push('b'));
  assert.throws(() => w.system('b', () => {}));
  advance(w, 3);
  assert.deepEqual(order, ['a', 'b', 'a', 'b', 'a', 'b']);
});

test('the same seed replays to the same world hash, step for step', () => {
  const a = busy(77), b = busy(77);
  assert.match(worldHash(a), /^[0-9a-f]{32}$/);
  for (let day = 0; day < 20; day++) {
    advance(a, DAY);
    // b gets there in uneven strides: the hash must not depend on how the steps were grouped
    for (let left = DAY; left > 0;) { const n = Math.min(left, 1 + ((day * 7919 + left) % 5000)); advance(b, n); left -= n; }
    assert.equal(worldHash(a), worldHash(b), `day ${day}`);
  }
  assert.ok(a.log.length > 300, `only ${a.log.length} entries`);
  assert.deepEqual(a.log.entries, b.log.entries);
});

test('the world hash is a fingerprint of everything: seed, time, log, schedule and streams', () => {
  const hashes = new Set<string>();
  for (let seed = 0; seed < 500; seed++) hashes.add(worldHash(createWorld(seed)));
  assert.equal(hashes.size, 500, 'fresh worlds with different seeds differ');
  const ran = new Set<string>();
  for (let seed = 0; seed < 50; seed++) { const w = busy(seed); advance(w, DAY); ran.add(worldHash(w)); }
  assert.equal(ran.size, 50, 'run worlds with different seeds differ');

  const base = () => { const w = busy(5); advance(w, HOUR); return w; };
  const h0 = worldHash(base());
  assert.equal(worldHash(base()), h0);
  const changed: Array<[string, (w: World) => void]> = [
    ['time', (w) => advance(w, 1)],
    ['log', (w) => w.record('test.note', 1)],
    ['schedule', (w) => w.after(DAY, 'test.gossip', 1)],
    ['a cancelled event', (w) => w.cancel(w.scheduler.pending()[0]!.id)],
    ['a stream draw', (w) => w.stream('test.trade').next()],
    ['a new stream', (w) => w.stream('test.fresh').next()],
  ];
  for (const [what, change] of changed) {
    const w = base();
    change(w);
    assert.notEqual(worldHash(w), h0, `${what} must change the hash`);
  }
  // reading does not change it
  const w = base();
  w.stream('test.trade'); w.scheduler.pending(); w.log.hash(); dateAt(w.tick);
  assert.equal(worldHash(w), h0);
  assert.equal(worldHash(w), h0);
});
