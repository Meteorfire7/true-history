/**
 * Reads Chrome history into a VisitIndex, newest first, in small batches.
 * Addresses are processed by last visit, so everything newer than the next
 * unread address is already complete and can be shown in exact time order.
 */

const FIRST_READ = 60;
const BATCH = 100;
const EVERYTHING = 1_000_000;

/** @param {chrome.history.HistoryItem} item */
async function visitsOf(item, range) {
  const visits = await chrome.history.getVisits({ url: item.url ?? '' });
  return visits
    .filter(visit => !visit.transition.endsWith('subframe'))
    .map(visit => ({ url: item.url ?? '', title: item.title ?? '', time: visit.visitTime ?? 0 }))
    .filter(visit => !range || (visit.time >= range.start && visit.time < range.end));
}

async function search(text, range, maxResults) {
  const own = chrome.runtime.getURL('');
  const items = await chrome.history.search({ text, startTime: range?.start ?? 0, maxResults });
  return {
    complete: items.length < maxResults,
    items: items
      .filter(item => item.url && !item.url.startsWith(own))
      .sort((a, b) => (b.lastVisitTime ?? 0) - (a.lastVisitTime ?? 0)),
  };
}

/**
 * @param {object} options
 * @param {string} options.text search words
 * @param {{ start: number, end: number } | null} options.range
 * @param {import('./visit-index.js').VisitIndex} options.index
 * @param {AbortSignal} options.signal stops a load that a newer one replaced
 * @param {(horizon: number) => void} options.onProgress called after each batch;
 *   visits newer than `horizon` are all known
 */
export async function loadHistory({ text, range, index, signal, onProgress }) {
  let { items, complete } = await search(text, range, FIRST_READ);
  const done = new Set();
  let size = FIRST_READ / 2;

  for (;;) {
    if (signal.aborted) return;
    const batch = items.filter(item => !done.has(item.url)).slice(0, size);
    if (!batch.length) {
      if (complete) break;
      ({ items, complete } = await search(text, range, EVERYTHING));
      complete = true;
      continue;
    }
    const found = await Promise.all(batch.map(item => visitsOf(item, range)));
    if (signal.aborted) return;
    index.add(found.flat());
    for (const item of batch) done.add(item.url);
    const next = items.find(item => !done.has(item.url));
    // With a partial first read, older addresses may still exist.
    const oldestRead = batch[batch.length - 1].lastVisitTime ?? 0;
    onProgress(next ? next.lastVisitTime ?? 0 : complete ? -Infinity : oldestRead);
    size = BATCH;
    // Give the browser a frame to paint and react between batches.
    await new Promise(resolve => setTimeout(resolve));
  }
  onProgress(-Infinity);
}
