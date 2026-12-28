/** Selected rows and the bar that acts on them. */
import { $ } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { bump } from './motion.js';

/** @param {{ visible: () => any[], onChange: () => void }} options */
export function createSelection({ visible, onChange }) {
  const selected = new Map();
  let anchor = '';

  function update() {
    $('selectionbar').hidden = !selected.size;
    $('searchbar').hidden = selected.size > 0;
    $('list').classList.toggle('selecting', selected.size > 0);
    const count = t('selected', { n: selected.size });
    if (selected.size && $('count').textContent !== count) bump($('count'));
    $('count').textContent = count;
  }

  return {
    update,
    has: key => selected.has(key),
    get size() { return selected.size; },
    get entries() { return [...selected.values()]; },
    /** With `range` (Shift) everything between the last pick and this one follows. */
    pick(key, on, range) {
      const rows = visible();
      const to = rows.findIndex(entry => entry.key === key);
      const from = range ? rows.findIndex(entry => entry.key === anchor) : -1;
      const [start, end] = from < 0 ? [to, to] : [Math.min(from, to), Math.max(from, to)];
      for (const entry of rows.slice(start, end + 1)) {
        if (on) selected.set(entry.key, entry);
        else selected.delete(entry.key);
      }
      anchor = key;
      update();
      onChange();
    },
    /** Drops rows that no longer exist and refreshes the ones that changed. */
    reconcile(days) {
      if (!selected.size) return;
      const alive = new Map(days.flatMap(day => day.entries).map(entry => [entry.key, entry]));
      for (const key of [...selected.keys()]) {
        if (alive.has(key)) selected.set(key, alive.get(key));
        else selected.delete(key);
      }
      update();
    },
    /** Unpicks only these rows: acting on one keeps the others selected. */
    drop(keys) {
      for (const key of keys) selected.delete(key);
      if (!selected.size) anchor = '';
      update();
      onChange();
    },
    clear() {
      selected.clear();
      anchor = '';
      update();
      onChange();
    },
  };
}
