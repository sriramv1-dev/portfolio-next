import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ThemeProvider } from '@/context/ThemeContext';
import { stubSystemTheme } from '@/test/systemTheme';
import ThemeSwitcher from './ThemeSwitcher';

beforeEach(() => {
  localStorage.clear();
  stubSystemTheme(false);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('the theme switcher names its buttons and slider', () => {
  render(<ThemeSwitcher />, { wrapper: ThemeProvider });

  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
  expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Choose theme color' }));
  expect(screen.getByRole('slider', { name: 'Theme color' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Close color picker' }));
  expect(screen.queryByRole('slider')).toBeNull();
});
