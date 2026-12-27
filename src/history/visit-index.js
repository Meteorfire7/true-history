/** In-memory visits grouped by day. No browser APIs, so it is easy to test. */
import { dayKey } from '../core/dates.js';

/**
 * @typedef {{ url: string, title: string, time: number }} Visit
 * @typedef {{ key: string, url: string, title: string, time: number, times: number[] }} Entry
 *   One row of the list. `time` is the newest of `times`.
 */

/** @param {{ url: string, time: number }} visit */
export const visitId = visit => `${visit.time} ${visit.url}`;

export class VisitIndex {
  /** @type {Map<string, Map<string, Visit>>} day key -> visit id -> visit */
  #days = new Map();
  /** Deleted ids, so that a slow read cannot bring a deleted visit back. */
  #removed = new Set();
  /** Rows of a day, kept until that day or the options change. */
  #rows = new Map();

  clear() {
    this.#rows.clear();
    this.#days.clear();
    this.#removed.clear();
  }

  /** @param {Visit[]} visits */
  add(visits) {
    for (const visit of visits) {
      const id = visitId(visit);
      if (this.#removed.has(id)) continue;
      const key = dayKey(visit.time);
      let day = this.#days.get(key);
      if (!day) this.#days.set(key, day = new Map());
      day.set(id, visit);
      this.#rows.delete(key);
    }
  }

  /** @param {{ url: string, time: number }[]} visits */
  remove(visits) {
    for (const visit of visits) {
      const id = visitId(visit);
      this.#removed.add(id);
      const key = dayKey(visit.time);
      const day = this.#days.get(key);
      if (day?.delete(id)) this.#rows.delete(key);
      if (day && !day.size) this.#days.delete(key);
    }
  }

  /** @param {string[]} urls addresses Chrome has removed completely */
  removeUrls(urls) {
    const gone = new Set(urls);
    for (const day of this.#days.values()) {
      this.remove([...day.values()].filter(visit => gone.has(visit.url)));
    }
  }

  /**
   * Rows of every day, newest first. Days left empty by `hidden` are skipped.
   * @param {{ merge: boolean, hidden: Set<string> }} options
   * @returns {{ day: string, entries: Entry[] }[]}
   */
  days({ merge, hidden }) {
    const result = [];
    for (const day of [...this.#days.keys()].sort().reverse()) {
      let cached = this.#rows.get(day);
      if (!cached || cached.merge !== merge || cached.hidden !== hidden) {
        const visits = [...this.#days.get(day).values()]
          .filter(visit => !hidden.has(visitId(visit)))
          .sort((a, b) => b.time - a.time);
        cached = { merge, hidden, entries: toEntries(day, visits, merge) };
        this.#rows.set(day, cached);
      }
      if (cached.entries.length) result.push({ day, entries: cached.entries });
    }
    return result;
  }
}

/** @param {string} day @param {Visit[]} visits newest first @param {boolean} merge */
function toEntries(day, visits, merge) {
  /** @type {Map<string, Entry>} */
  const rows = new Map();
  for (const { url, title, time } of visits) {
    const key = merge ? `${day} ${url}` : visitId({ url, time });
    const row = rows.get(key);
    if (row) row.times.push(time);
    else rows.set(key, { key, url, title, time, times: [time] });
  }
  return [...rows.values()];
}
