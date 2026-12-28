/** What can still be restored, and for how long. */
import { $, el, icon } from '../core/dom.js';
import { displayName } from '../core/url.js';
import * as actions from '../history/actions.js';
import { t } from '../i18n/i18n.js';
import { confirmAction } from './confirm.js';
import { favicon } from './favicon.js';
import { relativeFuture } from './format.js';
import { animateOut, bump } from './motion.js';
import { toggleSheet } from './sheets.js';

/** @param {() => import('../history/trash.js').TrashItem[]} current */
export function createTrashSheet(current) {
  const sheet = $('trash');
  let known = null;
  /** Lines on screen by item id, so only what changes moves. */
  const lines = new Map();

  function line(item) {
    const name = displayName(item.url, item.title);
    const restore = el('button', { type: 'button', className: 'btn', title: t('restore'), ariaLabel: `${t('restore')}: ${name}` }, icon('restore'));
    restore.addEventListener('click', () => actions.restore([item.id]));
    const remove = el('button', { type: 'button', className: 'btn', title: t('deleteNow'), ariaLabel: `${t('deleteNow')}: ${name}` }, icon('x'));
    remove.addEventListener('click', () => askPurge([item.id]));
    return el('div', { className: 'trash-row' },
      favicon(item.url),
      el('div', { className: 'trash-text' },
        el('span', { className: 'title', dir: 'auto', textContent: name, title: item.url }),
        el('small')),
      restore, remove);
  }

  async function askPurge(ids) {
    if (await confirmAction(t('confirmTitle'), t('confirmText'), t('delete'))) actions.purge(ids);
  }

  function showEmpty() {
    const list = $('trashList');
    $('trashEmpty').hidden = list.childElementCount > 0;
    // The buttons wait for the last line to be gone, so the sheet does not jump.
    $('trashActions').hidden = !list.childElementCount;
  }

  function draw(items) {
    const list = $('trashList');
    const alive = new Set(items.map(item => item.id));
    for (const [id, node] of lines) {
      if (alive.has(id)) continue;
      lines.delete(id);
      node.classList.add('leaving');
      animateOut(node).then(() => { node.remove(); showEmpty(); });
    }
    const staying = () => [...list.children].filter(node => !node.classList.contains('leaving'));
    items.forEach((item, i) => {
      const node = lines.get(item.id) ?? line(item);
      lines.set(item.id, node);
      node.querySelector('small').textContent = t('expires', { when: relativeFuture(item.expiresAt) });
      const there = staying()[i];
      if (there !== node) list.insertBefore(node, there ?? null);
    });
    showEmpty();
  }

  function sync() {
    const items = current();
    const button = $('trashButton');
    button.dataset.count = items.length > 9 ? '9+' : String(items.length || '');
    // Something just went in: the icon swallows it. Not for what was there already.
    if (known !== null && items.length > known) {
      button.classList.remove('gulp');
      button.offsetWidth; // lets the animation start again
      button.classList.add('gulp');
    }
    else if (known !== null && items.length && items.length < known) bump(button, '::after');
    known = items.length;
    if (sheet.open) draw(items);
  }

  $('trashButton').addEventListener('click', () => { if (toggleSheet(sheet)) { reset(); sync(); } });
  $('closeTrash').addEventListener('click', () => sheet.close());
  $('restoreAll').addEventListener('click', () => actions.restore(current().map(item => item.id)));
  $('emptyTrash').addEventListener('click', () => askPurge(current().map(item => item.id)));

  /** Forgets the lines, e.g. after a language change. */
  function reset() {
    lines.clear();
    $('trashList').replaceChildren();
  }

  return { sync, reset };
}
