/** Entry point: connects history, settings and the pieces of the interface. */
import { $ } from '../core/dom.js';
import { canOpen, parseUrl, withoutTracking } from '../core/url.js';
import * as actions from '../history/actions.js';
import { levelsOf, planView, PRESETS } from '../history/bands.js';
import { loadHistory } from '../history/loader.js';
import { hiddenIds, readTrash } from '../history/trash.js';
import { VisitIndex } from '../history/visit-index.js';
import { setLanguage, t, translate } from '../i18n/i18n.js';
import { applyLook } from '../look/apply.js';
import { sanitize } from '../settings/schema.js';
import {
  cachedSettings, loadIconImage, loadSettings, onSettingsChanged, saveIconImage, saveImage, saveSettings,
} from '../settings/store.js';
import { confirmAction } from '../ui/confirm.js';
import { createDateFilter } from '../ui/date-filter.js';
import { createList } from '../ui/list.js';
import { easeInto, fadeIn, glide } from '../ui/motion.js';
import { createMenu } from '../ui/menu.js';
import { createSelection } from '../ui/selection.js';
import { createSettingsSheet } from '../ui/settings-sheet.js';
import { closeSheets } from '../ui/sheets.js';
import { createTrashSheet } from '../ui/trash-sheet.js';
import { showUpdate } from '../ui/update-banner.js';

const FIRST_ROWS = 30;
const MORE_ROWS = 60;
const REDRAW_EVERY = 250;
/** Settings that repaint most of the panel at once. */
const REPAINTS = ['theme', 'accent', 'pick', 'cBg', 'cCard', 'cText', 'density', 'language'];

const state = {
  settings: cachedSettings(),
  image: '',
  iconImage: '',
  trash: [],
  hidden: new Set(),
  horizon: Infinity,
  budget: FIRST_ROWS,
  truncated: false,
};
const index = new VisitIndex();
/** Headers the user opened or closed; forgotten when the panel closes. */
const toggled = new Map();
let loading = new AbortController();

const menu = createMenu();
const selection = createSelection({ visible: () => list.visible, onChange: () => draw() });
const list = createList($('list'), {
  settings: () => state.settings,
  isSelected: key => selection.has(key),
  onPick: (key, on, range) => selection.pick(key, on, range),
  onOpen: actions.openUrl,
  onMenu: openRowMenu,
  onQuick: key => {
    const entry = list.visible.find(row => row.key === key);
    if (entry) remove([entry], false);
  },
  onToggle: (key, open) => { toggled.set(key, open); draw(); },
});
const dates = createDateFilter(() => reload());
const trash = createTrashSheet(() => state.trash);
const sheet = createSettingsSheet({ current: () => state, change: changeSettings, changeImage, changeIconImage });

const isFiltering = () => Boolean($('search').value.trim() || dates.range);

/* ---------- Drawing ---------- */

function visibleDays() {
  const days = index.days({ merge: state.settings.merge, hidden: state.hidden });
  if (state.horizon === -Infinity) return days;
  return days
    .map(({ day, entries }) => ({ day, entries: entries.filter(entry => entry.time >= state.horizon) }))
    .filter(day => day.entries.length);
}

let frame = 0;
function draw() {
  frame ||= requestAnimationFrame(drawNow);
}

function drawNow() {
  frame = 0;
  const days = visibleDays();
  selection.reconcile(days);
  // A search or a date filter shows everything it finds.
  const levels = isFiltering() ? PRESETS.all : levelsOf(state.settings);
  const { blocks, truncated } = planView({ days, levels, toggled, now: Date.now(), budget: state.budget });
  state.truncated = truncated;
  list.render(blocks, n => t('showMore', { n }));
  // With the trash turned off there is only one way to delete.
  $('trashSelected').hidden = !state.settings.trashHours;
  const done = state.horizon === -Infinity;
  $('status').textContent = blocks.length ? '' : done ? t('empty') : t('loading');
  if (truncated && $('end').getBoundingClientRect().top < innerHeight * 2) growBudget();
}

function growBudget() {
  state.budget += MORE_ROWS;
  draw();
}

/* ---------- Loading ---------- */

/** What the list was last asked for: a new question fades the answer in. */
let asked;
async function reload() {
  const question = JSON.stringify([$('search').value.trim(), dates.range]);
  if (asked !== undefined && question !== asked) fadeIn($('list'));
  asked = question;
  loading.abort();
  loading = new AbortController();
  const { signal } = loading;
  menu.close();
  index.clear();
  state.horizon = Infinity;
  state.budget = FIRST_ROWS;
  let drawn = 0;
  try {
    await loadHistory({
      text: $('search').value.trim(),
      range: dates.range,
      index,
      signal,
      onProgress(horizon) {
        state.horizon = horizon;
        const now = performance.now();
        if (now - drawn < REDRAW_EVERY && horizon !== -Infinity) return;
        drawn = now;
        draw();
      },
    });
  } catch (error) {
    console.error(error);
    $('status').textContent = t('error');
  }
}

/* ---------- Settings ---------- */

async function changeSettings(patch, save) {
  const before = state.settings;
  state.settings = sanitize({ ...before, ...patch });
  if (save) saveSettings(patch);
  const changed = key => state.settings[key] !== before[key];
  // The sheet reads the colors back, so it looks again once they have arrived.
  if (REPAINTS.some(key => key !== 'density' && changed(key))) easeInto(() => sheet.sync());
  const look = () => applyLook(state.settings, state.image);
  if (changed('density')) glide(look); else look();
  await refresh(before);
  if (changed('language')) fadeIn(document.body);
}

async function refresh(before) {
  if (before.language !== state.settings.language) await translateAll();
  sheet.sync();
  // Density changes only the spacing, so the list keeps the lines it already has.
  const redraw = Object.keys(state.settings).some(key =>
    key !== 'density' && JSON.stringify(state.settings[key]) !== JSON.stringify(before[key]));
  if (redraw) draw();
}

async function changeImage(image) {
  await saveImage(image);
  state.image = image;
  applyLook(state.settings, image);
  sheet.sync();
  if (image) fadeIn($('wallpaper'));
}

async function changeIconImage(picture) {
  await saveIconImage(picture);
  state.iconImage = picture;
  sheet.sync();
}

async function translateAll() {
  await setLanguage(state.settings.language);
  translate();
  dates.refresh();
  list.reset();
  selection.update();
  trash.reset();
  trash.sync();
  await showUpdate();
}

function setTrash(stored) {
  state.trash = readTrash(stored);
  state.hidden = hiddenIds(state.trash);
  trash.sync();
  draw();
}

/* ---------- Actions ---------- */

async function remove(entries, forever) {
  const permanent = forever || !state.settings.trashHours;
  if (permanent && !await confirmAction(t('confirmTitle'), t('confirmText'), t('delete'))) return;
  selection.drop(entries.map(entry => entry.key));
  await list.leave(entries);
  await (permanent ? actions.deleteNow : actions.moveToTrash)(entries);
}

function searchFor(text) {
  $('search').value = text;
  $('clear').hidden = !text;
  reload();
}

function openRowMenu(anchor, key) {
  const entry = list.visible.find(row => row.key === key);
  if (!entry) return;
  const { url } = entry;
  const host = parseUrl(url)?.hostname;
  const clean = withoutTracking(url);
  const copy = text => navigator.clipboard.writeText(text);
  /** @type {[string, () => void][]} */
  const items = [];
  if (canOpen(url)) {
    items.push([t('openTab'), () => actions.openUrl(url, 'tab')], [t('openWindow'), () => actions.openUrl(url, 'window')]);
  }
  items.push([t('copy'), () => copy(url)]);
  if (clean !== url) items.push([t('cleanCopy'), () => copy(clean)]);
  if (host) items.push([t('site'), () => searchFor(host)]);
  if (state.settings.trashHours) items.push([t('moveToTrash'), () => remove([entry], false)]);
  items.push([t('deleteNow'), () => remove([entry], true)]);
  menu.open(anchor, items);
}

/* ---------- Events ---------- */

let typing = 0;
$('search').addEventListener('input', () => {
  $('clear').hidden = !$('search').value;
  selection.clear();
  clearTimeout(typing);
  typing = setTimeout(reload, 200);
});
$('clear').addEventListener('click', () => { searchFor(''); $('search').focus(); });
$('unselect').addEventListener('click', () => selection.clear());
$('trashSelected').addEventListener('click', () => remove(selection.entries, false));
$('deleteSelected').addEventListener('click', () => remove(selection.entries, true));
$('settingsButton').addEventListener('click', () => sheet.toggle());

document.addEventListener('keydown', event => {
  if ($('confirm').open) return;
  const inSheet = event.target instanceof Element && event.target.closest('.sheet');
  if (event.key === 'Escape') {
    if (menu.isOpen) menu.close();
    else if (closeSheets()) return;
    else if (selection.size) selection.clear();
    else if ($('search').value) searchFor('');
  } else if (event.key === '/' && !inSheet && document.activeElement !== $('search')) {
    event.preventDefault();
    $('search').focus();
  }
});

/** The title arrives a moment after the visit, so wait before reading it. */
chrome.history.onVisited.addListener(({ url, lastVisitTime }) => {
  if (!url || url.startsWith(chrome.runtime.getURL(''))) return;
  setTimeout(async () => {
    if (isFiltering()) return;
    const found = await chrome.history.search({ text: url, startTime: 0, maxResults: 10 });
    const title = found.find(item => item.url === url)?.title ?? '';
    index.add([{ url, title, time: lastVisitTime ?? Date.now() }]);
    draw();
  }, 800);
});
chrome.history.onVisitRemoved.addListener(({ allHistory, urls }) => {
  if (allHistory) { reload(); return; }
  index.removeUrls(urls ?? []);
  draw();
});
chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.id !== chrome.runtime.id || message?.type !== 'visits-removed') return;
  index.remove(message.visits);
  draw();
});
chrome.storage.onChanged.addListener(changes => {
  if (changes.trash) setTrash(changes.trash.newValue);
  if (changes.update) showUpdate();
  if (changes.iconImage) loadIconImage().then(picture => { state.iconImage = picture; sheet.sync(); });
});
onSettingsChanged(async change => {
  // This window's own save comes back to it: there is nothing to do twice.
  if (change.settings && JSON.stringify(change.settings) === JSON.stringify(state.settings)) return;
  const before = state.settings;
  Object.assign(state, change);
  applyLook(state.settings, state.image);
  await refresh(before);
});
const darkSystem = matchMedia('(prefers-color-scheme: dark)');
/** The toolbar follows the system, and only a page can ask what it is. */
function noteSystemTheme() {
  const iconDark = darkSystem.matches;
  if (state.settings.iconDark !== iconDark) changeSettings({ iconDark }, true);
}
darkSystem.addEventListener('change', () => { applyLook(state.settings, state.image); noteSystemTheme(); });
new IntersectionObserver(seen => { if (seen[0].isIntersecting && state.truncated) growBudget(); },
  { rootMargin: '0% 0% 100% 0%' }).observe($('end'));

async function start() {
  applyLook(state.settings, state.image);
  const [{ settings, image }, stored, iconImage] = await Promise.all(
    [loadSettings(), chrome.storage.local.get('trash'), loadIconImage()]);
  state.iconImage = iconImage;
  state.settings = settings;
  state.image = image;
  applyLook(settings, image);
  setTrash(stored.trash);
  await translateAll();
  noteSystemTheme();
  await actions.purgeExpired().catch(console.error);
  await reload();
}

start();
