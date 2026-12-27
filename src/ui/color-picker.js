/** Saturation/value area, hue slider, HEX field and eyedropper. */
import { $ } from '../core/dom.js';
import { hexToHsv, hsvToHex } from '../look/colors.js';

const HEX = /^#[0-9a-f]{6}$/i;
const ARROWS = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] };
const clamp = n => Math.min(1, Math.max(0, n));

/**
 * @param {(key: string, hex: string, done: boolean) => void} onPick
 *   `done` is false while dragging (preview only)
 */
export function createColorPicker(onPick, onCancel) {
  const box = $('picker');
  const area = $('area');
  const state = { key: '', h: 0, s: 0, v: 0, dragging: false };

  function draw(keepText = false) {
    const hex = hsvToHex(state.h, state.s, state.v);
    area.style.backgroundColor = `hsl(${state.h} 100% 50%)`;
    Object.assign($('knob').style, {
      left: `${state.s * 100}%`, top: `${(1 - state.v) * 100}%`, backgroundColor: hex,
    });
    $('hue').value = String(Math.round(state.h));
    if (!keepText) $('hex').value = hex;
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
  const close = () => {
    box.hidden = true;
    openRow?.classList.remove('picking');
  };
  $('pickerSave').addEventListener('click', close);
  $('pickerCancel').addEventListener('click', () => { close(); onCancel(); });

  return {
    close,
    /** Opens under `row`, or closes if already open for the same setting. */
    toggle(key, current, row) {
      if (!box.hidden && state.key === key) { close(); return false; }
      close();
      openRow = row;
      row.classList.add('picking');
      state.key = key;
      set(current);
      draw();
      row.after(box);
      box.hidden = false;
      box.scrollIntoView({ block: 'nearest' });
      return true;
    },
  };
}
