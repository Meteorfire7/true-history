/** The floating menu of a row. */
import { $, el } from '../core/dom.js';

export function createMenu() {
  const menu = $('menu');
  /** The button the menu hangs from, while it is open. */
  let owner = null;
  const close = () => {
    menu.hidden = true;
    owner?.setAttribute('aria-expanded', 'false');
    owner = null;
  };
  document.addEventListener('click', event => { if (!menu.contains(event.target)) close(); });
  addEventListener('scroll', close, { passive: true });

  return {
    close,
    get isOpen() { return !menu.hidden; },
    /** @param {Element} anchor @param {[string, () => void][]} items label and action */
    open(anchor, items) {
      // The same button again closes it.
      const again = anchor === owner;
      close();
      if (again) return;
      owner = anchor;
      anchor.setAttribute('aria-expanded', 'true');
      menu.replaceChildren(...items.map(([label, action]) => {
        const button = el('button', { type: 'button', textContent: label, role: 'menuitem' });
        button.addEventListener('click', () => { close(); action(); });
        return button;
      }));
      menu.hidden = false;
      const rect = anchor.getBoundingClientRect();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      // Above the button when there is no room below, so it never covers it.
      const up = rect.bottom + menu.offsetHeight + rem / 2 > innerHeight;
      menu.toggleAttribute('data-up', up);
      const top = Math.max(0, up ? rect.top - menu.offsetHeight : rect.bottom);
      menu.style.top = `${top / rem}rem`;
      menu.firstElementChild.focus();
    },
  };
}
