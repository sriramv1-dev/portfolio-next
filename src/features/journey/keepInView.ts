/** Between the top bar and the row. */
const GAP = 6;

/**
 * Scrolls just enough to show a row between the top and bottom bars, as it will be once open or closed. Rows
 * move while they open and close, so this works from their final sizes. A row higher than the window shows its top.
 */
export function keepInView(list: HTMLElement, row: number, isOpen: boolean) {
  const item = list.children[row] as HTMLElement;
  const rowHeight = item.querySelector('button')!.offsetHeight;
  const top = list.getBoundingClientRect().top + row * rowHeight;
  const height = rowHeight + (isOpen ? item.querySelector('[data-open] > div')!.scrollHeight : 0);

  // The space html keeps free for the two bars
  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement);
  const above = top - (parseFloat(scrollPaddingTop) || 0) - GAP;
  const below = top + height - (window.innerHeight - (parseFloat(scrollPaddingBottom) || 0));

  if (above < 0) window.scrollBy({ top: above });
  else if (below > 0) window.scrollBy({ top: Math.min(above, below) });
}
