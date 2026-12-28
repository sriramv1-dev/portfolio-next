import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { experienceData } from '@/data/portfolio';
import { flattenSkills, skillCategories, skillsByCompany } from '@/data/skills';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubMedia } from '@/test/media';
import flyingCoder from './flyingCoder.module.css';
import skillBranches from './skillBranches.module.css';
import { JourneyProvider, JourneySection, SkillSearch } from '.';

const PHONE = '(max-width: 767px)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const scrollBy = vi.fn();

let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('scrollBy', scrollBy);
  ({ setOnScreen } = stubIntersectionObserver());
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  scrollBy.mockClear();
});

const show = (...media: string[]) => {
  stubMedia(...media);
  render(
    <>
      <SkillSearch />
      <JourneySection />
    </>,
    { wrapper: JourneyProvider },
  );
  setOnScreen('#journey, #journey > div', true);
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const company = (name: string) => button(new RegExp(`^${name}`));
const tap = (name: string) => fireEvent.click(company(name));
const openRows = () =>
  screen.queryAllByRole('button', { expanded: true }).map(({ textContent }) => textContent!.split(/ [A-Z][a-z]{2} \d/)[0]);
const openPanel = () => document.querySelector<HTMLElement>('[data-open]')!;
const skills = (selector = '') =>
  [...openPanel().querySelectorAll(`.${skillBranches.skill}${selector}`)].map(({ textContent }) => textContent!);
const categories = () => [...openPanel().querySelectorAll(`.${skillBranches.category}`)].map((name) => name.textContent);
const marked = () => [...document.querySelectorAll('button mark')].map(({ textContent }) => textContent);
const coder = () => document.querySelector<HTMLElement>(`.${flyingCoder.coder}`)!;
const coderAt = () => experienceData[Number(coder().style.getPropertyValue('--at'))].shortName;
const isFlying = () => coder().hasAttribute('data-flying');
const lotus = () => document.querySelector(`.${flyingCoder.lotus}`);
const searchBox = () => screen.getByRole('textbox', { name: 'Search skills' }) as HTMLInputElement;
const search = (value: string) => fireEvent.change(searchBox(), { target: { value } });
const wait = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

test('phones get the tube and its rows, and wider screens the path and the tree', () => {
  show(PHONE);
  expect(coder()).not.toBeNull();
  expect(screen.queryByRole('tablist')).toBeNull();
  expect(document.querySelector('[aria-pressed]')).toBeNull();

  cleanup();
  show();
  expect(coder()).toBeNull();
  expect(screen.getByRole('tablist')).toBeDefined();
  expect(document.querySelector('[aria-expanded]')).toBeNull();
});

test('it lists every company, newest first, with Humana open', () => {
  show(PHONE);

  expect(screen.getAllByRole('listitem').filter((item) => item.querySelector('[aria-expanded]'))).toHaveLength(7);
  expect([...document.querySelectorAll('[aria-expanded]')].map(({ textContent }) => textContent)).toEqual(
    experienceData.map(({ shortName, from, to }) => `${shortName} ${from} — ${to ?? 'Present'}`),
  );
  expect(openRows()).toEqual(['Humana']);
  expect(skills('[data-used]').sort()).toEqual([...skillsByCompany.Humana].sort());
  expect(coderAt()).toBe('Humana');
  expect(lotus()).not.toBeNull();
  expect(scrollBy).not.toHaveBeenCalled();
});

test('choosing a company closes the open row, flies there and then opens it', () => {
  show(PHONE);
  tap('DATIS');

  expect(openRows()).toEqual([]);
  expect(coderAt()).toBe('DATIS');
  expect(isFlying()).toBe(true);
  expect(lotus()).toBeNull();

  // 0.2s for the row to close, then the flight
  wait(0.9);
  expect(openRows()).toEqual([]);
  wait(0.1);
  expect(openRows()).toEqual(['DATIS']);
  expect(isFlying()).toBe(false);
  expect(lotus()).not.toBeNull();
  expect(skills('[data-used]').sort()).toEqual([...skillsByCompany.DATIS].sort());
});

test('choosing another company in flight changes course, and only the last one opens', () => {
  show(PHONE);
  tap('TCS');
  wait(0.5);
  tap('Teladoc');
  wait(0.7);
  expect(openRows()).toEqual([]);
  wait(0.1);
  expect(openRows()).toEqual(['Teladoc']);
});

test('choosing the open company closes it, and choosing it again opens it without a flight', () => {
  show(PHONE);
  tap('Humana');
  expect(openRows()).toEqual([]);
  tap('Humana');
  expect(openRows()).toEqual(['Humana']);
  expect(isFlying()).toBe(false);
});

test.each(['TCS', 'Tampa1', 'ManTech'])('%s has no linked skills, so it shows the role only', (name) => {
  show(PHONE);
  tap(name);
  wait(1);

  expect(openPanel().textContent).toBe(experienceData.find(({ shortName }) => shortName === name)!.role);
});

test('the open row shows every category and skill, and marks the ones used there', () => {
  show(PHONE);

  const all = skillCategories.flatMap((category) => flattenSkills(category.skills));
  expect(skills()).toEqual(all.filter(({ isGroup }) => !isGroup).map(({ name }) => name));
  expect(categories()).toEqual(skillCategories.map(({ name }) => name));
  expect(screen.queryByRole('button', { name: /skills/i })).toBeNull();
});

test('search marks the companies and the skill in the open row, and Escape clears it', () => {
  show(PHONE);
  search('react');

  expect(marked()).toEqual(['Humana', 'Goldman Sachs', 'Teladoc', 'DATIS']);
  expect(within(openPanel()).getByText('React').tagName).toBe('MARK');
  expect(openRows()).toEqual(['Humana']);
  expect(isFlying()).toBe(false);
  expect(screen.getByRole('status').textContent).toBe('React · used at Humana, Goldman Sachs, Teladoc, DATIS');

  // It stays while he flies to a company it found.
  tap('DATIS');
  wait(1);
  expect(searchBox().value).toBe('react');
  expect(within(openPanel()).getByText('React').tagName).toBe('MARK');

  fireEvent.keyDown(searchBox(), { key: 'Escape' });
  expect(searchBox().value).toBe('');
  expect(document.querySelector('mark')).toBeNull();
  expect(openRows()).toEqual(['DATIS']);
  expect(screen.getByRole('status').textContent).toBe('');
});

test('play climbs from TCS to Humana with the rows closed, then opens Humana', () => {
  show(PHONE);
  tap('Teladoc');
  wait(1);
  fireEvent.click(button('Play career story'));

  for (const { shortName } of [...experienceData].reverse()) {
    expect(coderAt()).toBe(shortName);
    expect(openRows()).toEqual([]);
    wait(1.1);
  }
  expect(openRows()).toEqual(['Humana']);
  expect(button('Play career story')).toBeDefined();
});

test('pausing play opens the company he is at', () => {
  show(PHONE);
  fireEvent.click(button('Play career story'));
  wait(1.1);
  fireEvent.click(button('Pause career story'));
  wait(1);
  expect(openRows()).toEqual(['Tampa1']);
  wait(10);
  expect(openRows()).toEqual(['Tampa1']);
});

test('reduced motion opens the company at once, without a flight', () => {
  show(PHONE, REDUCED);
  tap('TCS');
  expect(isFlying()).toBe(false);
  expect(openRows()).toEqual(['TCS']);
});

test('closed rows are out of reach, and the drawings are hidden from screen readers', () => {
  show(PHONE);
  tap('Goldman Sachs');
  wait(1);

  for (const row of document.querySelectorAll('[aria-expanded]')) {
    const panel = document.getElementById(row.getAttribute('aria-controls')!)!;
    expect(panel.hasAttribute('inert')).toBe(row.getAttribute('aria-expanded') === 'false');
  }
  for (const svg of document.querySelectorAll('#journey svg')) {
    expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
  }
});
