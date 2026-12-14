// Events waiting for their tick. They come out in time order; events for the same tick come out
// in the order they were scheduled.

export interface Scheduled {
  /** Given out in order, so it also says which of two events was scheduled first. */
  readonly id: number;
  /** The tick the event is for. */
  readonly at: number;
  readonly type: string;
  readonly data: unknown;
}

export interface Scheduler {
  schedule(at: number, type: string, data: unknown): number;
  /** Drops a waiting event. False if it has already come out or been cancelled. */
  cancel(id: number): boolean;
  /** Takes out the earliest event if it is for `upTo` or earlier. */
  take(upTo: number): Scheduled | undefined;
  /** The tick of the earliest waiting event. */
  nextAt(): number | undefined;
  /** Everything waiting, in the order it will come out. */
  pending(): Scheduled[];
  readonly size: number;
}

const before = (a: Scheduled, b: Scheduled) => a.at < b.at || (a.at === b.at && a.id < b.id);

export function createScheduler(): Scheduler {
  const heap: Scheduled[] = [];
  const waiting = new Set<number>();
  let nextId = 0;

  const pop = () => {
    const last = heap.pop()!;
    if (heap.length === 0) return;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let m = l;
      if (l >= heap.length) break;
      if (r < heap.length && before(heap[r]!, heap[l]!)) m = r;
      if (!before(heap[m]!, last)) break;
      heap[i] = heap[m]!;
      i = m;
    }
    heap[i] = last;
  };
  /** The earliest event still waiting; cancelled ones in front of it are thrown away. */
  const top = () => {
    while (heap.length && !waiting.has(heap[0]!.id)) pop();
    return heap[0];
  };

  return {
    schedule(at, type, data) {
      if (Number.isNaN(at)) throw new Error('schedule: the tick is not a number');
      const e: Scheduled = { id: nextId++, at, type, data };
      let i = heap.length;
      heap.push(e);
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (!before(e, heap[p]!)) break;
        heap[i] = heap[p]!;
        i = p;
      }
      heap[i] = e;
      waiting.add(e.id);
      return e.id;
    },
    cancel: (id) => waiting.delete(id),
    take(upTo) {
      const e = top();
      if (!e || e.at > upTo) return undefined;
      pop();
      waiting.delete(e.id);
      return e;
    },
    nextAt: () => top()?.at,
    pending: () => heap.filter((e) => waiting.has(e.id)).sort((a, b) => (before(a, b) ? -1 : 1)),
    get size() { return waiting.size; },
  };
}
