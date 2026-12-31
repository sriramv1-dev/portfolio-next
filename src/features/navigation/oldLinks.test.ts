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
])('%s leads to %s on phones and %s from 768px', (hash, phone, wide) => {
  window.location.hash = hash;
  const { rerender } = renderHook(({ screen }) => useOldLinks(screen), {
    initialProps: { screen: 'phone' as 'phone' | 'wide' },
  });
  expect(window.location.hash).toBe(phone);

  window.location.hash = hash;
  rerender({ screen: 'wide' });
  expect(window.location.hash).toBe(wide);
});
