import { vi } from 'vitest';

/** Stands in for the OS light/dark setting, which jsdom doesn't provide. */
export function stubSystemTheme(initiallyDark: boolean) {
  let isDark = initiallyDark;
  const listeners = new Set<() => void>();

  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return isDark;
    },
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }));

  return {
    change: (nextIsDark: boolean) => {
      isDark = nextIsDark;
      listeners.forEach((listener) => listener());
    },
  };
}
