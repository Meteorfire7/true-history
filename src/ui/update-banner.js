/** Shows the link to a newer release when the worker found one. */
import { $ } from '../core/dom.js';
import { t } from '../i18n/i18n.js';
import { REPOSITORY, isNewer } from '../background/updates.js';

let dismissed = false;

export async function showUpdate() {
  const stored = await chrome.storage.local.get('update');
  const update = /** @type {{ version: string, url: string } | undefined} */ (stored.update);
  const valid = !dismissed && update?.url?.startsWith(`${REPOSITORY}/releases/`)
    && isNewer(update.version, chrome.runtime.getManifest().version);
  $('update').hidden = !valid;
  if (!valid) return;
  $('updateLink').href = update.url;
  $('updateLink').textContent = t('updateAvailable', { version: update.version });
}

/** A manual check brings back a notice that was closed. */
export function revealUpdate() {
  dismissed = false;
  return showUpdate();
}

$('updateClose').addEventListener('click', () => { dismissed = true; $('update').hidden = true; });
