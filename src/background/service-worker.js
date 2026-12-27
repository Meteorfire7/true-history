/**
 * The only writer of the trash and the only deleter of history, so two open
 * windows can never overwrite each other.
 */
import { readTrash, toTrashItems } from '../history/trash.js';
import { sanitize } from '../settings/schema.js';
import { checkForUpdate, isNewer } from './updates.js';

const PURGE = 'purge-trash';
const UPDATE = 'check-update';

let queue = Promise.resolve();
/** Runs jobs one after another. */
function enqueue(job) {
  queue = queue.catch(() => {}).then(job);
  return queue;
}

const getSettings = async () => sanitize((await chrome.storage.local.get('settings')).settings);
const getTrash = async () => readTrash((await chrome.storage.local.get('trash')).trash);
const setTrash = trash => chrome.storage.local.set({ trash });

/** Removes exactly these visits from Chrome and tells every open panel. */
async function deleteVisits(entries) {
  const visits = [];
  for (const { url, times } of entries) {
    for (const time of times) {
      await chrome.history.deleteRange({ startTime: time, endTime: time + 0.01 });
      visits.push({ url, time });
    }
  }
  // Fails when no panel is open, which is fine.
  chrome.runtime.sendMessage({ type: 'visits-removed', visits }).catch(() => {});
}

/** @param {(item: import('../history/trash.js').TrashItem) => boolean} selected */
async function purge(selected) {
  const trash = await getTrash();
  const victims = trash.filter(selected);
  if (!victims.length) return;
  await deleteVisits(victims);
  await setTrash(trash.filter(item => !victims.includes(item)));
}

const purgeExpired = () => enqueue(() => purge(item => item.expiresAt <= Date.now()));

const ACTIONS = {
  async trash({ entries }) {
    const { trashHours } = await getSettings();
    if (!trashHours) return deleteVisits(entries);
    await setTrash([...toTrashItems(entries, trashHours, Date.now()), ...await getTrash()]);
  },
  delete: ({ entries }) => deleteVisits(entries),
  async restore({ ids }) {
    await setTrash((await getTrash()).filter(item => !ids.includes(item.id)));
  },
  purge: ({ ids }) => purge(item => ids.includes(item.id)),
  'purge-expired': () => purge(item => item.expiresAt <= Date.now()),
};

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id || !Object.hasOwn(ACTIONS, message?.type)) return false;
  enqueue(() => ACTIONS[message.type](message))
    .then(() => reply({ ok: true }), error => {
      console.error(error);
      reply({ ok: false });
    });
  return true;
});

async function schedule() {
  await chrome.alarms.create(PURGE, { periodInMinutes: 15 });
  const { updateCheck } = await getSettings();
  if (!updateCheck) {
    await chrome.alarms.clear(UPDATE);
  } else if (!await chrome.alarms.get(UPDATE)) {
    await chrome.alarms.create(UPDATE, { periodInMinutes: 24 * 60 });
    await checkForUpdate();
  }
}

/** "!" on the toolbar icon while a newer release is waiting. */
async function syncBadge() {
  const stored = await chrome.storage.local.get('update');
  const update = /** @type {{ version?: string } | undefined} */ (stored.update);
  const newer = Boolean(update?.version) && isNewer(update.version, chrome.runtime.getManifest().version);
  await chrome.action.setBadgeBackgroundColor({ color: '#d93025' });
  await chrome.action.setBadgeTextColor({ color: '#ffffff' });
  await chrome.action.setBadgeText({ text: newer ? '!' : '' });
}
syncBadge();

chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === PURGE) purgeExpired();
  if (alarm.name === UPDATE) checkForUpdate();
});

// Chrome may have been closed when something expired.
chrome.runtime.onStartup.addListener(() => { purgeExpired(); schedule(); });
chrome.runtime.onInstalled.addListener(() => { schedule(); });

chrome.storage.onChanged.addListener(changes => {
  const { oldValue, newValue } = changes.settings ?? {};
  if (changes.update) syncBadge();
  if (changes.settings && sanitize(oldValue).updateCheck !== sanitize(newValue).updateCheck) {
    // Turning the daily check off also forgets what it found.
    if (!sanitize(newValue).updateCheck) chrome.storage.local.remove('update');
    schedule();
  }
});

// History removed from Chrome itself leaves nothing to restore.
chrome.history.onVisitRemoved.addListener(({ allHistory, urls }) => {
  enqueue(async () => {
    const trash = await getTrash();
    const gone = new Set(urls ?? []);
    const kept = allHistory ? [] : trash.filter(item => !gone.has(item.url));
    if (kept.length !== trash.length) await setTrash(kept);
  });
});

// Clicking the icon (or Alt+Shift+H) toggles the side panel.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);
