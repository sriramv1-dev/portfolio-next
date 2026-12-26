import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { SkillSearchProvider, SkillsView } from '@/features/skills';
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
    <SkillSearchProvider>
      <AboutFigure />
      <SkillsView />
    </SkillSearchProvider>,
  );
const orbit = () => within(screen.getByRole('group', { name: 'Skills in orbit, each opens in Skills' }));
const skill = (name: string) => orbit().getByRole('button', { name });
const searchBox = () => screen.getByRole('textbox', { name: 'Search skills' }) as HTMLInputElement;
const status = () => screen.getByRole('status').textContent;

test('the orbit takes the place of the drawing, which stays for the Portfolio card', () => {
  renderAbout();
  setOnScreen('svg', true);

  expect(orbit().getByText('Frontend')).toBeTruthy();
  expect(skill('React').hasAttribute('aria-pressed')).toBe(false);
  expect(playOneSecond()).toBe(true);
  expect(document.querySelector('#character')!.closest('[data-replaced]')).not.toBeNull();
});

test('phones have only the drawing', () => {
  stubMedia();
  renderAbout();

  expect(screen.queryByRole('group', { name: /^Skills in orbit/ })).toBeNull();
  expect(document.querySelector('[data-replaced]')).toBeNull();
});

test('a skill scrolls to Skills and searches for itself, replacing an earlier search', () => {
  renderAbout();
  fireEvent.change(searchBox(), { target: { value: 'kafka' } });
  // The search in Skills leaves this orbit as it is.
  expect(skill('React').getAttribute('class')).toBe(skill('Kafka').getAttribute('class'));

  fireEvent.click(skill('NestJS'));
  expect(location.hash).toBe('#skills');
  expect(searchBox().value).toBe('NestJS');
  expect(status()).toBe('NestJS · used at DATIS');

  // After scrolling back by hand, the hash is still #skills.
  expect(scrollIntoView).not.toHaveBeenCalled();
  fireEvent.keyDown(skill('AWS'), { key: 'Enter' });
  expect(scrollIntoView).toHaveBeenCalledOnce();
  expect(status()).toBe('AWS · used at Teladoc, DATIS');
});

test('Tab reaches one skill, and the arrow keys, Home and End move between them', () => {
  renderAbout();
  const skills = orbit().getAllByRole('button').slice(1); // The figure is first.
  const names = skills.map((element) => element.getAttribute('aria-label'));
  const tabStops = () => skills.filter((element) => element.getAttribute('tabindex') === '0');
  expect(tabStops()).toEqual([skills[0]]);

  skills[0].focus();
  for (const [key, index] of [
    ['ArrowRight', 1],
    ['ArrowDown', 2],
    ['ArrowLeft', 1],
    ['Home', 0],
    ['ArrowUp', names.length - 1],
    ['ArrowRight', 0],
    ['End', names.length - 1],
  ] as const) {
    fireEvent.keyDown(document.activeElement!, { key });
    expect(document.activeElement).toBe(skills[index]);
    expect(tabStops()).toEqual([skills[index]]);
  }
});
