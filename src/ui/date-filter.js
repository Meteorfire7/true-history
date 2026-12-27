/** Jump to a day or show a range of days. */
import { $ } from '../core/dom.js';
import { timeRange } from '../core/dates.js';

/** @param {() => void} onChange */
export function createDateFilter(onChange) {
  const bar = $('datebar');
  const from = $('dateFrom');
  const to = $('dateTo');

  const clear = () => {
    from.value = to.value = '';
    bar.hidden = true;
    $('dateButton').ariaExpanded = 'false';
  };
  $('dateButton').addEventListener('click', () => {
    if (bar.hidden) {
      bar.hidden = false;
      $('dateButton').ariaExpanded = 'true';
      from.focus();
    } else {
      const had = from.value || to.value;
      clear();
      if (had) onChange();
    }
  });
  for (const input of [from, to]) input.addEventListener('change', onChange);
  $('dateClear').addEventListener('click', () => { clear(); onChange(); });

  return {
    clear,
    get range() { return timeRange(from.value, to.value); },
  };
}
