/**
 * Every setting with its allowed values. To add one, add a line here.
 * Stored values that do not match fall back to the default.
 */

export const VERSION = 1;

export const LANGUAGES = {
  en: 'English',
  it: 'Italiano',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  pt_BR: 'Português (Brasil)',
  ja: '日本語',
  zh_CN: '简体中文',
  zh_TW: '繁體中文',
  ru: 'Русский',
  pl: 'Polski',
  tr: 'Türkçe',
  ko: '한국어',
  nl: 'Nederlands',
  id: 'Bahasa Indonesia',
  hi: 'हिन्दी',
  ar: 'العربية',
  he: 'עברית',
};

const choice = (...values) => ({ fallback: values[0], accepts: value => values.includes(value) });
const toggle = fallback => ({ fallback, accepts: value => typeof value === 'boolean' });
const range = (min, max, fallback) => ({
  fallback,
  accepts: value => Number.isInteger(value) && value >= min && value <= max,
});
const HEX = /^#[0-9a-f]{6}$/i;
/** An empty string means "automatic". */
const color = (fallback = '') => ({
  fallback,
  accepts: value => (value === '' && fallback === '') || HEX.test(value),
});

/** A saved color: solid, or two colors for a gradient. */
export const SAVED_MAX = 12;
const SWATCH = /^#[0-9a-f]{6}(,#[0-9a-f]{6})?$/i;
const swatches = {
  fallback: Object.freeze([]),
  accepts: value => Array.isArray(value) && value.length <= SAVED_MAX &&
    value.every(item => typeof item === 'string' && SWATCH.test(item)),
};

export const FIELDS = {
  language: choice('auto', ...Object.keys(LANGUAGES)),
  theme: choice('auto', 'light', 'dark'),
  accent: choice('blue', 'green', 'purple', 'red', 'orange', 'custom'),
  pick: color('#1a73e8'),
  cBg: color(),
  cCard: color(),
  cText: color(),
  density: choice('comfortable', 'compact', 'cards'),
  open: choice('current', 'newtab'),
  merge: toggle(true),
  repeats: toggle(true),
  domain: toggle(true),
  time: toggle(true),
  warnings: toggle(true),
  blur: toggle(false),
  motion: choice('auto', 'complete', 'reduced', 'off'),
  imgMode: choice('cover', 'contain', 'stretch', 'tile', 'center'),
  imgPos: choice('center', 'top', 'bottom'),
  tileSize: range(10, 100, 35),
  dim: range(0, 95, 45),
  soft: range(0, 20, 0),
  alpha: range(20, 100, 82),
  listPreset: choice('gradual', 'all', 'compact', 'custom'),
  fullDays: range(1, 30, 1),
  previewDays: range(0, 30, 1),
  previewRows: range(1, 50, 8),
  monthAfter: range(7, 365, 30),
  trashHours: choice(48, 24, 1, 0),
  updateCheck: toggle(false),
  saved: swatches,
  iconStyle: choice('gold', 'chrome', 'white', 'black', 'custom', 'image'),
  iconColor1: color('#1a73e8'),
  /** Empty means solid. */
  iconColor2: color(),
  /** Set by the panel: the worker cannot ask which theme is on. */
  iconDark: toggle(true),
};

/** Keys reset by "Reset appearance". */
export const LOOK_KEYS = ['theme', 'accent', 'pick', 'cBg', 'cCard', 'cText', 'density', 'motion',
  'imgMode', 'imgPos', 'tileSize', 'dim', 'soft', 'alpha', 'iconStyle', 'iconColor1', 'iconColor2'];

export const defaults = () =>
  Object.fromEntries(Object.entries(FIELDS).map(([key, field]) => [key, field.fallback]));

/** @returns {Record<string, any>} a complete and valid settings object */
export function sanitize(stored) {
  const result = defaults();
  for (const [key, field] of Object.entries(FIELDS)) {
    // Up to 1.3 "complete" was stored as "on".
    const value = key === 'motion' && stored?.motion === 'on' ? 'complete' : stored?.[key];
    if (field.accepts(value)) result[key] = value;
  }
  return result;
}
