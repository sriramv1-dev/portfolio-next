import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { findSkill, normalizeQuery } from './searchSkills';
import SkillsTree from './SkillsTree';

// The page shows Journey's tree instead. These tests keep this one working.
afterEach(cleanup);

const onSelect = vi.fn();
const renderTree = (search = '', selectedSkill = 'React') =>
  render(<SkillsTree query={normalizeQuery(search)} selectedSkill={selectedSkill} onSelect={onSelect} />);
const skillButton = (name: string) => screen.getByRole('button', { name });
const matchingSkills = () =>
  [...document.querySelectorAll('[data-on-path]')].map((element) => element.textContent);

test('the tree marks the selected skill and reports a click on another', () => {
  renderTree('', 'Kafka');
  expect(skillButton('Kafka').getAttribute('aria-pressed')).toBe('true');
  expect(skillButton('React').getAttribute('aria-pressed')).toBe('false');
  expect(matchingSkills()).toEqual([]);

  fireEvent.click(skillButton('React'));
  expect(onSelect).toHaveBeenCalledWith('React');
});

test('search marks the match and every parent above it', () => {
  renderTree('  RESOLV ');
  expect(matchingSkills()).toEqual(['Node.js', 'GraphQL API', 'Resolvers']);
});

test('search prefers an exact name over an earlier partial match', () => {
  expect(findSkill('rest')).toBe('REST');
  expect(findSkill('resolv')).toBe('Resolvers');
  expect(findSkill('cobol')).toBeUndefined();
});
