/**
 * Check for a newer release on GitHub. It runs daily only if the user turns it
 * on, or once when they press "Check now"; it is the only network request the
 * extension can make.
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

/** @returns {Promise<{ status: 'newer' | 'latest' | 'failed', version?: string, url?: string }>} */
export async function checkForUpdate() {
  try {
    const response = await fetch(LATEST, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
    if (!response.ok) return { status: 'failed' };
    const release = await response.json();
    const version = /^v?(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
    if (!version) return { status: 'failed' };
    const newer = isNewer(version, chrome.runtime.getManifest().version);
    // The link is built here, never taken from the response.
    const update = newer ? { version, url: `${REPOSITORY}/releases/tag/${release.tag_name}` } : null;
    await chrome.storage.local.set({ update });
    return update ? { status: 'newer', ...update } : { status: 'latest' };
  } catch {
    // Offline or GitHub unreachable.
    return { status: 'failed' };
  }
}
