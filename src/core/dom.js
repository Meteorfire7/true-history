/** Small DOM helpers. Markup is always built from nodes, never from strings. */

export const $ = id => /** @type {any} */ (document.getElementById(id));

/**
 * @param {string} tag
 * @param {Record<string, any>} [props] element properties
 * @param {...(Node | string)} children
 * @returns {any}
 */
export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** @param {string} name a class defined in icons.css */
export const icon = name => el('i', { className: `icon icon-${name}`, ariaHidden: 'true' });

/**
 * Makes `parent` hold exactly `nodes`, moving only what changed so that focus
 * and scroll position survive a redraw.
 */
export function syncChildren(parent, nodes) {
  const wanted = new Set(nodes);
  for (const child of [...parent.children]) if (!wanted.has(child)) child.remove();
  nodes.forEach((node, i) => {
    if (parent.children[i] !== node) parent.insertBefore(node, parent.children[i] ?? null);
  });
}
