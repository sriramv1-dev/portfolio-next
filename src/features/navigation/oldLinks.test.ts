import { renderHook } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { useOldLinks } from './useOldLinks';

afterEach(() => {
  window.location.hash = '';
});

test.each([
  ['#contact', '#about', '#journey'],
  ['#home', '#about', '#journey'],
  ['#about', '#about', '#journey'],
  ['#experience', '#journey', '#journey'],
  ['#skills', '#journey', '#journey'],
  ['#projects', '#projects', '#projects'],
])('%s leads to %s, and on web to %s', (hash, below, web) => {
  window.location.hash = hash;
  const { rerender } = renderHook(({ screen }) => useOldLinks(screen), {
    initialProps: { screen: 'wide' as 'wide' | 'web' },
  });
  expect(window.location.hash).toBe(below);

  window.location.hash = hash;
  rerender({ screen: 'web' });
  expect(window.location.hash).toBe(web);
});
