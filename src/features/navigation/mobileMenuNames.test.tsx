import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ThemeProvider } from '@/context/ThemeContext';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import Navbar from './Navbar';

beforeEach(() => {
  stubIntersectionObserver();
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
  const menu = within(screen.getByRole('dialog', { name: 'Menu' }));
  expect(menu.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
    '/#home', '/#experience', '/#skills', '/#projects', '/#contact',
  ]);

  fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('the phone menu holds keyboard focus until Escape closes it', () => {
  render(<Navbar />, { wrapper: ThemeProvider });
  const menuButton = screen.getByRole('button', { name: 'Open menu' });

  fireEvent.click(menuButton);
  const closeButton = screen.getByRole('button', { name: 'Close menu' });
  const lastLink = within(screen.getByRole('dialog')).getByRole('link', { name: 'Contact' });
  expect(document.activeElement).toBe(closeButton);

  fireEvent.keyDown(closeButton, { key: 'Tab', shiftKey: true });
  expect(document.activeElement).toBe(lastLink);
  fireEvent.keyDown(lastLink, { key: 'Tab' });
  expect(document.activeElement).toBe(closeButton);

  fireEvent.keyDown(closeButton, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(menuButton);
});
