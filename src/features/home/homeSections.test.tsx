import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import HomeSections from './HomeSections';

function setPhone(isPhone: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: isPhone && query === '(max-width: 767px)',
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const expanded = () => screen.getAllByRole('button').map((button) => button.getAttribute('aria-expanded'));

test('on phones the cards are an accordion with every card open', () => {
  setPhone(true);
  render(<HomeSections />);

  expect(expanded()).toEqual(['true', 'true', 'true']);
  const education = screen.getByRole('button', { name: 'Education' });
  const content = document.getElementById(education.getAttribute('aria-controls')!)!;
  expect(content.hidden).toBe(false);

  fireEvent.click(education);
  expect(expanded()).toEqual(['true', 'false', 'true']);
  expect(content.hidden).toBe(true);

  fireEvent.click(education);
  expect(expanded()).toEqual(['true', 'true', 'true']);
});

test('on wider screens every card is open and has no button', () => {
  setPhone(false);
  render(<HomeSections />);

  expect(screen.queryAllByRole('button')).toHaveLength(0);
  expect(document.querySelectorAll('[hidden]')).toHaveLength(0);
});
