import { vi } from 'vitest';

/** Stands in for matchMedia, which jsdom doesn't have. Only the given queries match. */
export function stubMedia(...matching: string[]) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matching.includes(query),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}
