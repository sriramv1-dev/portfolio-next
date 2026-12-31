import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { experienceData } from '@/data/portfolio';
import { allSkillNames, skillsByCompany } from '@/data/skills';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubMedia } from '@/test/media';
import careerPath from './careerPath.module.css';
import { JourneyProvider, JourneySection, SkillSearch } from '.';

// Nothing shows the tree now, so it stands in for the wheel here. The section's play timer and Escape are the same.
vi.mock('./WebJourney', () => import('./TreeJourney'));

let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  vi.useFakeTimers();
  stubMedia();
  ({ setOnScreen } = stubIntersectionObserver());
  render(
    <>
      <header>
        <SkillSearch />
        <button>Menu</button>
      </header>
      <JourneySection />
    </>,
    { wrapper: JourneyProvider },
  );
  setOnScreen('#journey, #journey > div', true);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const stops = () => [...document.querySelectorAll<HTMLElement>('ol button')];
const stop = (name: string) => stops().find(({ textContent }) => textContent!.startsWith(name))!;
const story = () => screen.queryByRole('article');
const status = () => screen.getByRole('status').textContent;
const searchBox = () => screen.getByRole('textbox', { name: 'Search skills' }) as HTMLInputElement;
const search = (value: string) => fireEvent.change(searchBox(), { target: { value } });
const texts = (selector: string) => [...document.querySelectorAll(selector)].map(({ textContent }) => textContent!);
const highlighted = () => texts('[aria-current]').sort();
const onPath = () => texts('[data-on-path]');
const namesWithClass = (name: string) => texts(`.${name} .${careerPath.name}`);
const logoAbove = () => {
  const track = document.querySelector<HTMLElement>(`.${careerPath.track}`)!;
  return texts(`.${careerPath.name}`)[Number(track.style.getPropertyValue('--at'))];
};
const wait = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

test('the path runs from the oldest job to the newest, and the tree has every skill', () => {
  expect(stops().map(({ textContent }) => textContent)).toEqual([
    'TCS 2012', 'Tampa1 2017', 'ManTech 2018', 'DATIS 2020', 'Teladoc 2022', 'Goldman Sachs 2025', 'Humana 2026',
  ]);
  const skills = texts('#journey [role="tabpanel"] button, #journey h3 + ul button');
  expect(skills.sort()).toEqual([...allSkillNames].sort());
});

test("it starts with the current job's skills and no story", () => {
  expect(status()).toBe('');
  expect(highlighted()).toEqual([...skillsByCompany.Humana].sort());
  expect(highlighted()).toContain('LangSmith');
  expect(logoAbove()).toBe('Humana');
  expect(story()).toBeNull();
});

test.each(experienceData)('one click on $shortName opens its story and marks its skills', (job) => {
  fireEvent.click(stop(job.shortName));

  expect(story()!.textContent).toContain(job.company);
  expect([...story()!.querySelectorAll('li')].map((item) => item.textContent)).toEqual(job.bullets);
  expect(stop(job.shortName).getAttribute('aria-pressed')).toBe('true');
  expect(highlighted()).toEqual([...(skillsByCompany[job.shortName] ?? [])].sort());
  expect(logoAbove()).toBe(job.shortName);
  expect(status()).toBe('');
});

test('the close button and Escape close the story and return focus to its company', () => {
  for (const close of [
    () => fireEvent.click(button('Close DATIS story')),
    () => fireEvent.keyDown(button('Close DATIS story'), { key: 'Escape' }),
  ]) {
    fireEvent.click(stop('DATIS'));
    button('Close DATIS story').focus();
    close();
    expect(story()).toBeNull();
    expect(status()).toBe('');
    expect(document.activeElement).toBe(stop('DATIS'));
  }
});

test('Escape in the top bar or while another section is in view changes nothing', () => {
  fireEvent.click(stop('DATIS'));
  fireEvent.keyDown(button('Menu'), { key: 'Escape' });
  expect(story()).not.toBeNull();

  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(story()).toBeNull();
});

test('play opens every job for four seconds, then stops on the last', () => {
  fireEvent.click(button('Play career story'));
  for (const { company } of [...experienceData].reverse()) {
    expect(story()!.textContent).toContain(company);
    wait(3.9);
    expect(story()!.textContent).toContain(company);
    wait(0.1);
  }
  expect(story()!.textContent).toContain('Humana');
  expect(button('Play career story')).toBeDefined();
});

test('play can be paused and carried on, and waits while off screen', () => {
  fireEvent.click(button('Play career story'));
  wait(4);
  fireEvent.click(button('Pause career story'));
  wait(20);
  expect(logoAbove()).toBe('Tampa1');

  fireEvent.click(button('Play career story'));
  expect(logoAbove()).toBe('Tampa1');
  setOnScreen('#journey > div', false);
  wait(20);
  expect(logoAbove()).toBe('Tampa1');
  setOnScreen('#journey > div', true);
  wait(4);
  expect(logoAbove()).toBe('ManTech');
});

test('choosing a company, searching or Escape stops play', () => {
  for (const interrupt of [
    () => fireEvent.click(stop('TCS')),
    () => search('react'),
    () => fireEvent.keyDown(document.body, { key: 'Escape' }),
  ]) {
    fireEvent.click(button('Play career story'));
    interrupt();
    const before = logoAbove();
    wait(20);
    expect(logoAbove()).toBe(before);
    expect(button('Play career story')).toBeDefined();
  }
});

test('an exact name matches one skill, its path and the companies that used it', () => {
  fireEvent.click(stop('TCS'));
  search(' nestjs ');

  expect(story()).toBeNull();
  expect(highlighted()).toEqual(['NestJS']);
  expect(onPath()).toEqual(['Node.js', 'NestJS']);
  expect(namesWithClass(careerPath.used)).toEqual(['DATIS']);
  expect(namesWithClass(careerPath.unused)).toHaveLength(6);
  expect(logoAbove()).toBe('DATIS');
  expect(status()).toBe('NestJS · used at DATIS');
  search('rest');
  expect(highlighted()).toEqual(['REST']);
});

test('other text matches every name containing it, and the logo goes to the latest company', () => {
  search('graph');

  expect(highlighted()).toEqual(['GraphQL', 'GraphQL API']);
  expect(status()).toBe('2 skills match “graph” · used at Goldman Sachs');
  expect(logoAbove()).toBe('Goldman Sachs');
});

test('it says when nothing matches or no company is linked, and clearing starts over', () => {
  search('cobol');
  expect(status()).toBe('No matching skill yet');
  expect(highlighted()).toEqual([]);

  search('kafka');
  expect(status()).toBe('Kafka · no company is linked to it');
  expect(highlighted()).toEqual(['Kafka']);

  search('');
  expect(status()).toBe('');
  expect(namesWithClass(careerPath.unused)).toEqual([]);
});

test('Escape in the search clears it, and an empty search leaves the story open', () => {
  search('redux');
  fireEvent.keyDown(searchBox(), { key: 'Escape' });
  expect(searchBox().value).toBe('');
  expect(highlighted()).toEqual([...skillsByCompany.Humana].sort());

  fireEvent.click(stop('DATIS'));
  fireEvent.keyDown(searchBox(), { key: 'Escape' });
  expect(story()).not.toBeNull();
});

test('choosing a skill in the tree searches for it', () => {
  fireEvent.click(screen.getByText('Redux'));
  expect(searchBox().value).toBe('Redux');
  expect(status()).toBe('Redux · used at Goldman Sachs, DATIS');
});

test('the logo rains 0s and 1s on a stop once it has walked there', () => {
  const walker = () => document.querySelector(`.${careerPath.walker}`)!;
  const bits = () => walker().querySelectorAll('i').length;
  expect(walker().querySelector('#journey-character')).not.toBeNull();

  fireEvent.click(stop('TCS'));
  expect(walker().hasAttribute('data-walking')).toBe(true);
  expect(bits()).toBe(0);
  fireEvent.transitionEnd(walker());
  expect(walker().hasAttribute('data-walking')).toBe(false);
  expect(bits()).toBe(5);
});

test('the category tabs follow the arrow keys, Home and End, and a search opens its category', () => {
  const selected = () => screen.getByRole('tab', { selected: true }).textContent;
  screen.getByRole('tab', { selected: true }).focus();
  for (const [key, name] of [
    ['ArrowRight', 'Frontend'],
    ['ArrowLeft', 'AI'],
    ['ArrowLeft', 'Backend'],
    ['Home', 'AI'],
    ['End', 'Backend'],
  ]) {
    fireEvent.keyDown(document.activeElement!, { key });
    expect(selected()).toBe(name);
    expect(document.activeElement!.textContent).toBe(name);
  }

  search('redux');
  expect(selected()).toBe('Frontend');
});
