import { act, cleanup, renderHook } from '@testing-library/react';
import type { ChangeEvent } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ThemeProvider } from '@/context/ThemeContext';
import { stubSystemTheme } from '@/test/systemTheme';
import { useThemeSwitcher } from './useThemeSwitcher';

const root = document.documentElement;

beforeEach(() => {
  stubSystemTheme(false);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  root.removeAttribute('style');
  vi.unstubAllGlobals();
});

test('opens the hue slider at the page hue and saves a change', () => {
  root.style.setProperty('--_hue', '100');
  const { result } = renderHook(() => useThemeSwitcher(), { wrapper: ThemeProvider });

  act(() => result.current.setIsColorPicking(true));
  expect(result.current.hue).toBe(100);

  act(() =>
    result.current.handleHueChange({ target: { value: '210' } } as ChangeEvent<HTMLInputElement>),
  );

  expect(result.current.hue).toBe(210);
  expect(root.style.getPropertyValue('--_hue')).toBe('210');
  expect(localStorage.getItem('portfolio.hue')).toBe('210');
});
