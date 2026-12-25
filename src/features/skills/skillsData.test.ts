import { expect, test } from 'vitest';
import { allSkillNames, skillsByCompany } from '@/data/skills';
import { skillIcons } from './skillIcons';

test('no skill is listed twice', () => {
  expect(new Set(allSkillNames).size).toBe(allSkillNames.length);
});

test('every skill has an icon, and every icon has a skill', () => {
  expect(Object.keys(skillIcons).sort()).toEqual([...allSkillNames].sort());
});

test('every skill used at a company is in the skills list', () => {
  const unknown = Object.values(skillsByCompany)
    .flat()
    .filter((name) => !allSkillNames.includes(name));

  expect(unknown).toEqual([]);
});
