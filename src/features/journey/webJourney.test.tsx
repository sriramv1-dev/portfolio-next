import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { experienceData } from '@/data/portfolio';
import { allSkillNames, skillCategories, skillsByCompany } from '@/data/skills';
import { allNames } from '@/features/skills';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubMedia } from '@/test/media';
import { JourneyProvider, JourneySection, SkillSearch } from '.';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  ({ setOnScreen } = stubIntersectionObserver());
  stubMedia();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function open() {
  render(
    <>
      <header>
        <SkillSearch />
      </header>
      <JourneySection />
    </>,
    { wrapper: JourneyProvider },
  );
  setOnScreen('#journey, #journey div', true);
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const company = (shortName: string) => button(new RegExp(`^${shortName} \\d{4}$`));
const skill = (name: string) => within(screen.getByRole('group', { name: 'Skills' })).getByRole('button', { name });
const searchBox = () => screen.getByRole('textbox', { name: 'Search skills' }) as HTMLInputElement;
const search = (value: string) => fireEvent.change(searchBox(), { target: { value } });
const labels = (selector: string) =>
  [...document.querySelectorAll(selector)].map((element) => element.getAttribute('aria-label')!);
const litCompanies = () => labels('ol [data-lit]').map((label) => label.replace(/ \d+$/, ''));
const litSkills = () => labels('[data-skill][data-lit]').sort();
const story = () => document.querySelector('[data-shown]');
const matchedBands = () => [...document.querySelectorAll('[data-matched] text:has(textPath)')].map((e) => e.textContent);
const focusWithKeyboard = (element: HTMLElement) => {
  const matches = vi.spyOn(element, 'matches').mockReturnValue(true); // :focus-visible
  act(() => element.focus());
  matches.mockRestore();
};

test('tablets and web show the wheel, with every company and every skill but no group headings', () => {
  open();

  expect(labels('ol button')).toEqual([
    'Humana 2026', 'TCS 2012', 'Tampa1 2017', 'ManTech 2018', 'DATIS 2020', 'Teladoc 2022', 'Goldman Sachs 2025',
  ]);
  expect(labels('[data-skill]')).toEqual(allNames);
  expect(screen.queryByRole('button', { name: 'Frameworks' })).toBeNull();
  expect(screen.queryByRole('article')).toBeNull();
  expect(document.querySelector('[role="tabpanel"], [aria-expanded]')).toBeNull();
});

test('phones keep their own layout', () => {
  stubMedia('(max-width: 767px)');
  open();

  expect(screen.queryByText('Hover or click a company')).toBeNull();
  expect(screen.queryByRole('group', { name: 'Skills' })).toBeNull();
  expect(button('Play career story')).toBeTruthy();
});

test('it has the name, the headline and the three steps', () => {
  open();

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Sriram Voonna');
  expect(screen.getByText('Senior Full Stack Developer')).toBeTruthy();
  // Over the wheel and beside it. CSS shows one of the two.
  for (const text of ['Dream it', 'that feel simple.', 'Build it', 'well tested.', 'Modernize it', 'with AI where it helps.']) {
    expect(screen.getAllByText(text)).toHaveLength(2);
  }
});

test('Humana is selected at first', () => {
  open();

  expect(litCompanies()).toEqual(['Humana']);
  expect(company('Humana').getAttribute('aria-pressed')).toBe('true');
  expect(litSkills()).toEqual([...skillsByCompany.Humana].sort());
  expect(story()!.querySelector('h2')!.textContent).toBe('Humana');
  expect(story()!.textContent).toContain('Aug 2026 — Present · 14 skills lit on the wheel');
});

test.each(experienceData)('clicking $shortName lights its skills and shows its story', (job) => {
  open();
  fireEvent.click(company(job.shortName));

  const skills = skillsByCompany[job.shortName] ?? [];
  expect(company(job.shortName).getAttribute('aria-pressed')).toBe('true');
  // Without skills of its own, it leaves Humana's lit.
  const lit = skills.length > 0 ? job.shortName : 'Humana';
  expect(litCompanies()).toEqual([lit]);
  expect(litSkills()).toEqual([...skillsByCompany[lit]].sort());
  for (const text of [job.company, job.role, job.from, ...job.bullets]) expect(story()!.textContent).toContain(text);
  expect(story()!.textContent!.includes('skills lit')).toBe(skills.length > 0);
});

test('every skill has the same chip, lit with its name for a company, a search and play', () => {
  open();
  const litChips = () => document.querySelectorAll('[data-chip][data-lit]').length;
  const chips = [...document.querySelectorAll('[data-chip]')];
  expect(chips).toHaveLength(allNames.length);
  expect(new Set(chips.map((chip) => chip.querySelector('circle')!.getAttribute('r'))).size).toBe(1);

  fireEvent.click(company('Goldman Sachs'));
  expect(litChips()).toBe(23);
  search('Cloud');
  expect(litChips()).toBe(8);
  fireEvent.click(button('Play career story'));
  expect(litChips()).toBe(23); // TCS has no skills, so the last company with some stays lit.
});

test('hover and keyboard focus show a company for as long as they last', () => {
  open();
  fireEvent.click(company('DATIS'));

  fireEvent.pointerEnter(company('Teladoc'));
  expect(litCompanies()).toEqual(['Teladoc']);
  fireEvent.pointerLeave(company('Teladoc'));
  expect(litCompanies()).toEqual(['DATIS']);

  focusWithKeyboard(company('Humana'));
  expect(litCompanies()).toEqual(['Humana']);
  act(() => company('Humana').blur());
  expect(litCompanies()).toEqual(['DATIS']);
});

test('hovering or focusing a skill lights only it and its companies, then the last clicked company returns', () => {
  open();
  const showsNestJS = () => {
    expect(litSkills()).toEqual(['NestJS']);
    expect(litCompanies()).toEqual(['DATIS']);
    expect(story()).toBeNull();
    expect(screen.getByText('NestJS · used at DATIS')).toBeTruthy();
    expect(searchBox().value).toBe('');
  };
  const showsCompany = (name: string) => {
    expect(litCompanies()).toEqual([name]);
    expect(litSkills()).toEqual([...skillsByCompany[name]].sort());
    expect(story()).toBeTruthy();
  };

  fireEvent.pointerEnter(skill('NestJS'));
  showsNestJS();
  fireEvent.pointerLeave(skill('NestJS'));
  showsCompany('Humana');

  fireEvent.click(company('Teladoc'));
  focusWithKeyboard(skill('NestJS'));
  showsNestJS();
  act(() => skill('NestJS').blur());
  showsCompany('Teladoc');

  search('react');
  expect(litCompanies()).not.toEqual(['Teladoc']);
  search('');
  showsCompany('Teladoc');
});

test('a company without skills shows its story and leaves the highlight as it is', () => {
  open();
  fireEvent.click(company('DATIS'));
  const datisSkills = [...skillsByCompany.DATIS].sort();

  fireEvent.pointerEnter(company('TCS'));
  expect(story()!.textContent).toContain('Tata Consultancy Services');
  expect(litCompanies()).toEqual(['DATIS']);
  expect(litSkills()).toEqual(datisSkills);
  fireEvent.pointerLeave(company('TCS'));
  expect(story()!.textContent).toContain('DATIS');

  fireEvent.click(company('TCS'));
  fireEvent.pointerEnter(skill('AWS'));
  fireEvent.pointerLeave(skill('AWS'));
  expect(story()!.textContent).toContain('Tata Consultancy Services');
  expect(litSkills()).toEqual(datisSkills);
});

test('a tap on empty space goes back to Humana, but a tap on the story, the skills or a mouse click does not', () => {
  open();
  const emptySpace = screen.getByRole('heading', { level: 1 });
  const tap = (element: Element, pointerType = 'touch') => {
    const down = new Event('pointerdown', { bubbles: true });
    Object.assign(down, { pointerType });
    fireEvent(element, down);
    fireEvent.click(element);
  };

  tap(company('DATIS'));
  expect(litCompanies()).toEqual(['DATIS']);
  tap(story()!);
  tap(document.querySelector('[data-ring] path')!);
  tap(emptySpace, 'mouse');
  expect(litCompanies()).toEqual(['DATIS']);
  tap(emptySpace);
  expect(litCompanies()).toEqual(['Humana']);

  tap(skill('NestJS'));
  expect(searchBox().value).toBe('NestJS');
  tap(emptySpace);
  expect(searchBox().value).toBe('');
  expect(litSkills()).toEqual([...skillsByCompany.Humana].sort());
});

test('a search lights the matches, their companies and their bands, and shows its result', () => {
  open();
  search('graphql');

  expect(litSkills()).toEqual(['GraphQL']);
  expect(litCompanies()).toEqual(['Goldman Sachs']);
  expect(matchedBands()).toEqual(['Frontend']);
  expect(story()).toBeNull();
  expect(screen.getAllByText('GraphQL · used at Goldman Sachs')).toHaveLength(2); // the panel and the status

  // Hovering doesn't replace a search, but a click does.
  fireEvent.pointerEnter(company('DATIS'));
  expect(litCompanies()).toEqual(['Goldman Sachs']);
  fireEvent.click(company('DATIS'));
  expect(litCompanies()).toEqual(['DATIS']);
  expect(searchBox().value).toBe('');
});

test('a category name lights the whole category, and a group name the skills in it', () => {
  open();

  search('Cloud');
  const cloud = skillCategories.find(({ id }) => id === 'cloud')!;
  expect(litSkills()).toEqual(cloud.skills.map(({ name }) => name).sort());
  expect(matchedBands()).toEqual(['Cloud']);

  search('Models');
  expect(allSkillNames).toContain('Models');
  expect(litSkills()).toEqual(['Claude', 'GPT', 'Gemini'].sort());

  search('cobol');
  expect(litSkills()).toEqual([]);
  expect(screen.getAllByText('No matching skill yet')).toHaveLength(2);
});

test('clicking a skill searches it, and Escape clears the search from the box and from the wheel', () => {
  open();

  fireEvent.click(skill('NestJS'));
  expect(searchBox().value).toBe('NestJS');
  expect(litCompanies()).toEqual(['DATIS']);
  fireEvent.keyDown(skill('NestJS'), { key: 'Escape' });
  expect(searchBox().value).toBe('');
  expect(litCompanies()).toEqual(['Humana']);

  fireEvent.keyDown(skill('AWS'), { key: 'Enter' });
  expect(litCompanies()).toEqual(['DATIS', 'Teladoc']);
  fireEvent.keyDown(searchBox(), { key: 'Escape' });
  expect(litCompanies()).toEqual(['Humana']);
});

test('Tab reaches every company and one skill, and the arrow keys move between skills', () => {
  open();
  expect(labels('[data-skill][tabindex="0"]')).toEqual([allNames[0]]);
  expect(labels('ol button[tabindex]')).toEqual([]);

  act(() => skill(allNames[0]).focus());
  for (const [key, name] of [
    ['ArrowRight', allNames[1]],
    ['ArrowLeft', allNames[0]],
    ['End', allNames.at(-1)!],
    ['ArrowDown', allNames[0]],
  ]) {
    fireEvent.keyDown(document.activeElement!, { key });
    expect(document.activeElement).toBe(skill(name));
    expect(labels('[data-skill][tabindex="0"]')).toEqual([name]);
  }
});

const ring = () => screen.getByRole('group', { name: 'Skills' });
const rotation = () => Number(/rotate\((.+)\)/.exec(ring().querySelector('[data-ring]')!.getAttribute('transform')!)![1]);
/** Needs fake timers, which also run the animation frames. */
const wait = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds));
const isTurning = () => {
  const before = rotation();
  wait(200);
  return rotation() !== before;
};

test('the skills turn once in three minutes, with their logos upright, and the companies stay still', () => {
  vi.useFakeTimers();
  open();
  const start = rotation();
  wait(10_000);

  expect(rotation() - start).toBeGreaterThan(19.8);
  expect(rotation() - start).toBeLessThanOrEqual(20);
  expect(ring().contains(company('Humana'))).toBe(false);
  const logo = ring().querySelector('[data-upright]')!;
  const degrees = (element: Element) => Number(/rotate\(([^)]+)\)/.exec(element.getAttribute('transform')!)![1]);
  expect(degrees(logo) + degrees(logo.parentElement!) + rotation()).toBeCloseTo(0, 1);
});

test('names turn round as they pass to the left half, and back again', () => {
  vi.useFakeTimers();
  open();
  const nameAnchor = (name: string) => skill(name).querySelector('text')!.getAttribute('text-anchor');

  // One just before the bottom and one just before the top. A whole turn would take seconds to simulate.
  expect(nameAnchor('Queries')).toBe('start');
  expect(nameAnchor('Jira')).toBe('end');
  wait(8000);
  expect(nameAnchor('Queries')).toBe('end');
  expect(nameAnchor('Jira')).toBe('start');
});

test('the pause button stops the turning, and it resumes from the same angle', () => {
  vi.useFakeTimers();
  open();
  wait(5000);

  fireEvent.click(button('Pause rotation'));
  const paused = rotation();
  wait(60_000);
  expect(rotation()).toBe(paused);

  fireEvent.click(button('Play rotation'));
  wait(100);
  expect(rotation()).toBeGreaterThan(paused);
  expect(rotation() - paused).toBeLessThan(0.3);
});

test('the wheel waits during hover, keyboard focus and a search, and off screen', () => {
  vi.useFakeTimers();
  open();
  const group = ring().querySelector('[data-ring]')!;
  const holds: [() => void, () => void][] = [
    [() => fireEvent.pointerEnter(company('TCS')), () => fireEvent.pointerLeave(company('TCS'))],
    [() => fireEvent.pointerEnter(group), () => fireEvent.pointerLeave(group)],
    [() => focusWithKeyboard(company('TCS')), () => act(() => company('TCS').blur())],
    [() => focusWithKeyboard(skill('Claude')), () => act(() => skill('Claude').blur())],
    [() => search('react'), () => search('')],
    [() => setOnScreen('#journey div', false), () => setOnScreen('#journey div', true)],
  ];

  for (const [hold, release] of holds) {
    hold();
    expect(isTurning()).toBe(false);
    release();
    expect(isTurning()).toBe(true);
  }
});

test('nothing turns with reduced motion, so there is no pause button', () => {
  stubMedia(REDUCED_MOTION);
  vi.useFakeTimers();
  open();

  expect(isTurning()).toBe(false);
  expect(screen.queryByRole('button', { name: /rotation$/ })).toBeNull();
});

test('play shows every company for four seconds, oldest first', () => {
  vi.useFakeTimers();
  open();

  fireEvent.click(button('Play career story'));
  for (const { company: name } of [...experienceData].reverse()) {
    expect(story()!.querySelector('h2')!.textContent).toBe(name);
    act(() => vi.advanceTimersByTime(4000));
  }
  expect(litCompanies()).toEqual(['Humana']);
  expect(button('Play career story')).toBeTruthy();
});
