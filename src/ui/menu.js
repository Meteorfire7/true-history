/** The floating menu of a row. */
import { $, el } from '../core/dom.js';

export function createMenu() {
  const menu = $('menu');
  const close = () => { menu.hidden = true; };
  document.addEventListener('click', event => { if (!menu.contains(event.target)) close(); });
  addEventListener('scroll', close, { passive: true });

  return {
    close,
    get isOpen() { return !menu.hidden; },
    /** @param {Element} anchor @param {[string, () => void][]} items label and action */
    open(anchor, items) {
      menu.replaceChildren(...items.map(([label, action]) => {
        const button = el('button', { type: 'button', textContent: label, role: 'menuitem' });
        button.addEventListener('click', () => { close(); action(); });
        return button;
      }));
      menu.hidden = false;
      const rect = anchor.getBoundingClientRect();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const top = Math.max(0, Math.min(rect.bottom, innerHeight - menu.offsetHeight - rem / 2));
      menu.style.top = `${top / rem}rem`;
      menu.firstElementChild.focus();
    },
  };
}
