// The record of what happened. Entries can be added and read, never changed or removed.
import { frozenCopy, hasher } from '@dustline/world';

export interface LogEntry {
  /** Position in the log, from 0. */
  readonly seq: number;
  readonly tick: number;
  readonly type: string;
  readonly data: unknown;
}

export interface EventLog {
  /** Adds an entry holding a frozen copy of `data`, which must be plain data. */
  append(tick: number, type: string, data: unknown): LogEntry;
  at(seq: number): LogEntry | undefined;
  /** A fingerprint of every entry so far. */
  hash(): string;
  readonly length: number;
  /** A read-only view of every entry. */
  readonly entries: readonly LogEntry[];
}

export function createLog(): EventLog {
  const list: LogEntry[] = [];
  const running = hasher();
  const refuse = () => { throw new TypeError('the event log cannot be altered'); };
  const view = new Proxy(list, { set: refuse, deleteProperty: refuse, defineProperty: refuse, setPrototypeOf: refuse });
  return {
    append(tick, type, data) {
      const last = list[list.length - 1];
      if (last && tick < last.tick) throw new Error(`log: tick ${tick} is before the last entry (${last.tick})`);
      const entry: LogEntry = Object.freeze({ seq: list.length, tick, type, data: frozenCopy(data) });
      running.num(tick).str(type).value(entry.data);
      list.push(entry);
      return entry;
    },
    at: (seq) => list[seq],
    hash: () => running.digest(),
    get length() { return list.length; },
    get entries() { return view; },
  };
}
