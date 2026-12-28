/** How much may move right now, and the animations that need code. */

import { $ } from '../core/dom.js';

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

/** What slides to its new place when the spacing changes, and what moves inside a row. */
const BLOCKS = '#list :is(.header, .row, .show-more)';
const PARTS = '.title, .meta, a > :first-child, time, .row > :is(input, .btn), .header > *';

/**
 * Applies a change of spacing. The new layout is worked out once, then what is on
 * screen glides from where it was: moving boxes is cheap, laying out every row
 * again on each frame is what stutters.
 * @param {() => void} change
 */
// Reduced motion moves nothing: the list fades out, changes unseen and fades back.
function blink(change) {
  const list = $('list');
  const out = list.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in', fill: 'forwards' });
  out.onfinish = () => {
    change();
    list.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, easing: 'ease-out' });
    out.cancel();
  };
}

export function glide(change) {
  if (motionLevel() === 'reduced' && !document.hidden) { blink(change); return; }
  if (motionLevel() !== 'full') { change(); return; }
  // Asked once: reading it for every line restyled the page each time.
  const font = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const inRem = pixels => `${pixels / font}rem`;
  const before = new Map();
  for (const block of document.querySelectorAll(BLOCKS)) {
    const box = block.getBoundingClientRect();
    if (box.top > innerHeight * 1.4) break;
    if (!box.height || box.bottom < -innerHeight * 0.4) continue;
    const parts = [...block.querySelectorAll(PARTS)].map(part => [part, part.getBoundingClientRect()]);
    before.set(block, { box, parts });
  }
  change();
  const timing = { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' };
  const slide = (node, x, y) => {
    if (Math.abs(x) >= 0.5 || Math.abs(y) >= 0.5) node.animate([{ translate: `${inRem(x)} ${inRem(y)}` }, { translate: '0rem 0rem' }], timing);
  };
  // Read every new position before anything starts to move.
  const moves = [], arriving = [];
  for (const [block, { box, parts }] of before) {
    const now = block.getBoundingClientRect();
    const dx = box.left - now.left, dy = box.top - now.top;
    moves.push([block, 0, dy]);
    for (const [part, was] of parts) {
      const is = part.getBoundingClientRect();
      if (!is.width) continue;
      const x = was.left - is.left - dx, y = was.top - is.top - dy;
      // The address line moves between under the title and beside it: sliding
      // there would cross the title, so it fades in where it now belongs.
      if (part.matches('.meta') && Math.abs(x) > is.height) arriving.push(part);
      else moves.push([part, x, y]);
    }
  }
  for (const move of moves) slide(...move);
  for (const part of arriving) part.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], timing);
}

/** New content comes in from transparent. */
export function fadeIn(node) {
  if (motionLevel() !== 'off') node.animate([{ opacity: 0 }, {}], { duration: 380, easing: 'ease' });
}
