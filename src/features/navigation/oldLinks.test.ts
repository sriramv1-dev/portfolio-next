import { renderHook } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { useOldLinks } from './useOldLinks';

afterEach(() => {
  window.location.hash = '';
});

test.each([
  ['#contact', '#about'],
  ['#home', '#about'],
  ['#experience', '#journey'],
  ['#skills', '#journey'],
  ['#projects', '#projects'],
])('%s leads to %s', (hash, expected) => {
  window.location.hash = hash;
  renderHook(() => useOldLinks());

  expect(window.location.hash).toBe(expected);
});
