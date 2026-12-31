import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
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

// Wide screens show the first set of links and phones the second.
const links = (set: 0 | 1) => within(screen.getAllByRole('navigation', { name: 'Sections' })[set]).getAllByRole('link');
const highlighted = (set: 0 | 1 = 0) =>
  links(set).filter((link) => link.getAttribute('aria-current') === 'location').map((link) => link.getAttribute('href'));

test('the links highlight the section in view', () => {
  expect(highlighted()).toEqual(['/#journey']);

  setOnScreen('#journey', true);
  expect(highlighted()).toEqual(['/#journey']);

  // Leaving a section changes nothing until the next one arrives.
  setOnScreen('#journey', false);
  expect(highlighted()).toEqual(['/#journey']);
  setOnScreen('#projects', true);
  expect(highlighted()).toEqual(['/#projects']);
});

test('phones have a named icon link to each section, and About counts as Journey', () => {
  expect(links(1).map((link) => [link.getAttribute('aria-label'), link.getAttribute('href')])).toEqual([
    ['Journey', '/#journey'],
    ['Projects', '/#projects'],
    ['Videos', '/#videos'],
  ]);

  expect(highlighted(1)).toEqual(['/#journey']);
  setOnScreen('#journey', true);
  expect(highlighted(1)).toEqual(['/#journey']);
  setOnScreen('#videos', true);
  expect(highlighted(1)).toEqual(['/#videos']);
});

test('the bar goes from SV to the search, the phone links and the theme, with no menu', () => {
  const controls = [...document.querySelectorAll('header > :not(nav:first-of-type) :is(a, input, button), header > a')];
  expect(controls.map((control) => control.getAttribute('aria-label'))).toEqual([
    'SV, back to top', 'Search skills', 'Journey', 'Projects', 'Videos', 'Switch to dark theme', 'Choose theme color',
  ]);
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
