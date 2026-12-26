import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { SkillSearchProvider } from './SkillSearchContext';
import SkillsView from './SkillsView';

let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  ({ setOnScreen } = stubIntersectionObserver());
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const searchBox = () => screen.getByRole('textbox', { name: 'Search skills' }) as HTMLInputElement;
const search = (value: string) => fireEvent.change(searchBox(), { target: { value } });
const status = () => screen.getByRole('status').textContent;
const skillButton = (name: string) => screen.getByRole('button', { name });
const matchingSkills = () =>
  [...document.querySelectorAll('[data-on-path]')].map((element) => element.textContent);

const renderSkills = () => render(<SkillsView />, { wrapper: SkillSearchProvider });

test('the tree shows where the selected skill was used', () => {
  renderSkills();

  expect(status()).toBe('React · used at Humana, Goldman Sachs, Teladoc, DATIS');

  fireEvent.click(skillButton('Kafka'));
  expect(status()).toBe('Kafka');
  expect(skillButton('Kafka').getAttribute('aria-pressed')).toBe('true');
});

test('search marks the match and every parent above it', () => {
  renderSkills();
  search('  RESOLV ');

  expect(matchingSkills()).toEqual(['Node.js', 'GraphQL API', 'Resolvers']);
  expect(status()).toBe('Resolvers · used at Goldman Sachs');
});

test('search prefers an exact name over an earlier partial match', () => {
  renderSkills();
  search('rest');
  expect(status()).toBe('REST');
});

test('search says when nothing matches, and Escape clears it', () => {
  renderSkills();
  search('cobol');
  expect(status()).toBe('No matches');

  fireEvent.keyDown(searchBox(), { key: 'Escape' });
  expect(searchBox().value).toBe('');
  expect(matchingSkills()).toEqual([]);
  expect(status()).toContain('React');
});

test('the one search box is in the bar only during Skills, and keeps its text and focus', () => {
  render(
    <SkillSearchProvider>
      <SkillsView />
      <section id="projects" />
    </SkillSearchProvider>,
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
