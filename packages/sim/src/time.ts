// The fixed time step and the calendar. Time is a whole number of ticks, so it never drifts.

/** One tick of the simulation is one second of world time. */
export const TICK_SECONDS = 1;
export const MINUTE = 60;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** The moment of tick 0: six in the morning on Tuesday, April 1, 1884. */
export const START = Object.freeze({ year: 1884, month: 4, day: 1, hour: 6, minute: 0, second: 0 });

export interface DateTime {
  year: number;
  /** 1 to 12. */
  month: number;
  /** 1 to 31. */
  day: number;
  /** 0 to 23. */
  hour: number;
  minute: number;
  second: number;
}
export interface CalendarDate extends DateTime {
  /** 0 is Sunday. */
  weekday: number;
}

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
  'October', 'November', 'December'];
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Days from January 1, 1970 to a date in the ordinary (Gregorian) calendar. */
function dayNumber(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}

const START_SECONDS = dayNumber(START.year, START.month, START.day) * DAY + START.hour * HOUR;

/** The date and time of a tick. */
export function dateAt(tick: number): CalendarDate {
  if (!Number.isInteger(tick) || tick < 0) throw new Error(`dateAt(${tick}): a tick is a whole number from 0 up`);
  const seconds = START_SECONDS + tick * TICK_SECONDS;
  const days = Math.floor(seconds / DAY), rest = seconds - days * DAY;
  const z = days + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const month = mp < 10 ? mp + 3 : mp - 9;
  return {
    year: yoe + era * 400 + (month <= 2 ? 1 : 0),
    month,
    day: doy - Math.floor((153 * mp + 2) / 5) + 1,
    hour: Math.floor(rest / HOUR),
    minute: Math.floor((rest % HOUR) / MINUTE),
    second: rest % MINUTE,
    weekday: (((days + 4) % 7) + 7) % 7,
  };
}

/** The tick of a date and time. */
export function tickOf(d: DateTime): number {
  return (dayNumber(d.year, d.month, d.day) * DAY + d.hour * HOUR + d.minute * MINUTE + d.second - START_SECONDS) / TICK_SECONDS;
}

/** A tick written out, as in "Tuesday, April 1, 1884, 6:00 AM". */
export function formatDate(tick: number): string {
  const d = dateAt(tick);
  const time = `${d.hour % 12 || 12}:${String(d.minute).padStart(2, '0')} ${d.hour < 12 ? 'AM' : 'PM'}`;
  return `${WEEKDAY_NAMES[d.weekday]}, ${MONTH_NAMES[d.month - 1]} ${d.day}, ${d.year}, ${time}`;
}
