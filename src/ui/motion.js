/** How much may move right now, and the animations that need code. */

/** 'full', 'reduced' or 'off' (set by look/apply.js). */
export const motionLevel = () => document.documentElement.dataset.motion;

/** Starts and ends gently, so nothing seems to jump. */
const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
/** A measured length as a relative one. */
const rem = pixels => `${pixels / parseFloat(getComputedStyle(document.documentElement).fontSize)}rem`;

/**
 * Takes an element out: it slides away, then its space closes, so what follows
 * glides up instead of jumping. Reduced motion only fades it.
 * @param {HTMLElement} node
 * @returns {Promise<unknown>}
 */
export function animateOut(node) {
  const level = motionLevel();
  if (level === 'off') return Promise.resolve();
  if (level === 'reduced') {
    return node.animate({ opacity: 0 }, { duration: 160, fill: 'forwards' }).finished;
  }
  const style = getComputedStyle(node);
  const size = {
    height: rem(parseFloat(style.height)), minHeight: style.minHeight,
    paddingBlock: style.paddingBlock, marginBlockStart: style.marginBlockStart,
  };
  const away = document.documentElement.dir === 'rtl' ? '-35%' : '35%';
  node.style.overflow = 'clip';
  return node.animate([
    { ...size, opacity: 1, translate: '0 0', easing: EASE },
    { ...size, opacity: 0, translate: `${away} 0`, offset: 0.4, easing: EASE },
    { height: '0rem', minHeight: '0rem', paddingBlock: '0rem', marginBlockStart: '0rem', opacity: 0, translate: `${away} 0` },
  ], { duration: 520, fill: 'forwards' }).finished;
}

/**
 * Grows an element from nothing, or folds it away and keeps it folded until the
 * caller cancels the animation. Anything taller than the window is cut to it:
 * the rest is out of sight anyway, and the motion stays readable.
 */
export function animateHeight(node, opening) {
  const height = rem(Math.min(node.offsetHeight, innerHeight));
  const folded = { height: '0rem', opacity: 0, overflow: 'clip' };
  const open = { height, opacity: 1, overflow: 'clip' };
  return node.animate(opening ? [folded, open] : [open, folded],
    { duration: 400, easing: EASE, fill: opening ? 'none' : 'forwards' });
}

/** A small bounce for a number or picture that just changed. */
export function bump(node, pseudoElement) {
  if (motionLevel() !== 'full') return;
  node.animate([{ scale: 0.6 }, { scale: 1.2, offset: 0.6 }, { scale: 1 }],
    { duration: 420, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement });
}

let easing = 0;
/**
 * For a moment, lets colors and row sizes travel to their new values instead of jumping.
 * Call it right before changing them; `settled` runs once they have arrived.
 */
export function easeInto(settled) {
  if (motionLevel() === 'off') return;
  const root = document.documentElement;
  root.dataset.easing = '';
  clearTimeout(easing);
  easing = setTimeout(() => { delete root.dataset.easing; settled?.(); }, 450);
}

/** New content comes in from transparent. */
export function fadeIn(node) {
  if (motionLevel() !== 'off') node.animate([{ opacity: 0 }, {}], { duration: 380, easing: 'ease' });
}
