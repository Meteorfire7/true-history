/** The settings sheet. It shows the settings and reports what the user changes. */
import { $, el } from '../core/dom.js';
import { contrast } from '../look/colors.js';
import { resolveColor } from '../look/apply.js';
import { drawIcon } from '../look/icon.js';
import { prepareIcon, prepareImage } from '../look/image.js';
import { checkForUpdate } from '../background/updates.js';
import { THEMES, themeSettings } from '../look/themes.js';
import { t } from '../i18n/i18n.js';
import { defaults, LANGUAGES, LOOK_KEYS } from '../settings/schema.js';
import { createColorPicker } from './color-picker.js';
import { bump } from './motion.js';
import { slidingPills } from './pill.js';
import { createSavedColors, paint } from './saved-colors.js';
import { toggleSheet } from './sheets.js';
import { revealUpdate } from './update-banner.js';

const SWATCH_VARS = { pick: '--accent', cBg: '--bg', cCard: '--card', cText: '--text' };
const ICON_KEYS = ['iconColor1', 'iconColor2'];
/** Where a new gradient starts: a second color worth seeing next to the first. */
const SECOND = '#9334e6';

/**
 * @param {object} options
 * @param {() => { settings: Record<string, any>, image: string, iconImage: string }} options.current
 * @param {(patch: object, save: boolean) => void} options.change
 * @param {(image: string) => Promise<void>} options.changeImage
 * @param {(picture: string) => Promise<void>} options.changeIconImage
 */
export function createSettingsSheet({ current, change, changeImage, changeIconImage }) {
  const sheet = $('settings');
  /** What the open color was before, for "Cancel". */
  let before = {};
  /** What choosing `hex` for this setting changes. */
  const patchFor = (key, hex) => (key === 'pick' ? { pick: hex, accent: 'custom' } : { [key]: hex });
  const picker = createColorPicker((key, hex, done) => change(patchFor(key, hex), done),
    () => change(before, true), () => drawSaved());

  const drawSaved = createSavedColors({
    list: () => current().settings.saved,
    current() {
      const { settings } = current();
      const gradients = ICON_KEYS.includes(picker.key);
      const both = [settings.iconColor1, settings.iconColor2].filter(Boolean).join();
      return { value: gradients ? both : picker.hex, gradients };
    },
    use(value) {
      const [first, second = ''] = value.split(',');
      const icon = ICON_KEYS.includes(picker.key);
      // On the icon a saved entry replaces both colors at once.
      change(icon ? { iconColor1: first, iconColor2: second } : patchFor(picker.key, first), true);
      picker.show(icon && picker.key === 'iconColor2' ? second || first : first);
    },
    store: saved => change({ saved }, true),
  });
  const placePills = slidingPills(sheet);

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
      // An unused second color is an empty "+", not an automatic one.
      swatch.classList.toggle('auto', automatic && key !== 'iconColor2');
      swatch.classList.toggle('add', automatic && key === 'iconColor2');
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

  let painted = 0;
  let look = '';
  async function syncIcon(settings, iconImage) {
    $('iconCustom').hidden = settings.iconStyle !== 'custom';
    $('iconImageRow').hidden = settings.iconStyle !== 'image';
    const mine = ++painted;
    const pixels = await drawIcon(128, settings, iconImage);
    // A later choice may have finished first.
    if (mine !== painted) return;
    $('iconPreview').getContext('2d').putImageData(pixels, 0, 0);
    const next = [settings.iconStyle, settings.iconColor1, settings.iconColor2, iconImage].join();
    if (look && look !== next) bump($('iconPreview'));
    look = next;
  }

  /** Cheap to skip while closed: the panel opens without touching the sheet. */
  function sync() {
    if (!sheet.open) return;
    const { settings, image, iconImage } = current();
    syncFields(settings);
    syncColors(settings);
    syncVisibility(settings, image);
    syncIcon(settings, iconImage).catch(console.error);
    if (picker.key) drawSaved();
    placePills();
  }

  async function useImage(file) {
    $('imageNote').textContent = '';
    let image;
    try { image = await prepareImage(file); } catch { $('imageNote').textContent = t('imageBad'); return; }
    try { await changeImage(image); } catch { $('imageNote').textContent = t('imageBig'); }
  }

  async function useIcon(file) {
    $('iconError').textContent = '';
    let picture;
    try { picture = await prepareIcon(file); } catch { $('iconError').textContent = t('imageBad'); return; }
    try { await changeIconImage(picture); } catch { $('iconError').textContent = t('imageBig'); return; }
    change({ iconStyle: 'image' }, true);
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
    if (target.name === 'iconStyle') {
      picker.close(true);
      // "Image" takes effect once there is one; until then ask for it.
      if (target.value === 'image' && !current().iconImage) {
        sync();
        $('iconFile').click();
        return;
      }
    }
    if (target.name) change({ [target.name]: valueOf(target) }, true);
  });

  for (const swatch of sheet.querySelectorAll('.color-row .swatch')) {
    swatch.addEventListener('click', () => {
      const { key } = swatch.dataset;
      const { settings } = current();
      const own = key === 'pick' && settings.accent !== 'custom' ? '' : settings[key];
      const keys = key === 'pick' ? ['pick', 'accent'] : ICON_KEYS.includes(key) ? ICON_KEYS : [key];
      const previous = Object.fromEntries(keys.map(name => [name, settings[name]]));
      const start = own || (ICON_KEYS.includes(key) ? SECOND : resolveColor(`var(${SWATCH_VARS[key]})`));
      if (!picker.toggle(key, start, swatch.closest('.color-row'))) return;
      before = previous;
      // Opening the empty second color starts a gradient at once.
      if (key === 'iconColor2' && !own) change({ iconColor2: start }, true);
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

  $('chooseIcon').addEventListener('click', () => $('iconFile').click());
  $('iconFile').addEventListener('change', () => {
    const [file] = $('iconFile').files;
    $('iconFile').value = '';
    if (file) useIcon(file);
  });

  $('resetLook').addEventListener('click', () => {
    picker.close();
    const all = defaults();
    change(Object.fromEntries(LOOK_KEYS.map(key => [key, all[key]])), true);
    changeImage('');
    changeIconImage('');
  });
  $('clearData').addEventListener('click', () => chrome.tabs.create({ url: 'chrome://settings/clearBrowserData' }));
  $('fullPage').addEventListener('click', () => chrome.tabs.create({ url: 'chrome://history/' }));
  $('version').textContent = chrome.runtime.getManifest().version;
  $('closeSettings').addEventListener('click', () => sheet.close());
  sheet.addEventListener('close', () => {
    picker.close(true);
    $('settingsButton').ariaExpanded = 'false';
  });

  return {
    sync,
    toggle() {
      $('checkResult').replaceChildren();
      const open = toggleSheet(sheet);
      $('settingsButton').ariaExpanded = String(open);
      if (open) sync();
    },
  };
}
