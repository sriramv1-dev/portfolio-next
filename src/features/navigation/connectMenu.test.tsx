import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { ThemeProvider } from '@/context/ThemeContext';
import { SECTIONS } from '@/data/sections';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubSystemTheme } from '@/test/systemTheme';
import Navbar from './Navbar';

let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  stubSystemTheme(false);
  ({ setOnScreen } = stubIntersectionObserver());
  render(
    <ThemeProvider>
      <Navbar />
      {SECTIONS.map(({ id }) => <section key={id} id={id} />)}
      <button>Outside</button>
    </ThemeProvider>,
  );
});

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

const button = () => screen.queryByRole('button', { name: "Let's connect" });
const panel = () => screen.queryByRole('group', { name: 'Contact options' });

function openPanel() {
  setOnScreen('#journey', true);
  fireEvent.click(button()!);
  expect(panel()).not.toBeNull();
  expect(button()!.getAttribute('aria-expanded')).toBe('true');
}

test('the button is hidden while About is in view', () => {
  expect(button()).toBeNull();

  openPanel();

  setOnScreen('#about', true);
  expect(button()).toBeNull();
  expect(panel()).toBeNull();
});

test('the panel holds the four actions', () => {
  openPanel();

  const controls = [...panel()!.querySelectorAll('button, a')].map(({ textContent }) => textContent);
  expect(controls).toEqual(['Copy email', 'Resume', 'LinkedIn', 'GitHub']);
});

test('Escape closes the panel and returns to its button', () => {
  openPanel();
  screen.getByRole('link', { name: 'GitHub' }).focus();

  fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
  expect(panel()).toBeNull();
  expect(document.activeElement).toBe(button());
});

test('a click or focus outside closes the panel, and one inside does not', () => {
  const outside = screen.getByRole('button', { name: 'Outside' });
  openPanel();

  fireEvent.pointerDown(screen.getByRole('link', { name: 'GitHub' }));
  expect(panel()).not.toBeNull();
  fireEvent.pointerDown(outside);
  expect(panel()).toBeNull();

  openPanel();
  fireEvent.focusIn(outside);
  expect(panel()).toBeNull();
});
