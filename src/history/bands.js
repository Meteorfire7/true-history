/**
 * Day compression: decides what is open, previewed, folded or grouped by month.
 * Order is always strict time order. No browser APIs.
 */
import { daysAgo, dayStart, HOUR } from '../core/dates.js';

/** Visits this recent stay visible even right after midnight. */
const RECENT = 6 * HOUR;

/** Built-in levels. "custom" takes the same numbers from the settings. */
export const PRESETS = {
  all: { fullDays: Infinity, previewDays: 0, previewRows: 0, monthAfter: Infinity },
  gradual: { fullDays: 1, previewDays: 1, previewRows: 8, monthAfter: 30 },
  compact: { fullDays: 1, previewDays: 0, previewRows: 0, monthAfter: 7 },
};

export function levelsOf(settings) {
  if (settings.listPreset !== 'custom') return PRESETS[settings.listPreset];
  const { fullDays, previewDays, previewRows, monthAfter } = settings;
  return { fullDays, previewDays, previewRows, monthAfter };
}

/**
 * @typedef {import('./visit-index.js').Entry} Entry
 * @typedef {{ type: 'day', day: string, count: number, open: boolean,
 *   entries: Entry[], more: number }} DayBlock
 * @typedef {{ type: 'month', month: string, count: number, open: boolean,
 *   days: DayBlock[] }} MonthBlock
 */

/**
 * @param {object} options
 * @param {{ day: string, entries: Entry[] }[]} options.days newest first
 * @param {ReturnType<typeof levelsOf>} options.levels
 * @param {Map<string, boolean>} options.toggled headers the user opened or closed
 * @param {number} options.now
 * @param {number} options.budget rows to draw before waiting for a scroll
 * @returns {{ blocks: (DayBlock | MonthBlock)[], truncated: boolean }}
 */
export function planView({ days, levels, toggled, now, budget }) {
  const blocks = [];
  let left = budget;
  let truncated = false;

  const dayBlock = ({ day, entries }) => {
    const age = daysAgo(day, now);
    const recent = entries.filter(entry => entry.time >= now - RECENT).length;
    let visible = 0;
    if (age < levels.fullDays) visible = entries.length;
    else if (age < levels.fullDays + levels.previewDays) visible = Math.max(levels.previewRows, recent);
    else visible = recent;

    const choice = toggled.get(day);
    if (choice !== undefined) visible = choice ? entries.length : 0;
    visible = Math.min(visible, entries.length);

    const drawn = Math.min(visible, left);
    left -= drawn;
    if (drawn < visible) truncated = true;
    return {
      type: /** @type {const} */ ('day'),
      day,
      count: entries.length,
      open: visible > 0,
      entries: entries.slice(0, drawn),
      more: visible > 0 ? entries.length - visible : 0,
    };
  };

  for (const day of days) {
    if (truncated) break;
    if (daysAgo(day.day, now) < levels.monthAfter) {
      blocks.push(dayBlock(day));
      continue;
    }
    const month = day.day.slice(0, 7);
    let group = blocks[blocks.length - 1];
    if (group?.type !== 'month' || group.month !== month) {
      group = { type: 'month', month, count: 0, open: toggled.get(month) ?? false, days: [] };
      blocks.push(group);
    }
    group.count += day.entries.length;
    if (group.open) group.days.push(dayBlock(day));
  }
  return { blocks, truncated };
}

/** @param {string} month YYYY-MM */
export const monthStart = month => dayStart(`${month}-01`);
