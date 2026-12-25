import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import SkillsView from './SkillsView';

let nextFrame: FrameRequestCallback | undefined;
let time = 0;
let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

function stubMedia(...matching: string[]) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matching.includes(query),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

/** Runs a second of animation. Returns false if nothing was animating. */
function playOneSecond() {
  const wasAnimating = nextFrame !== undefined;
  for (let i = 0; i < 60; i++) {
    const frame = nextFrame;
    nextFrame = undefined;
    time += 1000 / 60;
    act(() => frame?.(time));
  }
  return wasAnimating;
}

beforeEach(() => {
  ({ setOnScreen } = stubIntersectionObserver());
  stubMedia();
  nextFrame = undefined;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextFrame = callback;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    nextFrame = undefined;
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const tab = (name: string) => screen.getByRole('tab', { name });
const searchBox = () => screen.getByRole('textbox', { name: 'Search skills' }) as HTMLInputElement;
const search = (value: string) => fireEvent.change(searchBox(), { target: { value } });
const status = () => screen.getByRole('status').textContent;
const skillButton = (name: string) => screen.getByRole('button', { name });
const matchingSkills = () =>
  [...document.querySelectorAll('[data-on-path]')].map((element) => element.textContent);

function openOrbit() {
  render(<SkillsView />);
  fireEvent.click(tab('Orbit'));
  setOnScreen('svg', true);
}

test('the tree is the first view and shows where the selected skill was used', () => {
  render(<SkillsView />);

  expect(tab('Tree').getAttribute('aria-selected')).toBe('true');
  expect(status()).toBe('React · used at Humana, Goldman Sachs, Teladoc, DATIS');

  fireEvent.click(skillButton('Kafka'));
  expect(status()).toBe('Kafka');
  expect(skillButton('Kafka').getAttribute('aria-pressed')).toBe('true');
});

test('search marks the match and every parent above it', () => {
  render(<SkillsView />);
  search('  RESOLV ');

  expect(matchingSkills()).toEqual(['Node.js', 'GraphQL API', 'Resolvers']);
  expect(status()).toBe('Resolvers · used at Goldman Sachs');
});

test('search prefers an exact name over an earlier partial match', () => {
  render(<SkillsView />);
  search('rest');
  expect(status()).toBe('REST');
});

test('search says when nothing matches, and Escape clears it', () => {
  render(<SkillsView />);
  search('cobol');
  expect(status()).toBe('No matches');

  fireEvent.keyDown(searchBox(), { key: 'Escape' });
  expect(searchBox().value).toBe('');
  expect(matchingSkills()).toEqual([]);
  expect(status()).toContain('React');
});

test('the one search box is in the bar only during Skills, and keeps its text and focus', () => {
  render(
    <>
      <SkillsView />
      <section id="projects" />
    </>,
  );
  const box = searchBox();
  const isInBar = () => box.parentElement!.hasAttribute('data-in-bar');
  expect(isInBar()).toBe(false);

  box.focus();
  setOnScreen('#skills', true);
  expect(isInBar()).toBe(true);
  expect(document.activeElement).toBe(box);
  search('kafka');

  setOnScreen('#projects', true);
  expect(isInBar()).toBe(false);
  // Closing a menu in another section must not clear the search.
  fireEvent.keyDown(document.body, { key: 'Escape' });

  setOnScreen('#skills', true);
  expect(isInBar()).toBe(true);
  expect(searchBox()).toBe(box);
  expect(box.value).toBe('kafka');
  expect(status()).toBe('Kafka');
  expect(matchingSkills()).toContain('Kafka');

  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(box.value).toBe('');
});

test('arrow keys, Home and End move between tabs', () => {
  render(<SkillsView />);
  const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
  const selected = () => screen.getByRole('tab', { selected: true });

  tab('Tree').focus();
  for (const [key, name] of [
    ['ArrowRight', 'Orbit'],
    ['ArrowRight', 'Tree'],
    ['ArrowLeft', 'Orbit'],
    ['Home', 'Tree'],
    ['End', 'Orbit'],
  ]) {
    press(key);
    expect(selected()).toBe(tab(name));
    expect(document.activeElement).toBe(tab(name));
    expect(selected().tabIndex).toBe(0);
  }
  expect(screen.getByRole('tabpanel').id).toBe(tab('Orbit').getAttribute('aria-controls'));
});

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

test('the orbit waits while a skill is hovered or focused and while searching', () => {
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

  search('react');
  expect(playOneSecond()).toBe(false);
  search('');
  expect(playOneSecond()).toBe(true);
});

test('the orbit stops when its view is hidden, on phones, and when the page closes', () => {
  openOrbit();
  fireEvent.click(tab('Tree'));
  expect(playOneSecond()).toBe(false);
  fireEvent.click(tab('Orbit'));
  expect(playOneSecond()).toBe(true);
  cleanup();
  expect(playOneSecond()).toBe(false);

  stubMedia('(max-width: 767px)');
  openOrbit();
  expect(playOneSecond()).toBe(false);
});

test('the orbit stops while it is scrolled out of view', () => {
  openOrbit();
  setOnScreen('svg', false);
  expect(playOneSecond()).toBe(false);
  setOnScreen('svg', true);
  expect(playOneSecond()).toBe(true);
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
  const orbit = within(screen.getByRole('group', { name: 'All skills in orbit' }));

  expect(orbit.getByRole('button', { name: 'React' })).toBeTruthy();
  expect(orbit.queryByRole('button', { name: 'Frameworks' })).toBeNull();
});
