/** Turns the settings into CSS variables and data attributes. */
import { $ } from '../core/dom.js';
import { inkFor, toHex } from './colors.js';

function setVar(name, value) {
  const { style } = document.documentElement;
  if (value) style.setProperty(name, value);
  else style.removeProperty(name);
}

let probe;
/** The hex value a CSS color expression currently resolves to. */
export function resolveColor(css) {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const node = document.body.appendChild(document.createElement('i'));
  node.style.color = css;
  probe.fillStyle = getComputedStyle(node).color;
  node.remove();
  probe.fillRect(0, 0, 1, 1);
  return toHex([...probe.getImageData(0, 0, 1, 1).data].slice(0, 3));
}

function applyColors(settings) {
  const root = document.documentElement;
  const { cBg, cCard, cText, pick, accent } = settings;
  const custom = accent === 'custom';
  setVar('--accent', custom && pick);
  setVar('--on-accent', custom && inkFor(pick));
  // With a custom surface, the color decides between light and dark.
  const surface = cCard || cBg;
  root.style.colorScheme = surface ? (inkFor(surface) === '#ffffff' ? 'dark' : 'light') : '';
  setVar('--bg', cBg);
  setVar('--card', cCard || (cBg && `color-mix(in srgb, light-dark(#000, #fff) 6%, ${cBg})`));
  setVar('--field', (cBg || cCard) && 'var(--card)');
  setVar('--text', cText || (surface && inkFor(surface)));
  setVar('--muted', (cText || surface) && 'color-mix(in srgb, var(--text) 68%, var(--card))');
}

function applyImage(settings, image) {
  const sizes = {
    cover: 'cover', contain: 'contain', stretch: '100% 100%',
    tile: `${settings.tileSize}% auto`, center: 'auto',
  };
  const layer = $('wallpaper');
  document.documentElement.dataset.image = image ? 'on' : 'off';
  Object.assign(layer.style, {
    backgroundImage: image ? `url("${image}")` : '',
    backgroundSize: sizes[settings.imgMode],
    backgroundRepeat: settings.imgMode === 'tile' ? 'repeat' : 'no-repeat',
    backgroundPosition: `center ${settings.imgPos}`,
    filter: settings.soft ? `blur(${settings.soft / 16}rem)` : '',
    inset: `${-settings.soft / 8}rem`, // hides the soft edges of the blur
  });
  $('veil').style.opacity = String(settings.dim / 100);
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
/** Battery almost empty and unplugged: the same point where Chrome starts saving energy. */
let lowBattery = false;
let wanted = 'auto';

function applyMotion() {
  // Automatic goes calm, not still, when the system or the battery asks for it.
  const calm = reducedMotion.matches || lowBattery;
  const levels = { auto: calm ? 'reduced' : 'full', complete: 'full', reduced: 'reduced', off: 'off' };
  document.documentElement.dataset.motion = levels[wanted] ?? 'off';
}
reducedMotion.addEventListener('change', applyMotion);
/** @type {any} */ (navigator).getBattery?.().then(battery => {
  const read = () => {
    lowBattery = !battery.charging && battery.level <= 0.2;
    applyMotion();
  };
  for (const type of ['chargingchange', 'levelchange']) battery.addEventListener(type, read);
  read();
}).catch(() => {});

export function applyLook(settings, image) {
  wanted = settings.motion;
  applyMotion();
  const root = document.documentElement;
  for (const key of ['theme', 'accent', 'density']) root.dataset[key] = settings[key];
  for (const key of ['domain', 'time', 'repeats', 'warnings', 'blur']) root.dataset[key] = settings[key] ? 'on' : 'off';
  setVar('--alpha', `${settings.alpha}%`);
  applyColors(settings);
  applyImage(settings, image);
}
