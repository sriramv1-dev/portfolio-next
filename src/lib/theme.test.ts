import { afterEach, expect, test, vi } from 'vitest';
import { stubSystemTheme } from '@/test/systemTheme';
import { themeInitScript } from './theme';

const root = document.documentElement;

function runInitScript() {
  new Function(themeInitScript)();
}

afterEach(() => {
  localStorage.clear();
  root.removeAttribute('color-scheme');
  root.removeAttribute('style');
  vi.unstubAllGlobals();
});

test.each([
  { saved: null, isSystemDark: true, expected: 'dark' },
  { saved: null, isSystemDark: false, expected: 'light' },
  { saved: 'light', isSystemDark: true, expected: 'light' },
  { saved: 'dark', isSystemDark: false, expected: 'dark' },
  { saved: 'invalid', isSystemDark: true, expected: 'dark' },
])('sets $expected when saved is $saved and system dark is $isSystemDark', ({ saved, isSystemDark, expected }) => {
  stubSystemTheme(isSystemDark);
  if (saved) {
    localStorage.setItem('portfilio.theme', saved);
  }

  runInitScript();

  expect(root.getAttribute('color-scheme')).toBe(expected);
});

test.each([
  { saved: '210', expected: '210' },
  { saved: '0', expected: '0' },
  { saved: '999', expected: '' },
  { saved: 'blue', expected: '' },
])('restores a saved hue of $saved as "$expected"', ({ saved, expected }) => {
  stubSystemTheme(false);
  localStorage.setItem('portfolio.hue', saved);

  runInitScript();

  expect(root.style.getPropertyValue('--_hue')).toBe(expected);
});
