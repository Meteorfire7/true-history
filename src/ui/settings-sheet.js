/** The settings sheet. It shows the settings and reports what the user changes. */
import { $, el } from '../core/dom.js';
import { contrast } from '../look/colors.js';
import { resolveColor } from '../look/apply.js';
import { prepareImage } from '../look/image.js';
import { checkForUpdate } from '../background/updates.js';
import { THEMES, themeSettings } from '../look/themes.js';
import { t } from '../i18n/i18n.js';
import { defaults, LANGUAGES, LOOK_KEYS } from '../settings/schema.js';
import { createColorPicker } from './color-picker.js';
import { toggleSheet } from './sheets.js';
import { revealUpdate } from './update-banner.js';

const SWATCH_VARS = { pick: '--accent', cBg: '--bg', cCard: '--card', cText: '--text' };

/**
 * @param {object} options
 * @param {() => { settings: Record<string, any>, image: string }} options.current
 * @param {(patch: object, save: boolean) => void} options.change
 * @param {(image: string) => Promise<void>} options.changeImage
 */
export function createSettingsSheet({ current, change, changeImage }) {
  const sheet = $('settings');
  /** What the open color was before, for "Cancel". */
  let before = {};
  const picker = createColorPicker((key, hex, done) => {
    change(key === 'pick' ? { pick: hex, accent: 'custom' } : { [key]: hex }, done);
  }, () => change(before, true));

  buildThemeButtons();
  for (const [code, name] of Object.entries(LANGUAGES)) {
    $('language').append(el('option', { value: code, textContent: name }));
  }

  function buildThemeButtons() {
    for (const [name, [accent, background, card]] of Object.entries(THEMES)) {
      const dots = el('span', {}, ...[background, card, accent].map(color => {
        const dot = el('i');
        dot.style.backgroundColor = color || 'light-dark(#fff, #2b2b2b)';
        return dot;
      }));
      const label = el('b', {});
      label.dataset.i18n = `theme_${name}`;
      const button = el('button', { type: 'button' }, dots, label);
      button.dataset.theme = name;
      button.addEventListener('click', () => { picker.close(); change(themeSettings(name), true); });
      $('themes').append(button);
    }
  }

  function syncFields(settings) {
    for (const field of sheet.querySelectorAll('[name]')) {
      const value = settings[field.name];
      if (field.type === 'checkbox') field.checked = value;
      else if (field.type === 'radio') field.checked = field.value === String(value);
      else field.value = String(value);
    }
    for (const output of sheet.querySelectorAll('output[data-for]')) {
      output.textContent = String(settings[output.dataset.for]);
    }
  }

  function syncColors(settings) {
    for (const swatch of sheet.querySelectorAll('.color-row .swatch')) {
      const { key } = swatch.dataset;
      const automatic = key === 'pick' ? settings.accent !== 'custom' : !settings[key];
      swatch.style.backgroundColor = automatic ? '' : settings[key];
      swatch.classList.toggle('auto', automatic);
    }
    for (const button of $('themes').children) {
      const theme = themeSettings(button.dataset.theme);
      const active = Object.entries(theme).every(([key, value]) => settings[key] === value);
      button.setAttribute('aria-pressed', String(active));
    }
    for (const button of sheet.querySelectorAll('[data-reset]')) {
      const key = button.dataset.reset;
      const untouched = key === 'pick' ? settings.accent === 'blue' : settings[key] === defaults()[key];
      button.style.visibility = untouched ? 'hidden' : '';
    }
    $('themeNote').hidden = !(settings.cBg || settings.cCard);
    const readable = contrast(resolveColor('var(--text)'), resolveColor('var(--card)')) >= 3;
    $('contrastNote').hidden = readable;
  }

  function syncVisibility(settings, image) {
    $('removeImage').hidden = !image;
    $('imageOptions').hidden = !image;
    $('thumb').style.backgroundImage = image ? `url("${image}")` : '';
    $('tileRow').hidden = settings.imgMode !== 'tile';
    $('posRow').hidden = settings.imgMode === 'tile' || settings.imgMode === 'stretch';
    $('customList').hidden = settings.listPreset !== 'custom';
    // Nothing to count without merged rows, and nowhere to show it without the time.
    $('repeatsLine').hidden = !(settings.merge && settings.time);
  }

  /** Cheap to skip while closed: the panel opens without touching the sheet. */
  function sync() {
    if (!sheet.open) return;
    const { settings, image } = current();
    syncFields(settings);
    syncColors(settings);
    syncVisibility(settings, image);
  }

  async function useImage(file) {
    $('imageNote').textContent = '';
    let image;
    try { image = await prepareImage(file); } catch { $('imageNote').textContent = t('imageBad'); return; }
    try { await changeImage(image); } catch { $('imageNote').textContent = t('imageBig'); }
  }

  const valueOf = field => {
    if (field.type === 'checkbox') return field.checked;
    const numeric = typeof defaults()[field.name] === 'number';
    return numeric ? Number(field.value) : field.value;
  };
  sheet.addEventListener('input', event => {
    const { target } = event;
    if (target.type === 'range' && target.name) change({ [target.name]: valueOf(target) }, false);
  });
  sheet.addEventListener('change', ({ target }) => {
    if (target.name === 'language') $('checkResult').replaceChildren();
    if (target.name) change({ [target.name]: valueOf(target) }, true);
  });

  for (const swatch of sheet.querySelectorAll('.color-row .swatch')) {
    swatch.addEventListener('click', () => {
      const { key } = swatch.dataset;
      const { settings } = current();
      const own = key === 'pick' && settings.accent !== 'custom' ? '' : settings[key];
      const keys = key === 'pick' ? ['pick', 'accent'] : [key];
      const previous = Object.fromEntries(keys.map(name => [name, settings[name]]));
      if (picker.toggle(key, own || resolveColor(`var(${SWATCH_VARS[key]})`), swatch.closest('.color-row'))) before = previous;
    });
  }
  for (const button of sheet.querySelectorAll('[data-reset]')) {
    button.addEventListener('click', () => {
      picker.close();
      const key = button.dataset.reset;
      change(key === 'pick' ? { accent: 'blue' } : { [key]: defaults()[key] }, true);
    });
  }

  $('checkNow').addEventListener('click', async () => {
    const button = $('checkNow');
    const result = $('checkResult');
    button.disabled = true;
    result.textContent = t('checking');
    const found = await checkForUpdate();
    button.disabled = false;
    if (found.status !== 'newer') {
      result.textContent = t(found.status === 'latest' ? 'upToDate' : 'checkFailed');
      return;
    }
    result.replaceChildren(el('a', { href: found.url, target: '_blank', rel: 'noopener noreferrer',
      textContent: t('updateAvailable', { version: found.version }) }));
    await revealUpdate();
  });

  $('chooseImage').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', () => {
    const [file] = $('file').files;
    $('file').value = '';
    if (file) useImage(file);
  });
  $('removeImage').addEventListener('click', () => changeImage(''));
  sheet.addEventListener('dragover', event => event.preventDefault());
  sheet.addEventListener('drop', event => {
    event.preventDefault();
    const [file] = event.dataTransfer.files;
    if (file) useImage(file);
  });

  $('resetLook').addEventListener('click', () => {
    picker.close();
    const all = defaults();
    change(Object.fromEntries(LOOK_KEYS.map(key => [key, all[key]])), true);
    changeImage('');
  });
  $('clearData').addEventListener('click', () => chrome.tabs.create({ url: 'chrome://settings/clearBrowserData' }));
  $('fullPage').addEventListener('click', () => chrome.tabs.create({ url: 'chrome://history/' }));
  $('version').textContent = chrome.runtime.getManifest().version;
  $('closeSettings').addEventListener('click', () => sheet.close());
  sheet.addEventListener('close', () => picker.close());

  return {
    sync,
    toggle() {
      $('checkResult').replaceChildren();
      if (toggleSheet(sheet)) sync();
    },
  };
}
