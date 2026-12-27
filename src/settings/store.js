/** Loads and saves the settings. The background image has its own key. */
import { sanitize, VERSION } from './schema.js';

const CACHE = 'settings';
const IMAGE = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/;

export const validImage = value => (typeof value === 'string' && IMAGE.test(value) ? value : '');

/** Last known values, read synchronously so the first paint does not flash. */
export function cachedSettings() {
  try { return sanitize(JSON.parse(localStorage.getItem(CACHE) ?? '{}')); } catch { return sanitize({}); }
}

function cache(settings) {
  try { localStorage.setItem(CACHE, JSON.stringify(settings)); } catch { /* only a cache */ }
}

export async function loadSettings() {
  const stored = await chrome.storage.local.get(['settings', 'image']);
  const settings = sanitize(stored.settings);
  cache(settings);
  return { settings, image: validImage(stored.image) };
}

let queue = Promise.resolve();

/** Merges a change into the stored settings; writes run one at a time. */
export function saveSettings(patch) {
  queue = queue.catch(() => {}).then(async () => {
    const { settings } = await chrome.storage.local.get('settings');
    const next = { ...sanitize({ .../** @type {object} */ (settings), ...patch }), version: VERSION };
    cache(next);
    await chrome.storage.local.set({ settings: next });
  });
  return queue;
}

export const saveImage = image => chrome.storage.local.set({ image });

export const loadIconImage = async () => validImage((await chrome.storage.local.get('iconImage')).iconImage);
export const saveIconImage = iconImage => chrome.storage.local.set({ iconImage });

/** Calls back when another window or the worker changes settings or image. */
export function onSettingsChanged(callback) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.settings) {
      const settings = sanitize(changes.settings.newValue);
      cache(settings);
      callback({ settings });
    }
    if (changes.image) callback({ image: validImage(changes.image.newValue) });
  });
}
