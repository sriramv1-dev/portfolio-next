import { useEffect, useRef, useState } from 'react';

/** Moves a sideways row of cards, and knows when it has reached either end. */
export function useShelf(isOpen: boolean) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !isOpen) return;

    const update = () => {
      // Positions can be a fraction of a pixel short of the end.
      setIsAtStart(row.scrollLeft <= 1);
      setIsAtEnd(row.scrollLeft >= row.scrollWidth - row.clientWidth - 1);
    };
    update();
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      row.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isOpen]);

  /** Moves by the number of whole cards in view. */
  const move = (direction: -1 | 1) => {
    const row = rowRef.current;
    if (!row) return;
    const [first, second] = row.children as HTMLCollectionOf<HTMLElement>;
    const step = second ? second.offsetLeft - first.offsetLeft : row.clientWidth;
    const gap = step - first.offsetWidth;
    // Cards also show in the padding on both sides, but only partly.
    const width = row.clientWidth - 2 * (parseFloat(getComputedStyle(row).paddingLeft) || 0);
    const cards = Math.max(1, Math.floor((width + gap) / step));
    row.scrollBy({ left: direction * cards * step });
  };

  return { rowRef, isAtStart, isAtEnd, move };
}
