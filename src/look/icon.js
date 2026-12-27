/**
 * Draws the toolbar icon in the user's colors, or from their own picture. Used
 * by the service worker for the toolbar and by Settings for the preview.
 */

export const ICON_SIZES = [16, 24, 32, 48, 128];

/** The grays of Chrome's own History icon, for a dark and a light toolbar. */
const CHROME_GRAY = { dark: '#e0e0e0', light: '#474747' };

/**
 * @param {Record<string, any>} settings
 * @returns {string[] | null} one color, two for a gradient, or null when nothing is painted
 */
export function iconColors(settings) {
  const { iconStyle, iconColor1, iconColor2, iconDark } = settings;
  if (iconStyle === 'chrome') return [iconDark ? CHROME_GRAY.dark : CHROME_GRAY.light];
  if (iconStyle === 'white') return ['#ffffff'];
  if (iconStyle === 'black') return ['#000000'];
  if (iconStyle === 'custom') return [iconColor1, iconColor2].filter(Boolean);
  return null;
}

/** A data URL to a Blob by hand: the content security policy forbids fetching it. */
function toBlob(dataUrl) {
  const [head, body] = dataUrl.split(',');
  const bytes = Uint8Array.from(atob(body), char => char.charCodeAt(0));
  return new Blob([bytes], { type: head.slice(5, head.indexOf(';')) });
}

const bitmaps = new Map();
async function shape(size) {
  if (!bitmaps.has(size)) {
    const response = await fetch(chrome.runtime.getURL(`icons/app/icon${size}.png`));
    bitmaps.set(size, await createImageBitmap(await response.blob()));
  }
  return bitmaps.get(size);
}

/**
 * @param {number} size one of ICON_SIZES
 * @param {Record<string, any>} settings
 * @param {string} picture the user's own icon as a data URL, or ''
 * @returns {Promise<ImageData>}
 */
export async function drawIcon(size, settings, picture) {
  const canvas = new OffscreenCanvas(size, size);
  const context = /** @type {OffscreenCanvasRenderingContext2D} */ (canvas.getContext('2d'));
  if (settings.iconStyle === 'image' && picture) {
    const bitmap = await createImageBitmap(toBlob(picture), { resizeWidth: size, resizeHeight: size, resizeQuality: 'high' });
    context.drawImage(bitmap, 0, 0);
  } else {
    context.drawImage(await shape(size), 0, 0);
    const colors = iconColors(settings);
    if (colors) {
      // Keeps the shape and replaces only its color.
      context.globalCompositeOperation = 'source-in';
      const fill = context.createLinearGradient(0, 0, 0, size);
      fill.addColorStop(0, colors[0]);
      fill.addColorStop(1, colors[1] ?? colors[0]);
      context.fillStyle = fill;
      context.fillRect(0, 0, size, size);
    }
  }
  return context.getImageData(0, 0, size, size);
}
