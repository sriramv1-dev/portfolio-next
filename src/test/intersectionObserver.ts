import { act } from '@testing-library/react';
import { vi } from 'vitest';

/** Stands in for IntersectionObserver, which jsdom doesn't have. */
export function stubIntersectionObserver() {
  const observers = new Set<{ callback: IntersectionObserverCallback; targets: Set<Element> }>();

  vi.stubGlobal('IntersectionObserver', class {
    entry;
    constructor(callback: IntersectionObserverCallback) {
      this.entry = { callback, targets: new Set<Element>() };
      observers.add(this.entry);
    }
    observe(target: Element) {
      this.entry.targets.add(target);
    }
    disconnect() {
      observers.delete(this.entry);
    }
  });

  return {
    /** Reports every observed element that matches as on or off screen. */
    setOnScreen: (selector: string, isIntersecting: boolean) =>
      act(() =>
        observers.forEach(({ callback, targets }) => {
          const entries = [...targets]
            .filter((target) => target.matches(selector))
            .map((target) => ({ target, isIntersecting }) as unknown as IntersectionObserverEntry);
          if (entries.length > 0) callback(entries, {} as IntersectionObserver);
        }),
      ),
  };
}
