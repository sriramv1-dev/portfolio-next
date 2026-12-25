import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { SkillSearchProvider, SkillsView } from '@/features/skills';
import { stubAnimation } from '@/test/animation';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubMedia } from '@/test/media';
import AboutOrbit from './AboutOrbit';

let playOneSecond: ReturnType<typeof stubAnimation>['playOneSecond'];
let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  ({ playOneSecond } = stubAnimation());
  ({ setOnScreen } = stubIntersectionObserver());
  stubMedia();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const orbit = () => screen.getByRole('list', { name: 'Main skills' });
const skillLink = (name: string) => screen.getByRole('link', { name: `${name}, show in Skills` });

function openAbout() {
  render(
    <SkillSearchProvider>
      <AboutOrbit />
      <SkillsView />
    </SkillSearchProvider>,
  );
  setOnScreen('ul', true);
}

test('eight skills orbit the drawing, each with its logo and category color', () => {
  openAbout();

  const items = within(orbit()).getAllByRole('listitem');
  expect(items.map((item) => item.textContent)).toEqual([
    'React',
    'TypeScript',
    'Node.js',
    'NestJS',
    'GraphQL',
    'AWS',
    'SQL Server',
    'Claude',
  ]);
  expect(items.map((item) => item.style.getPropertyValue('--cat'))).toEqual(
    ['frontend', 'languages', 'backend', 'backend', 'frontend', 'cloud', 'data', 'ai'].map(
      (id) => `var(--cat-${id})`,
    ),
  );
  for (const item of items) expect(item.querySelector('svg')).not.toBeNull();
});

test('it turns, and waits while hovered, focused or off screen', () => {
  openAbout();
  const react = skillLink('React');
  const x = () => Number(react.parentElement!.style.getPropertyValue('--x'));

  expect(x()).toBeCloseTo(0);
  expect(playOneSecond()).toBe(true);
  // Three degrees a second, clockwise from the top.
  expect(x()).toBeCloseTo(Math.sin((3 * Math.PI) / 180), 2);

  fireEvent.pointerEnter(orbit());
  expect(playOneSecond()).toBe(false);
  fireEvent.pointerLeave(orbit());
  expect(playOneSecond()).toBe(true);

  vi.spyOn(react, 'matches').mockReturnValue(true); // :focus-visible
  fireEvent.focus(react);
  expect(playOneSecond()).toBe(false);
  fireEvent.blur(react);
  expect(playOneSecond()).toBe(true);

  setOnScreen('ul', false);
  expect(playOneSecond()).toBe(false);
});

test('it stays still for visitors who prefer reduced motion', () => {
  stubMedia('(prefers-reduced-motion: reduce)');
  openAbout();
  expect(playOneSecond()).toBe(false);
});

test('a skill links to Skills and searches for itself, replacing an earlier search', () => {
  openAbout();
  const box = screen.getByRole('textbox', { name: 'Search skills' }) as HTMLInputElement;
  const status = () => screen.getByRole('status').textContent;
  fireEvent.change(box, { target: { value: 'kafka' } });

  expect(skillLink('NestJS').getAttribute('href')).toBe('/#skills');
  fireEvent.click(skillLink('NestJS'));
  expect(box.value).toBe('NestJS');
  expect(status()).toBe('NestJS · used at DATIS');
  expect(screen.getByRole('button', { name: 'NestJS' }).getAttribute('aria-pressed')).toBe('true');

  fireEvent.click(skillLink('GraphQL'));
  expect(status()).toBe('GraphQL · used at Goldman Sachs');
});
