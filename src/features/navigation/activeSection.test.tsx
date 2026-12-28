import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ThemeProvider } from '@/context/ThemeContext';
import { SECTIONS } from '@/data/sections';
import { JourneyProvider } from '@/features/journey';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubSystemTheme } from '@/test/systemTheme';
import Navbar from './Navbar';

let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  stubSystemTheme(false);
  ({ setOnScreen } = stubIntersectionObserver());
  render(
    <ThemeProvider>
      <JourneyProvider>
        <Navbar />
        {SECTIONS.map(({ id }) => <section key={id} id={id} />)}
      </JourneyProvider>
    </ThemeProvider>,
  );
});

afterEach(cleanup);

const highlighted = () =>
  screen.getAllByRole('link').filter((link) => link.hasAttribute('aria-current')).map((link) => link.textContent);

test('the menu highlights the section in view', () => {
  expect(highlighted()).toEqual(['About']);

  setOnScreen('#journey', true);
  expect(highlighted()).toEqual(['Journey']);

  // Leaving a section changes nothing until the next one arrives.
  setOnScreen('#journey', false);
  expect(highlighted()).toEqual(['Journey']);
  setOnScreen('#projects', true);
  expect(highlighted()).toEqual(['Projects']);
});

test('searching scrolls to Journey, unless it is in view', () => {
  const scrollIntoView = vi.fn();
  document.getElementById('journey')!.scrollIntoView = scrollIntoView;
  const search = (value: string) => fireEvent.change(screen.getByRole('textbox'), { target: { value } });

  setOnScreen('#projects', true);
  search('r');
  expect(scrollIntoView).toHaveBeenCalledOnce();

  setOnScreen('#journey', true);
  search('re');
  expect(scrollIntoView).toHaveBeenCalledOnce();
});
