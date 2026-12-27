import { useEffect, useRef, useState } from 'react';

/** Moves a sideways row of cards, and knows when it has reached either end. */
export function useShelf() {
  const shelfRef = useRef<HTMLUListElement>(null);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);

  useEffect(() => {
    const shelf = shelfRef.current!;
    const update = () => {
      // Positions can be a fraction of a pixel short of the end.
      setIsAtStart(shelf.scrollLeft <= 1);
      setIsAtEnd(shelf.scrollLeft >= shelf.scrollWidth - shelf.clientWidth - 1);
    };
    update();
    shelf.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      shelf.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  /** Moves by the number of whole cards in view. */
  const move = (direction: -1 | 1) => {
    const shelf = shelfRef.current!;
    const [first, second] = shelf.children as HTMLCollectionOf<HTMLElement>;
    const step = second ? second.offsetLeft - first.offsetLeft : shelf.clientWidth;
    const gap = step - first.offsetWidth;
    // Cards also show in the padding on both sides, but only partly.
    const width = shelf.clientWidth - 2 * (parseFloat(getComputedStyle(shelf).paddingLeft) || 0);
    const cards = Math.max(1, Math.floor((width + gap) / step));
    shelf.scrollBy({ left: direction * cards * step });
  };

  return { shelfRef, isAtStart, isAtEnd, move };
}
