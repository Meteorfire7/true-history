/** A yes/no dialog that resolves to true when confirmed. */
import { $ } from '../core/dom.js';
import { t } from '../i18n/i18n.js';

export function confirmAction(title, text, action) {
  const dialog = $('confirm');
  $('confirmTitle').textContent = title;
  $('confirmText').textContent = text;
  $('confirmYes').textContent = action;
  $('confirmNo').textContent = t('cancel');
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise(resolve => {
    dialog.addEventListener('close', async () => {
      // What happens next must not start behind a dialog that is still fading out.
      const fading = dialog.getAnimations().filter(a => /** @type {CSSTransition} */ (a).transitionProperty === 'opacity');
      await Promise.allSettled(fading.map(a => a.finished));
      resolve(dialog.returnValue === 'yes');
    }, { once: true });
  });
}
