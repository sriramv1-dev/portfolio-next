import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { stubSystemTheme } from '@/test/systemTheme';
import { ThemeProvider, useTheme } from './ThemeContext';

const STORAGE_KEY = 'portfilio.theme';

function Consumer() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>{theme}</button>;
}

function renderTheme() {
  render(
    <ThemeProvider>
      <Consumer />
    </ThemeProvider>,
  );
  return screen.getByRole('button');
}

function expectTheme(button: HTMLElement, theme: string) {
  expect(button.textContent).toBe(theme);
  expect(document.documentElement.getAttribute('color-scheme')).toBe(theme);
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute('color-scheme');
  vi.unstubAllGlobals();
});

test('applies the saved theme over the system theme and persists a toggle', () => {
  stubSystemTheme(false);
  localStorage.setItem(STORAGE_KEY, 'dark');

  const button = renderTheme();
  expectTheme(button, 'dark');

  fireEvent.click(button);

  expectTheme(button, 'light');
  expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
});

test.each([
  { system: 'dark', isDark: true, toggled: 'light' },
  { system: 'light', isDark: false, toggled: 'dark' },
])('uses the $system system theme when none is saved, and one click changes it', ({ system, isDark, toggled }) => {
  stubSystemTheme(isDark);

  const button = renderTheme();
  expectTheme(button, system);
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

  fireEvent.click(button);

  expectTheme(button, toggled);
  expect(localStorage.getItem(STORAGE_KEY)).toBe(toggled);
});

test('follows system theme changes only until a theme is chosen', () => {
  const system = stubSystemTheme(false);
  const button = renderTheme();

  act(() => system.change(true));
  expectTheme(button, 'dark');

  fireEvent.click(button);
  act(() => system.change(false));
  act(() => system.change(true));
  expectTheme(button, 'light');
});
