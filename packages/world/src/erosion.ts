// Water wearing the land away, on a square grid. Rain is routed downhill to the grid's edge,
// and every cell is cut down towards the cell it drains to, faster where more water passes.

export interface Flow {
  /** The cell each cell drains to; an edge cell drains to itself. */
  receiver: Int32Array;
  /** Every cell, lowest first along the routing surface; a cell always comes after its receiver. */
  order: Int32Array;
  /** The number of cells draining through each cell, itself included. */
  area: Float64Array;
}

const RISE = 1e-3; // the least climb, in metres per cell, given to flat or sunken ground so that it drains

/** Routes water over an n x n grid of heights. Hollows are treated as filled to their rim. */
export function route(h: Float64Array, n: number): Flow {
  const total = n * n;
  const filled = new Float64Array(total), seen = new Uint8Array(total);
  const order = new Int32Array(total), receiver = new Int32Array(total), area = new Float64Array(total).fill(1);
  // a heap of cells, lowest first; equal heights come out in cell order
  const heap = new Int32Array(total);
  let size = 0, done = 0;
  const less = (a: number, b: number) => filled[a]! < filled[b]! || (filled[a] === filled[b] && a < b);
  const push = (c: number) => {
    let i = size++;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!less(c, heap[p]!)) break;
      heap[i] = heap[p]!;
      i = p;
    }
    heap[i] = c;
  };
  const pop = () => {
    const first = heap[0]!, last = heap[--size]!;
    let i = 0;
    for (;;) {
      let m = 2 * i + 1;
      if (m >= size) break;
      if (m + 1 < size && less(heap[m + 1]!, heap[m]!)) m++;
      if (!less(heap[m]!, last)) break;
      heap[i] = heap[m]!;
      i = m;
    }
    heap[i] = last;
    return first;
  };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      if (i === 0 || j === 0 || i === n - 1 || j === n - 1) {
        const c = j * n + i;
        filled[c] = h[c]!, seen[c] = 1, receiver[c] = c;
        push(c);
      }
  while (size) {
    const c = pop(), ci = c % n, cj = (c - ci) / n;
    order[done++] = c;
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const i = ci + di, j = cj + dj;
        if (i < 0 || j < 0 || i >= n || j >= n) continue;
        const nb = j * n + i;
        if (seen[nb]) continue;
        seen[nb] = 1;
        filled[nb] = Math.max(h[nb]!, filled[c]! + RISE);
        push(nb);
      }
  }
  // each inner cell drains down its steepest side
  for (let cj = 1; cj < n - 1; cj++)
    for (let ci = 1; ci < n - 1; ci++) {
      const c = cj * n + ci;
      let best = c, steepest = 0;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const nb = c + dj * n + di;
          const drop = (filled[c]! - filled[nb]!) * (di && dj ? 0.7071067811865476 : 1);
          if (drop > steepest) steepest = drop, best = nb;
        }
      receiver[c] = best;
    }
  for (let k = total - 1; k >= 0; k--) {
    const c = order[k]!, r = receiver[c]!;
    if (r !== c) area[r]! += area[c]!;
  }
  return { receiver, order, area };
}

/**
 * Wears the grid down in place, `rounds` times. `strength` says, per cell, how easily the ground
 * is cut by running water; `creep` says, 0 to 1, how readily loose ground slumps and rounds off.
 * Edge cells never change: they are where water leaves.
 */
export function erode(h: Float64Array, n: number, strength: Float64Array, creep: Float64Array, rounds: number): void {
  const before = new Float64Array(n * n);
  for (let round = 0; round < rounds; round++) {
    before.set(h);
    for (let j = 1; j < n - 1; j++)
      for (let i = 1; i < n - 1; i++) {
        const c = j * n + i;
        const around = (before[c - 1]! + before[c + 1]! + before[c - n]! + before[c + n]!) / 4;
        h[c] = before[c]! + (around - before[c]!) * 0.5 * creep[c]!;
      }
    const { receiver, order, area } = route(h, n);
    for (let k = 0; k < order.length; k++) {
      const c = order[k]!, r = receiver[c]!;
      if (r === c || h[c]! <= h[r]!) continue;
      const diagonal = (c - r) % n !== 0 && Math.abs(c - r) !== 1;
      const f = (strength[c]! * Math.sqrt(area[c]!)) / (diagonal ? 1.4142135623730951 : 1);
      h[c] = (h[c]! + f * h[r]!) / (1 + f);
    }
  }
}
