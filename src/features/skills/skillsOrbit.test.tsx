import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { stubAnimation } from '@/test/animation';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubMedia } from '@/test/media';
import SkillsOrbit from './SkillsOrbit';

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

const skillButton = (name: string) => screen.getByRole('button', { name });

function openOrbit() {
  render(<SkillsOrbit onSelect={() => {}} />);
  setOnScreen('svg', true);
}

test('the orbit turns at one turn every two minutes', () => {
  openOrbit();
  const degrees = () =>
    Number(skillButton('Claude').getAttribute('transform')!.match(/rotate\((\S+)\)/)![1]);
  const before = degrees();

  playOneSecond();
  // The first frame only starts the clock.
  expect(degrees() - before).toBeCloseTo((59 / 60) * 3, 1);
});

test('the figure pauses and resumes by click, Enter and Space', () => {
  openOrbit();

  fireEvent.click(skillButton('Pause rotation'));
  expect(playOneSecond()).toBe(false);
  fireEvent.keyDown(skillButton('Play rotation'), { key: 'Enter' });
  expect(playOneSecond()).toBe(true);
  fireEvent.keyDown(skillButton('Pause rotation'), { key: ' ' });
  expect(playOneSecond()).toBe(false);
});

test('the orbit waits while a skill is hovered or focused', () => {
  openOrbit();
  const claude = skillButton('Claude') as unknown as SVGGElement;

  fireEvent.pointerEnter(claude);
  expect(playOneSecond()).toBe(false);
  fireEvent.pointerLeave(claude);
  expect(playOneSecond()).toBe(true);

  vi.spyOn(claude, 'matches').mockReturnValue(true); // :focus-visible
  fireEvent.focus(claude);
  expect(playOneSecond()).toBe(false);
  fireEvent.blur(claude);
  expect(playOneSecond()).toBe(true);
});

test('the orbit stops while it is scrolled out of view, and when the page closes', () => {
  openOrbit();
  setOnScreen('svg', false);
  expect(playOneSecond()).toBe(false);
  setOnScreen('svg', true);
  expect(playOneSecond()).toBe(true);

  cleanup();
  expect(playOneSecond()).toBe(false);
});

test('the orbit starts paused for visitors who prefer reduced motion', () => {
  stubMedia('(prefers-reduced-motion: reduce)');
  openOrbit();

  expect(playOneSecond()).toBe(false);
  fireEvent.click(skillButton('Play rotation'));
  expect(playOneSecond()).toBe(true);
});

test('the orbit shows skills but not group headings', () => {
  openOrbit();

  expect(skillButton('React')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Frameworks' })).toBeNull();
});

test('Tab reaches one skill, and the arrow keys, Home and End move between them', () => {
  openOrbit();
  const skills = screen.getAllByRole('button').slice(1); // The figure is first.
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
