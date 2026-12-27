/**
 * The highlight behind the chosen option of each choice group. It is one shape
 * that moves, so changing the choice makes it slide, also from row to row.
 */

export function slidingPills(root) {
  const groups = [...root.querySelectorAll('.chips')];

  function place(group) {
    const label = group.querySelector('input:checked')?.parentElement;
    if (!label?.offsetWidth) {
      // Hidden or nothing chosen: the next placement must not slide in from afar.
      group.classList.remove('placed', 'ready');
      return;
    }
    const unit = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const boxes = { '--x': label.offsetLeft, '--y': label.offsetTop, '--w': label.offsetWidth, '--h': label.offsetHeight };
    for (const [name, size] of Object.entries(boxes)) group.style.setProperty(name, `${size / unit}rem`);
    if (group.classList.contains('placed')) group.classList.add('ready');
    group.classList.add('placed');
  }

  const watcher = new ResizeObserver(entries => {
    const touched = new Set(entries.map(entry => entry.target.closest('.chips')));
    for (const group of touched) place(group);
  });
  for (const group of groups) {
    for (const node of [group, ...group.children]) watcher.observe(node);
  }
  return () => groups.forEach(place);
}
