/** Draws the planned blocks, reusing the elements already on screen. */
import { el, icon, syncChildren } from '../core/dom.js';
import { displayName } from '../core/url.js';
import { t } from '../i18n/i18n.js';
import { dayLabel, monthLabel, whenLines } from './format.js';
import { animateHeight, animateOut, bump, motionLevel } from './motion.js';
import { createRow, rowSignature } from './row.js';

/**
 * @param {HTMLElement} root
 * @param {{ settings: () => any, isSelected: (key: string) => boolean,
 *   onPick: Function, onOpen: Function, onMenu: Function, onQuick: Function,
 *   onToggle: (key: string, open: boolean) => void }} handlers
 */
export function createList(root, handlers) {
  /** Elements by key. Rows are rebuilt only when their signature changes. */
  const sections = new Map();
  const rows = new Map();
  let visible = [];
  let used = new Set();
  /** The section that was just opened by hand, to grow it in. */
  let opening = '';

  function section(key, kind) {
    used.add(key);
    let item = sections.get(key);
    if (item) return item;
    const label = el('span', { className: 'label' });
    const count = el('span', { className: 'count' });
    const header = el('button', { type: 'button', className: 'header' }, icon('chevron'), label, count);
    header.addEventListener('click', async () => {
      const open = header.ariaExpanded !== 'true';
      if (motionLevel() === 'full') {
        if (open) opening = key;
        else {
          header.ariaExpanded = 'false'; // the arrow turns while the rows fold
          item.folding = animateHeight(item.body, false);
          await item.folding.finished.catch(() => {});
        }
      }
      handlers.onToggle(key, open);
    });
    const body = el('div', { className: 'body' });
    const more = el('button', { type: 'button', className: 'show-more' });
    more.addEventListener('click', () => handlers.onToggle(key, true));
    const node = el('section', { className: kind }, el('h2', {}, header), body, more);
    item = { node, header, label, count, body, more };
    sections.set(key, item);
    return item;
  }

  function row(entry) {
    const selected = handlers.isSelected(entry.key);
    const signature = rowSignature(entry);
    let item = rows.get(entry.key);
    if (item?.signature !== signature) {
      item?.node.remove();
      item = { signature, ...createRow(entry, handlers) };
      rows.set(entry.key, item);
    }
    item.entry = entry;
    item.box.checked = selected;
    const action = t(handlers.settings().trashHours ? 'moveToTrash' : 'deleteNow');
    item.quick.title = action;
    item.quick.ariaLabel = `${action}: ${displayName(entry.url, entry.title)}`;
    visible.push(entry);
    return item.node;
  }

  function fill(item, label, block) {
    item.label.textContent = label;
    const count = String(block.count);
    if (item.count.textContent && item.count.textContent !== count) bump(item.count);
    item.count.textContent = count;
    item.header.ariaExpanded = String(block.open);
  }

  function day(block, moreLabel) {
    const item = section(block.day, 'day');
    fill(item, dayLabel(block.day), block);
    syncChildren(item.body, block.entries.map(row));
    item.more.hidden = !block.more;
    item.more.textContent = moreLabel(block.more);
    return item.node;
  }

  function month(block, moreLabel) {
    const item = section(block.month, 'month');
    fill(item, monthLabel(block.month), block);
    item.more.hidden = true;
    syncChildren(item.body, block.days.map(inner => day(inner, moreLabel)));
    return item.node;
  }

  return {
    /** Rows on screen, in order; used for Shift selection. */
    get visible() { return visible; },
    render(blocks, moreLabel) {
      visible = [];
      used = new Set();
      syncChildren(root, blocks.map(block => (block.type === 'day' ? day : month)(block, moreLabel)));
      for (const item of sections.values()) {
        item.folding?.cancel();
        item.folding = null;
      }
      if (sections.get(opening)) animateHeight(sections.get(opening).body, true);
      opening = '';
      // One width for every time, so the buttons before it stay in a column.
      const widest = Math.max(5, ...visible.flatMap(entry => whenLines(entry).map(line => line.length)));
      root.style.setProperty('--time', `${widest}ch`);
      for (const key of sections.keys()) if (!used.has(key)) sections.delete(key);
      const shown = new Set(visible.map(entry => entry.key));
      for (const key of rows.keys()) if (!shown.has(key)) rows.delete(key);
    },
    /** Slides the rows of these entries away, then resolves. */
    async leave(entries) {
      const nodes = entries.map(({ key }) => rows.get(key)?.node).filter(Boolean);
      for (const node of nodes) node.classList.add('leaving');
      await Promise.all(nodes.map(animateOut));
    },
    /** Forces a rebuild, e.g. after a language change. */
    reset() {
      sections.clear();
      rows.clear();
      root.replaceChildren();
    },
  };
}

