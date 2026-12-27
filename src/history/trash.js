/** Pure rules of the trash. The service worker is the only one that writes it. */

/**
 * @typedef {{ id: string, url: string, title: string, times: number[],
 *   deletedAt: number, expiresAt: number }} TrashItem
 */

/** @param {unknown} stored @returns {TrashItem[]} only well formed items */
export function readTrash(stored) {
  if (!Array.isArray(stored)) return [];
  return stored.filter(item => item
    && typeof item.id === 'string'
    && typeof item.url === 'string'
    && typeof item.title === 'string'
    && Array.isArray(item.times) && item.times.every(Number.isFinite)
    && Number.isFinite(item.deletedAt) && Number.isFinite(item.expiresAt));
}

/**
 * @param {{ url: string, title: string, times: number[] }[]} entries
 * @param {number} hours how long they can be restored
 * @returns {TrashItem[]}
 */
export function toTrashItems(entries, hours, now) {
  return entries.map(({ url, title, times }) => ({
    id: crypto.randomUUID(),
    url,
    title,
    times,
    deletedAt: now,
    expiresAt: now + hours * 3_600_000,
  }));
}

/** @param {TrashItem[]} items @returns {Set<string>} visit ids to hide from the list */
export function hiddenIds(items) {
  return new Set(items.flatMap(item => item.times.map(time => `${time} ${item.url}`)));
}
