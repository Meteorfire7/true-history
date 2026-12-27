/**
 * Bottom sheets (settings, trash). They are not modal: the history above stays
 * bright and usable. One at a time; a click on an empty spot closes it.
 */
const openSheet = () => document.querySelector('dialog.sheet[open]');

/** @returns {boolean} whether there was one to close */
export function closeSheets() {
  const sheet = /** @type {HTMLDialogElement | null} */ (openSheet());
  sheet?.close();
  return Boolean(sheet);
}

/** Opens `sheet`, or closes it if it is already open. @returns {boolean} whether it is open now */
export function toggleSheet(sheet) {
  if (sheet.open) { sheet.close(); return false; }
  closeSheets();
  sheet.show();
  return true;
}

/** Anything that reacts to a click is not an empty spot. */
const BUSY = 'a, button, input, select, label, .row, #menu, dialog';
document.addEventListener('pointerdown', event => {
  if (event.button === 0 && event.target instanceof Element && !event.target.closest(BUSY)) closeSheets();
});
