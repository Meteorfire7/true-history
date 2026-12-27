/** Jump to a day or show a range of days. */
import { $ } from '../core/dom.js';
import { dayStart, timeRange } from '../core/dates.js';
import { locale, t } from '../i18n/i18n.js';
import { createCalendar } from './calendar.js';

/** @param {() => void} onChange */
export function createDateFilter(onChange) {
  const bar = $('datebar');
  const fields = { from: $('dateFrom'), to: $('dateTo') };
  const values = { from: '', to: '' };
  /** Which field the calendar is filling. */
  let editing = '';

  const calendar = createCalendar({
    pick(key) {
      const field = editing;
      values[field] = key;
      close();
      fields[field].focus();
      onChange();
    },
    cancel() {
      const field = editing;
      close();
      fields[field].focus();
    },
  });

  function show() {
    const short = new Intl.DateTimeFormat(locale, { calendar: 'gregory', day: 'numeric', month: 'short' });
    for (const [name, field] of Object.entries(fields)) {
      field.textContent = values[name] ? short.format(dayStart(values[name])) : '–';
      field.ariaLabel = `${t(name)}: ${values[name] ? field.textContent : ''}`;
    }
  }

  function close() {
    calendar.close();
    for (const field of Object.values(fields)) field.ariaExpanded = 'false';
    editing = '';
    show();
  }

  function open(name) {
    if (editing === name) { close(); return; }
    close();
    editing = name;
    fields[name].ariaExpanded = 'true';
    calendar.open(values[name] || values.from || values.to, values);
  }

  const clear = () => {
    values.from = values.to = '';
    close();
    bar.hidden = true;
    $('dateButton').ariaExpanded = 'false';
  };
  $('dateButton').addEventListener('click', () => {
    if (bar.hidden) {
      bar.hidden = false;
      $('dateButton').ariaExpanded = 'true';
      show();
      open('from');
    } else {
      const had = values.from || values.to;
      clear();
      if (had) onChange();
    }
  });
  for (const [name, field] of Object.entries(fields)) field.addEventListener('click', () => open(name));
  $('dateClear').addEventListener('click', () => { clear(); onChange(); });
  // A click anywhere else puts the calendar away.
  document.addEventListener('pointerdown', event => {
    if (editing && event.target instanceof Element && !event.target.closest('#datebar, #calendar, #dateButton')) close();
  });

  return {
    clear,
    /** Redraws the texts, e.g. after a language change. */
    refresh: close,
    get range() { return timeRange(values.from, values.to); },
  };
}
