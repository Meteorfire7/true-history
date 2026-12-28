/** The colors the user kept, shown inside the color picker. */
import { $, el, icon } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { SAVED_MAX } from '../settings/schema.js';
import { confirmAction } from './confirm.js';
import { motionLevel } from './motion.js';

/** @param {string} value "#rrggbb" or "#rrggbb,#rrggbb" @returns {string} a CSS background */
export const paint = value => {
  const [first, second] = value.split(',');
  return second ? `linear-gradient(${first}, ${second})` : first;
};

/**
 * @param {object} options
 * @param {() => string[]} options.list what is saved now
 * @param {() => { value: string, gradients: boolean }} options.current the color being
 *   edited, and whether this setting can take a gradient
 * @param {(value: string) => void} options.use
 * @param {(list: string[]) => void} options.store
 */
export function createSavedColors({ list, current, use, store }) {
  const root = $('saved');
  /** What was drawn last time, so only a new color pops in. */
  let shown = null;

  async function remove(value) {
    if (!await confirmAction(t('confirmTitle'), t('confirmSaved'), t('delete'))) return;
    const chip = root.querySelector(`[data-value="${value}"]`);
    if (chip && motionLevel() !== 'off') {
      const to = motionLevel() === 'full' ? { scale: 0, rotate: '-90deg', opacity: 0 } : { opacity: 0 };
      await chip.animate(to, { duration: 280, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }).finished;
    }
    // Read again: another window may have changed the list meanwhile.
    store(list().filter(item => item !== value));
  }

  function chip(value) {
    const pick = el('button', { type: 'button', className: 'swatch', title: value.replace(',', ' → '), ariaLabel: value });
    pick.style.background = paint(value);
    pick.addEventListener('click', () => use(value));
    const drop = el('button', { type: 'button', className: 'drop', title: t('deleteSaved'), ariaLabel: `${t('deleteSaved')}: ${value}` }, icon('x'));
    drop.addEventListener('click', () => remove(value));
    const node = el('span', { className: shown && !shown.includes(value) ? 'saved-chip new' : 'saved-chip' }, pick, drop);
    node.dataset.value = value;
    return node;
  }

  return function draw() {
    const { value, gradients } = current();
    const saved = list();
    const add = el('button', { type: 'button', className: 'swatch add', title: t('saveColor'), ariaLabel: t('saveColor') }, icon('plus'));
    add.disabled = saved.includes(value) || saved.length >= SAVED_MAX;
    add.addEventListener('click', () => store([...list(), value]));
    root.replaceChildren(el('span', { className: 'saved-name', textContent: t('saved') }),
      ...saved.filter(item => gradients || !item.includes(',')).map(chip), add);
    shown = saved;
  };
}
