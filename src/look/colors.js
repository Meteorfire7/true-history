/** Color math, no DOM. */

export const toHex = rgb => '#' + rgb.map(n => Math.round(n).toString(16).padStart(2, '0')).join('');

export const fromHex = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

export function hsvToHex(h, s, v) {
  const channel = n => {
    const k = (n + h / 60) % 6;
    return 255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return toHex([channel(5), channel(3), channel(1)]);
}

export function hexToHsv(hex) {
  const [r, g, b] = fromHex(hex).map(n => n / 255);
  const v = Math.max(r, g, b);
  const d = v - Math.min(r, g, b);
  let h = 0;
  if (d) h = v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, v ? d / v : 0, v];
}

function luminance(hex) {
  const [r, g, b] = fromHex(hex).map(n => {
    const c = n / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two hex colors. */
export function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/** Black or white, whichever reads better on the color. */
export const inkFor = hex => (contrast(hex, '#111111') > contrast(hex, '#ffffff') ? '#111111' : '#ffffff');
