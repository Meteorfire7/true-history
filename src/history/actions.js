/** Opening pages, and requests that the service worker carries out. */
import { canOpen } from '../core/url.js';

/** @param {'current' | 'tab' | 'background' | 'window'} target */
export function openUrl(url, target) {
  if (!canOpen(url)) return;
  if (target === 'window') chrome.windows.create({ url });
  else if (target === 'current') chrome.tabs.update({ url });
  else chrome.tabs.create({ url, active: target === 'tab' });
}

const pick = entries => entries.map(({ url, title, times }) => ({ url, title, times }));
const send = message => chrome.runtime.sendMessage(message);

export const moveToTrash = entries => send({ type: 'trash', entries: pick(entries) });
export const deleteNow = entries => send({ type: 'delete', entries: pick(entries) });
export const restore = ids => send({ type: 'restore', ids });
export const purge = ids => send({ type: 'purge', ids });
export const purgeExpired = () => send({ type: 'purge-expired' });
