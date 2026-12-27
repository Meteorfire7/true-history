/**
 * Translations with a selectable language. chrome.i18n always follows the
 * browser, so the panel loads the same _locales files by itself.
 */
import { LANGUAGES } from '../settings/schema.js';

const RIGHT_TO_LEFT = ['ar', 'he'];

let messages = {};
let fallback = {};
export let locale = 'en';

async function read(code) {
  const response = await fetch(chrome.runtime.getURL(`_locales/${code}/messages.json`));
  return response.json();
}

/** Browser language to one of ours, e.g. "es-419" -> "es". */
export function matchLanguage(uiLanguage) {
  const [base, ...rest] = uiLanguage.split(/[-_]/);
  if (base === 'pt') return 'pt_BR';
  // Traditional characters: Taiwan, Hong Kong, Macau.
  if (base === 'zh') return rest.some(part => ['TW', 'HK', 'MO', 'Hant'].includes(part)) ? 'zh_TW' : 'zh_CN';
  // Old codes some systems still report.
  if (base === 'iw') return 'he';
  if (base === 'in') return 'id';
  return Object.hasOwn(LANGUAGES, base) ? base : 'en';
}

export async function setLanguage(setting) {
  const browser = chrome.i18n.getUILanguage();
  const code = setting === 'auto' ? matchLanguage(browser) : setting;
  fallback = Object.keys(fallback).length ? fallback : await read('en');
  messages = code === 'en' ? fallback : await read(code);
  // In automatic mode keep the regional date format, e.g. en-GB.
  locale = setting === 'auto' && browser.startsWith(code.slice(0, 2)) ? browser : code.replace('_', '-');
  document.documentElement.lang = locale;
  document.documentElement.dir = RIGHT_TO_LEFT.includes(code) ? 'rtl' : 'ltr';
}

/** @param {string} key @param {Record<string, string | number>} [values] fills {name} marks */
export function t(key, values = {}) {
  const text = (messages[key] ?? fallback[key])?.message ?? key;
  return text.replace(/\{(\w+)\}/g, (mark, name) => String(values[name] ?? mark));
}

export function translate(root = document) {
  const all = selector => /** @type {NodeListOf<HTMLInputElement>} */ (root.querySelectorAll(selector));
  for (const el of all('[data-i18n]')) el.textContent = t(el.dataset.i18n ?? '');
  for (const el of all('[data-i18n-placeholder]')) el.placeholder = t(el.dataset.i18nPlaceholder ?? '');
  for (const el of all('[data-i18n-label]')) {
    el.title = t(el.dataset.i18nLabel ?? '');
    el.setAttribute('aria-label', el.title);
  }
}
