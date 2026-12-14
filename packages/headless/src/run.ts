// `run.ts [seed] [days]` builds and runs a world with no graphics and prints its hash and the time
// taken. The seed is a whole number or any text; days defaults to 30.
import { seedFrom } from '@dustline/world';
import { runWorld } from './world-run.ts';

const [seedText = '1884', daysText = '30'] = process.argv.slice(2);
const days = Number(daysText);
if (!/^\d+$/.test(daysText) || days > 36600) {
  console.error(`days must be a whole number from 0 to 36600, not '${daysText}'`);
  process.exit(1);
}
const seed = seedFrom(seedText);
const started = performance.now();
const r = runWorld(seed, days);
const took = performance.now() - started;
console.log(`seed    ${seed}${String(seed) === seedText ? '' : ` (${seedText})`}`);
console.log(`ran     ${r.days} days, ${r.ticks} steps`);
console.log(`date    ${r.date}`);
console.log(`events  ${r.events}`);
console.log(`hash    ${r.hash}`);
console.log(`took    ${took.toFixed(1)} ms`);
