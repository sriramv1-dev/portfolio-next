import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';

const STORAGE_KEY = 'portfilio.theme';

function Consumer() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>{theme}</button>;
}

afterEach(cleanup);

test('applies the saved theme and persists a toggle', () => {
  localStorage.setItem(STORAGE_KEY, 'dark');

  render(
    <ThemeProvider>
      <Consumer />
    </ThemeProvider>,
  );

  const button = screen.getByRole('button');
  expect(button.textContent).toBe('dark');
  expect(document.documentElement.getAttribute('color-scheme')).toBe('dark');

  fireEvent.click(button);

  expect(button.textContent).toBe('light');
  expect(document.documentElement.getAttribute('color-scheme')).toBe('light');
  expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
});
