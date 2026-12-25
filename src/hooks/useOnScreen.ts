import { useEffect, useState, type RefObject } from 'react';

/** Whether any part of the element is in the window. False until it is known. */
export function useOnScreen(element: RefObject<Element | null>): boolean {
  const [isOnScreen, setIsOnScreen] = useState(false);

  useEffect(() => {
    if (!element.current) return;
    const observer = new IntersectionObserver((entries) => {
      setIsOnScreen(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(element.current);
    return () => observer.disconnect();
  }, [element]);

  return isOnScreen;
}
