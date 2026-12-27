/** Calendar helpers. A "day key" is a local date written as YYYY-MM-DD. */

export const HOUR = 3_600_000;

/** @param {number | Date} time @returns {string} */
export function dayKey(time) {
  const date = new Date(time);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** @param {string} key @returns {Date} local midnight of that day */
export function dayStart(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Whole calendar days between a day and now. Rounding absorbs the 23 and 25
 * hour days around daylight saving changes.
 * @param {string} key @param {number} now
 */
export function daysAgo(key, now) {
  return Math.round((dayStart(dayKey(now)).getTime() - dayStart(key).getTime()) / (24 * HOUR));
}

/**
 * Turns two date inputs into a time range. One filled field means one day,
 * and swapped dates are put back in order.
 * @param {string} from @param {string} to
 * @returns {{ start: number, end: number } | null}
 */
export function timeRange(from, to) {
  const keys = [from || to, to || from].filter(Boolean).sort();
  if (!keys.length) return null;
  const end = dayStart(keys[1]);
  end.setDate(end.getDate() + 1);
  return { start: dayStart(keys[0]).getTime(), end: end.getTime() };
}
