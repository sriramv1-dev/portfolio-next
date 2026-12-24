import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ThemeProvider } from '@/context/ThemeContext';
import Navbar from './Navbar';

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(max-width: 767px)',
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(cleanup);

test('the phone menu opens and closes with named buttons', () => {
  render(<Navbar />, { wrapper: ThemeProvider });

  fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
  expect(screen.getByRole('link', { name: 'Contact' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
  expect(screen.queryByRole('link', { name: 'Contact' })).toBeNull();
});

test('the phone menu holds keyboard focus until Escape closes it', () => {
  render(<Navbar />, { wrapper: ThemeProvider });
  const menuButton = screen.getByRole('button', { name: 'Open menu' });

  fireEvent.click(menuButton);
  const closeButton = screen.getByRole('button', { name: 'Close menu' });
  const lastLink = screen.getByRole('link', { name: 'Projects' });
  expect(document.activeElement).toBe(closeButton);

  fireEvent.keyDown(closeButton, { key: 'Tab', shiftKey: true });
  expect(document.activeElement).toBe(lastLink);
  fireEvent.keyDown(lastLink, { key: 'Tab' });
  expect(document.activeElement).toBe(closeButton);

  fireEvent.keyDown(closeButton, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(menuButton);
});
