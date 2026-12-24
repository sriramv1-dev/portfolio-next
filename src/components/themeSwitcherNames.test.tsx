import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ThemeProvider } from '@/context/ThemeContext';
import { stubSystemTheme } from '@/test/systemTheme';
import ThemeSwitcherMobile from './ThemeSwitcherMobile';
import ThemeSwitcherTablet from './ThemeSwitcherTablet';
import ThemeSwitcherWeb from './ThemeSwitcherWeb';

beforeEach(() => {
  localStorage.clear();
  stubSystemTheme(false);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test.each([
  ['web', ThemeSwitcherWeb],
  ['tablet', ThemeSwitcherTablet],
  ['mobile', ThemeSwitcherMobile],
])('the %s theme switcher names its buttons and slider', (_size, ThemeSwitcher) => {
  render(<ThemeSwitcher />, { wrapper: ThemeProvider });

  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
  expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Choose theme color' }));
  expect(screen.getByRole('slider', { name: 'Theme color' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Close color picker' }));
  expect(screen.queryByRole('slider')).toBeNull();
});
