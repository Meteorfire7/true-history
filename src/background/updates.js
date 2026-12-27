/**
 * Optional check for a newer release on GitHub. Off unless the user turns it
 * on; it is the only network request the extension can make.
 */

export const REPOSITORY = 'https://github.com/Meteorfire7/true-history';
const LATEST = 'https://api.github.com/repos/Meteorfire7/true-history/releases/latest';

/** @returns {boolean} whether version `a` is newer than `b`, e.g. 1.2.0 > 1.1.9 */
export function isNewer(a, b) {
  const [x, y] = [a, b].map(version => version.split('.').map(Number));
  for (let i = 0; i < 3; i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  }
  return false;
}

export async function checkForUpdate() {
  try {
    const response = await fetch(LATEST, { credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!response.ok) return;
    const release = await response.json();
    const version = /^v?(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
    const newer = version && isNewer(version, chrome.runtime.getManifest().version);
    // The link is built here, never taken from the response.
    await chrome.storage.local.set({
      update: newer ? { version, url: `${REPOSITORY}/releases/tag/${release.tag_name}` } : null,
    });
  } catch {
    // Offline or GitHub unreachable: try again at the next alarm.
  }
}
