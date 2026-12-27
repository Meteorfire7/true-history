/** Dates and times in the chosen language. */
import { dayStart, daysAgo } from '../core/dates.js';
import { monthStart } from '../history/bands.js';
import { locale, t } from '../i18n/i18n.js';

export const clock = time => new Date(time).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

export function dayLabel(key) {
  const text = dayStart(key).toLocaleDateString(locale,
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const age = daysAgo(key, Date.now());
  if (age === 0) return `${t('today')} - ${text}`;
  if (age === 1) return `${t('yesterday')} - ${text}`;
  return text;
}

export const monthLabel = key =>
  monthStart(key).toLocaleDateString(locale, { month: 'long', year: 'numeric' });

/** ["18:20"], or ["17:02 - 18:20", "3 times"] for merged visits: one string per line. */
export function whenLines({ times }) {
  const last = clock(times[0]);
  if (times.length === 1) return [last];
  const first = clock(times[times.length - 1]);
  return [first === last ? last : `${first} - ${last}`, t('times', { n: times.length })];
}

/** "in 31 hours", "tra 31 ore"... */
export function relativeFuture(time) {
  const minutes = Math.max(1, Math.round((time - Date.now()) / 60_000));
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'always' });
  return minutes < 60 ? format.format(minutes, 'minute') : format.format(Math.round(minutes / 60), 'hour');
}
