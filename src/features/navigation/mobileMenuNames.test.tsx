import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ThemeProvider } from '@/context/ThemeContext';
import Navbar from './Navbar';

test('the phone menu opens and closes with named buttons', () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(max-width: 767px)',
    addEventListener: () => {},
    removeEventListener: () => {},
  }));

  render(<Navbar />, { wrapper: ThemeProvider });

  fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
  expect(screen.getByRole('link', { name: 'Contact' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
  expect(screen.queryByRole('link', { name: 'Contact' })).toBeNull();
});
