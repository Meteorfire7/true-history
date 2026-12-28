/**
 * A month grid for picking one day, in the panel's language and colors.
 * Keys: arrows move by day and week, Page Up and Down by month, Home and End
 * to the ends of the week, Esc closes.
 */
import { $, el, icon } from '../core/dom.js';
import { dayKey, dayStart } from '../core/dates.js';
import { locale, t } from '../i18n/i18n.js';
import { motionLevel } from './motion.js';

/** 0 = Sunday. Weeks start where the reader's region starts them. */
function firstWeekday() {
  const region = /** @type {any} */ (new Intl.Locale(locale));
  const info = region.getWeekInfo?.() ?? region.weekInfo;
  return (info?.firstDay ?? 1) % 7;
}

const format = options => new Intl.DateTimeFormat(locale, { calendar: 'gregory', ...options });
const shift = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Same day of another month, clamped to its length: 31 January -> 28 February. */
function shiftMonth(date, months) {
  const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), last));
}

/**
 * @param {object} options
 * @param {(key: string) => void} options.pick
 * @param {() => void} options.cancel
 */
export function createCalendar({ pick, cancel }) {
  const root = $('calendar');
  const title = el('b', { ariaLive: 'polite' });
  const previous = el('button', { type: 'button', className: 'btn' }, icon('back'));
  const next = el('button', { type: 'button', className: 'btn' }, icon('next'));
  const grid = el('div', { className: 'days', role: 'grid' });
  root.append(el('div', { className: 'month-bar' }, previous, title, next), grid);

  /** The focused day, and the two chosen days to highlight. */
  let focus = new Date();
  let chosen = { from: '', to: '' };

  /** Nothing has been visited in the future. */
  const today = () => dayStart(dayKey(Date.now()));
  const move = (date, takeFocus = true) => {
    focus = date > today() ? today() : date;
    draw();
    if (takeFocus) grid.querySelector('[tabindex="0"]')?.focus();
  };

  function cell(date, start, end) {
    const key = dayKey(date);
    const button = el('button', {
      type: 'button',
      textContent: new Intl.NumberFormat(locale).format(date.getDate()),
      ariaLabel: format({ dateStyle: 'full' }).format(date),
      disabled: date > today(),
      tabIndex: key === dayKey(focus) ? 0 : -1,
    });
    button.dataset.day = key;
    if (key === dayKey(today())) button.ariaCurrent = 'date';
    if (key === start || key === end) button.ariaPressed = 'true';
    else if (key > start && key < end) button.classList.add('between');
    button.addEventListener('click', () => pick(key));
    return button;
  }

  function draw() {
    const year = focus.getFullYear();
    const month = focus.getMonth();
    const first = new Date(year, month, 1);
    const offset = (first.getDay() - firstWeekday() + 7) % 7;
    const length = new Date(year, month + 1, 0).getDate();
    const [start, end] = [chosen.from || chosen.to, chosen.to || chosen.from].sort();

    title.textContent = format({ month: 'long', year: 'numeric' }).format(first);
    previous.title = previous.ariaLabel = t('prevMonth');
    next.title = next.ariaLabel = t('nextMonth');
    next.disabled = shiftMonth(first, 1) > today();
    const names = Array.from({ length: 7 }, (_, i) => {
      const date = shift(first, i - offset);
      return el('span', { textContent: format({ weekday: 'narrow' }).format(date), title: format({ weekday: 'long' }).format(date) });
    });
    const blanks = Array.from({ length: offset }, () => el('span'));
    const days = Array.from({ length }, (_, i) => cell(new Date(year, month, i + 1), start, end));
    grid.replaceChildren(...names, ...blanks, ...days);
  }

  /** Changes month, sliding the days in from the side they come from. */
  function turn(months) {
    move(shiftMonth(focus, months), false);
    const level = motionLevel();
    if (level === 'off') return;
    const side = months * (document.documentElement.dir === 'rtl' ? -1 : 1);
    const from = level === 'full' ? { opacity: 0, translate: `${side * 2}rem 0` } : { opacity: 0 };
    grid.animate([from, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
  }
  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));

  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      cancel();
      return;
    }
    if (!event.target.dataset?.day) return;
    const side = document.documentElement.dir === 'rtl' ? -1 : 1;
    const weekday = (focus.getDay() - firstWeekday() + 7) % 7;
    const to = {
      ArrowLeft: () => shift(focus, -side),
      ArrowRight: () => shift(focus, side),
      ArrowUp: () => shift(focus, -7),
      ArrowDown: () => shift(focus, 7),
      Home: () => shift(focus, -weekday),
      End: () => shift(focus, 6 - weekday),
      PageUp: () => shiftMonth(focus, -1),
      PageDown: () => shiftMonth(focus, 1),
    }[event.key];
    if (!to) return;
    event.preventDefault();
    move(to());
  });

  return {
    get isOpen() { return !root.hidden; },
    /** @param {string} current day to start on, may be empty @param {{ from: string, to: string }} range */
    open(current, range) {
      chosen = { ...range };
      root.hidden = false;
      move(current ? dayStart(current) : today());
    },
    close() { root.hidden = true; },
  };
}
