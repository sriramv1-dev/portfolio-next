import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { JourneyProvider, JourneySection, SkillSearch } from '@/features/journey';
import { stubAnimation } from '@/test/animation';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubMedia } from '@/test/media';
import AboutFigure from './AboutFigure';

const WIDE = '(min-width: 768px)';
const scrollIntoView = vi.fn();

let playOneSecond: ReturnType<typeof stubAnimation>['playOneSecond'];
let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  ({ playOneSecond } = stubAnimation());
  ({ setOnScreen } = stubIntersectionObserver());
  stubMedia(WIDE);
  Element.prototype.scrollIntoView = scrollIntoView; // jsdom doesn't have it.
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  scrollIntoView.mockClear();
  location.hash = '';
});

const renderAbout = () =>
  render(
    <JourneyProvider>
      <SkillSearch />
      <AboutFigure />
      <JourneySection />
    </JourneyProvider>,
  );
const orbit = () => within(screen.getByRole('group', { name: 'Skills in orbit, each opens in Journey' }));
const skill = (name: string) => orbit().getByRole('button', { name });
const searchBox = () => screen.getByRole('textbox', { name: 'Search skills' }) as HTMLInputElement;
const status = () => screen.getByRole('status').textContent;

test('the orbit takes the place of the drawing, which stays for the Portfolio card', () => {
  renderAbout();
  setOnScreen('svg', true);

  expect(orbit().getByText('Frontend')).toBeTruthy();
  expect(playOneSecond()).toBe(true);
  expect(document.querySelector('#character')!.closest('[data-replaced]')).not.toBeNull();
});

test('phones have only the drawing', () => {
  stubMedia('(max-width: 767px)');
  renderAbout();

  expect(screen.queryByRole('group', { name: /^Skills in orbit/ })).toBeNull();
  expect(document.querySelector('[data-replaced]')).toBeNull();
});

test('a skill scrolls to Journey and searches for itself, replacing an earlier search', () => {
  renderAbout();
  fireEvent.change(searchBox(), { target: { value: 'kafka' } });

  fireEvent.click(skill('NestJS'));
  expect(location.hash).toBe('#journey');
  expect(searchBox().value).toBe('NestJS');
  expect(status()).toBe('NestJS · used at DATIS');

  // After scrolling back by hand, the hash is still #journey.
  expect(scrollIntoView).not.toHaveBeenCalled();
  fireEvent.keyDown(skill('AWS'), { key: 'Enter' });
  expect(scrollIntoView).toHaveBeenCalledOnce();
  expect(status()).toBe('AWS · used at Teladoc, DATIS');
});
