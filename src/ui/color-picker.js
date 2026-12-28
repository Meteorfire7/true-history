/** Saturation/value area, hue slider, HEX field and eyedropper. */
import { $ } from '../core/dom.js';
import { hexToHsv, hsvToHex } from '../look/colors.js';
import { motionLevel } from './motion.js';

const HEX = /^#[0-9a-f]{6}$/i;
const ARROWS = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] };
const clamp = n => Math.min(1, Math.max(0, n));

/**
 * @param {(key: string, hex: string, done: boolean) => void} onPick
 *   `done` is false while dragging (preview only)
 * @param {() => void} onCancel
 * @param {() => void} onShow called whenever the picker moves or changes color
 */
export function createColorPicker(onPick, onCancel, onShow) {
  const box = $('picker');
  const area = $('area');
  const state = { key: '', hex: '', h: 0, s: 0, v: 0, dragging: false };

  function draw(keepText = false) {
    const hex = hsvToHex(state.h, state.s, state.v);
    area.style.backgroundColor = `hsl(${state.h} 100% 50%)`;
    Object.assign($('knob').style, {
      left: `${state.s * 100}%`, top: `${(1 - state.v) * 100}%`, backgroundColor: hex,
    });
    $('hue').value = String(Math.round(state.h));
    if (!keepText) $('hex').value = hex;
    state.hex = hex;
    return hex;
  }
  const emit = (done, keepText) => onPick(state.key, draw(keepText), done);
  const set = hex => { [state.h, state.s, state.v] = hexToHsv(hex); };

  function drag(event) {
    const rect = area.getBoundingClientRect();
    state.s = clamp((event.clientX - rect.left) / rect.width);
    state.v = 1 - clamp((event.clientY - rect.top) / rect.height);
    emit(false);
  }
  area.addEventListener('pointerdown', event => {
    state.dragging = true;
    area.setPointerCapture(event.pointerId);
    drag(event);
  });
  area.addEventListener('pointermove', event => { if (state.dragging) drag(event); });
  for (const type of ['pointerup', 'pointercancel']) {
    area.addEventListener(type, () => {
      if (state.dragging) { state.dragging = false; emit(true); }
    });
  }
  area.addEventListener('keydown', event => {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    state.s = clamp(state.s + step[0]);
    state.v = clamp(state.v + step[1]);
    emit(true);
  });
  $('hue').addEventListener('input', () => { state.h = Number($('hue').value); emit(false); });
  $('hue').addEventListener('change', () => emit(true));
  $('hex').addEventListener('input', () => {
    const hex = $('hex').value.trim().replace(/^#?/, '#');
    if (!HEX.test(hex)) return;
    set(hex);
    emit(true, true);
  });

  const EyeDropper = /** @type {any} */ (window).EyeDropper;
  $('dropper').hidden = !EyeDropper;
  $('dropper').addEventListener('click', async () => {
    try {
      const { sRGBHex } = await new EyeDropper().open();
      if (!HEX.test(sRGBHex)) return;
      set(sRGBHex);
      emit(true);
    } catch { /* closed with Esc */ }
  });

  let openRow = null;
  let closing = null;

  /** Grows or folds the picker, unless animations are off. */
  function slide(opening) {
    const level = motionLevel();
    if (level === 'off') return null;
    if (level === 'reduced') return box.animate({ opacity: opening ? [0, 1] : [1, 0] }, { duration: 200 });
    const folded = { height: '0rem', opacity: 0, paddingBlock: '0rem' };
    const open = { height: getComputedStyle(box).height, opacity: 1 };
    box.style.overflow = 'hidden';
    const animation = box.animate(opening ? [folded, open] : [open, folded],
      { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
    animation.addEventListener('finish', () => { box.style.overflow = ''; });
    return animation;
  }

  /** @param {boolean} [now] without the closing animation */
  function close(now = false) {
    openRow?.classList.remove('picking');
    if (box.hidden || (closing && !now)) return;
    closing?.cancel();
    closing = now ? null : slide(false);
    if (!closing) { box.hidden = true; return; }
    closing.addEventListener('finish', () => { box.hidden = true; closing = null; });
  }
  $('pickerSave').addEventListener('click', () => close());
  $('pickerCancel').addEventListener('click', () => { close(); onCancel(); });

  return {
    close,
    get key() { return box.hidden || closing ? '' : state.key; },
    get hex() { return state.hex; },
    /** Shows a color chosen elsewhere, e.g. a saved one. */
    show(hex) { set(hex); draw(); },
    /** Opens under `row`, or closes if already open for the same setting. */
    toggle(key, current, row) {
      if (!box.hidden && !closing && state.key === key) { close(); return false; }
      close(true);
      openRow = row;
      row.classList.add('picking');
      state.key = key;
      set(current);
      draw();
      row.after(box);
      box.hidden = false;
      onShow();
      const animation = slide(true);
      const reveal = () => box.scrollIntoView({ block: 'nearest', behavior: animation ? 'smooth' : 'auto' });
      if (animation) animation.addEventListener('finish', reveal);
      else reveal();
      return true;
    },
  };
}
