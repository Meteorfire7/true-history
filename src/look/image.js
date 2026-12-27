/** Shrinks and re-encodes a picture, which also drops metadata such as location. */

const MAX_SIDE = 2000;

/** @param {Blob} file @returns {Promise<string>} a WebP data URL; rejects if unreadable */
export async function prepareImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/webp', 0.86);
}

const ICON_SIDE = 128;

/** A square PNG for the toolbar, with the whole picture inside. @param {Blob} file */
export async function prepareIcon(file) {
  const bitmap = await createImageBitmap(file);
  const scale = ICON_SIDE / Math.max(bitmap.width, bitmap.height);
  const [width, height] = [bitmap.width * scale, bitmap.height * scale];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ICON_SIDE;
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, (ICON_SIDE - width) / 2, (ICON_SIDE - height) / 2, width, height);
  bitmap.close();
  return canvas.toDataURL('image/png');
}
