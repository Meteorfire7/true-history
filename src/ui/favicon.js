/** The icon of a row: Chrome's favicon for sites, a file symbol for local files. */
import { el, icon } from '../core/dom.js';
import { kindOf } from '../core/url.js';

export function favicon(url) {
  const { isFile, isHtml } = kindOf(url);
  if (isFile) return icon(isHtml ? 'html' : 'file');
  return el('img', { alt: '', loading: 'lazy', src: `/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32` });
}
