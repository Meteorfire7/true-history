/** Everything the extension decides by looking at an address. */

const OPENABLE = new Set(['http:', 'https:', 'file:', 'ftp:', 'chrome:', 'chrome-extension:']);
const PRIVATE_HOST = /^(localhost|\[::1\]|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.(local|localhost|test|ts\.net)$/;
const TRACKING_PARAM = /^(utm_.+|fbclid|gclid|dclid|gbraid|wbraid|msclkid|mc_eid|igshid|yclid)$/i;

/** @param {string} url @returns {URL | null} */
export function parseUrl(url) {
  try { return new URL(url); } catch { return null; }
}

/** `javascript:` and `data:` addresses are listed but never opened. */
export const canOpen = url => OPENABLE.has(parseUrl(url)?.protocol ?? '');

/** A file on this computer is told apart from a website by its address. */
export function kindOf(url) {
  const parsed = parseUrl(url);
  if (parsed?.protocol !== 'file:') {
    return { isFile: false, isHtml: false, host: parsed?.hostname.replace(/^www\./, '') ?? '' };
  }
  return { isFile: true, isHtml: /\.x?html?$/i.test(parsed.pathname), host: '' };
}

/** @param {string} url @param {string} title */
export function displayName(url, title) {
  if (title) return title;
  if (!url.startsWith('file:')) return url;
  const last = url.split(/[?#]/)[0].split('/').filter(Boolean).pop() ?? url;
  try { return decodeURIComponent(last); } catch { return last; }
}

/**
 * Warns, never blocks.
 * @returns {'insecure' | 'lookalike' | null}
 */
export function riskOf(url) {
  const parsed = parseUrl(url);
  if (!parsed || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) return null;
  // "xn--" marks non-Latin letters, sometimes used to imitate a known site.
  if (parsed.hostname.split('.').some(part => part.startsWith('xn--'))) return 'lookalike';
  if (parsed.protocol === 'http:' && !PRIVATE_HOST.test(parsed.hostname)) return 'insecure';
  return null;
}

/** Drops known tracking parameters and leaves the rest byte for byte. */
export function withoutTracking(url) {
  const parsed = parseUrl(url);
  if (!parsed?.search) return url;
  const parts = parsed.search.slice(1).split('&');
  const kept = parts.filter(part => !TRACKING_PARAM.test(part.split('=')[0]));
  if (kept.length === parts.length) return url;
  parsed.search = kept.join('&');
  return parsed.href;
}
