/** What can still be restored, and for how long. */
import { $, el, icon } from '../core/dom.js';
import { displayName } from '../core/url.js';
import * as actions from '../history/actions.js';
import { t } from '../i18n/i18n.js';
import { confirmAction } from './confirm.js';
import { favicon } from './favicon.js';
import { relativeFuture } from './format.js';
import { toggleSheet } from './sheets.js';

/** @param {() => import('../history/trash.js').TrashItem[]} current */
export function createTrashSheet(current) {
  const sheet = $('trash');
  let known = null;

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
        el('small', { textContent: t('expires', { when: relativeFuture(item.expiresAt) }) })),
      restore, remove);
  }

  async function askPurge(ids) {
    if (await confirmAction(t('confirmTitle'), t('confirmText'), t('delete'))) actions.purge(ids);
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
    known = items.length;
    if (!sheet.open) return;
    $('trashList').replaceChildren(...items.map(line));
    $('trashEmpty').hidden = items.length > 0;
    $('trashActions').hidden = !items.length;
  }

  $('trashButton').addEventListener('click', () => { if (toggleSheet(sheet)) sync(); });
  $('closeTrash').addEventListener('click', () => sheet.close());
  $('restoreAll').addEventListener('click', () => actions.restore(current().map(item => item.id)));
  $('emptyTrash').addEventListener('click', () => askPurge(current().map(item => item.id)));

  return { sync };
}
