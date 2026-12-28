/** One line of the list. */
import { el, icon } from '../core/dom.js';
import { canOpen, displayName, kindOf, riskOf } from '../core/url.js';
import { t } from '../i18n/i18n.js';
import { favicon } from './favicon.js';
import { clock, whenLines } from './format.js';

export const rowSignature = entry => `${entry.title}|${entry.times.join()}`;

/** Same keys as Chrome: Ctrl = tab behind, Ctrl+Shift = tab in front, Shift = window. */
export function targetOf(event, preference) {
  const ctrl = event.ctrlKey || event.metaKey;
  if (event.button === 1) return 'background';
  if (ctrl) return event.shiftKey ? 'tab' : 'background';
  if (event.shiftKey) return 'window';
  return preference === 'newtab' ? 'tab' : 'current';
}

function linkContent(entry, name) {
  const kind = kindOf(entry.url);
  const risk = riskOf(entry.url);
  const place = kind.isFile
    ? el('span', { className: 'badge', textContent: t(kind.isHtml ? 'htmlFile' : 'otherFile') })
    : el('span', { className: 'site', dir: 'ltr', textContent: kind.host });
  const hints = [name, t(kind.isFile ? 'onDevice' : 'website'), risk ? t(`${risk}Hint`) : '', entry.url];
  return {
    title: hints.filter(Boolean).join('\n'),
    nodes: [
      favicon(entry.url),
      el('span', { className: 'text' },
        el('span', { className: 'title', dir: 'auto', textContent: name }),
        el('span', { className: 'meta' }, place,
          ...(risk ? [el('span', { className: 'warning', textContent: t(risk) })] : []))),
    ],
  };
}

/** @returns {{ node: HTMLElement, box: HTMLInputElement, quick: HTMLButtonElement }} */
export function createRow(entry, { settings, onPick, onOpen, onMenu, onQuick }) {
  const name = displayName(entry.url, entry.title);
  const { title, nodes } = linkContent(entry, name);
  const link = el('a', { title }, ...nodes);
  if (canOpen(entry.url)) Object.assign(link, { href: entry.url, target: '_blank', rel: 'noopener noreferrer' });

  const open = event => {
    event.preventDefault();
    onOpen(entry.url, targetOf(event, settings().open));
  };
  // The time sits outside the link, so the quick delete can slide in next to it, but opens the page like it.
  const when = el('time', { title: entry.times.map(clock).join(', ') },
    ...whenLines(entry).map((line, i) => el('span', { textContent: line, className: i ? 'times' : '' })));
  for (const target of [link, when]) {
    target.addEventListener('click', open);
    target.addEventListener('auxclick', event => { if (event.button === 1) open(event); });
    // Stops the autoscroll cursor and Shift text selection.
    target.addEventListener('mousedown', event => { if (event.button === 1 || event.shiftKey) event.preventDefault(); });
  }

  const box = el('input', { type: 'checkbox', ariaLabel: `${t('select')}: ${name}` });
  box.addEventListener('click', event => onPick(entry.key, box.checked, event.shiftKey));

  const dots = el('button', { type: 'button', className: 'btn', title: t('more'), ariaLabel: `${t('more')}: ${name}`,
    ariaHasPopup: 'menu', ariaExpanded: 'false' }, icon('dots'));
  dots.addEventListener('click', event => { event.stopPropagation(); onMenu(dots, entry.key); });

  const quick = el('button', { type: 'button', className: 'btn quick' }, icon('trash'));
  quick.addEventListener('click', event => { event.stopPropagation(); onQuick(entry.key); });

  const node = el('div', { className: 'row' }, link, box, when, quick, dots);
  node.addEventListener('contextmenu', event => { event.preventDefault(); onMenu(dots, entry.key); });
  return { node, box, quick };
}
