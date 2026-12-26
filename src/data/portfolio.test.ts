import { expect, test } from 'vitest';
import { experienceData } from './portfolio';
import { skillsByCompany } from './skills';

test('job titles and dates match the resume', () => {
  expect(experienceData.map(({ company, role, from, to }) => [company, role, from, to])).toEqual([
    ['Humana', 'Lead Full Stack Developer', 'Aug 2026', undefined],
    ['Goldman Sachs', 'Lead Full Stack Developer', 'Jul 2025', 'Jul 2026'],
    ['Teladoc Health Inc.', 'Software Engineer III', 'Mar 2022', 'Apr 2025'],
    ['DATIS HR Cloud Inc.', 'Web Application Developer', 'Jan 2020', 'Mar 2022'],
    ['ManTech Enterprises Inc.', 'Software Developer II', 'Feb 2018', 'Dec 2019'],
    ['Tampa1 Technology Solutions', 'Technology Specialist Intern', 'May 2017', 'Dec 2017'],
    ['Tata Consultancy Services', 'IT Analyst', 'Jun 2012', 'Jul 2016'],
  ]);
});

test('every job has three bullets without semicolons', () => {
  experienceData.forEach(({ bullets }) => {
    expect(bullets).toHaveLength(3);
    expect(bullets.join(' ')).not.toContain(';');
  });
});

test('every company with skills is a job on the career path', () => {
  const shortNames = experienceData.map(({ shortName }) => shortName);

  expect(new Set(shortNames).size).toBe(experienceData.length);
  expect(Object.keys(skillsByCompany).filter((name) => !shortNames.includes(name))).toEqual([]);
  // The three oldest jobs have no linked skills.
  expect(shortNames.filter((name) => !skillsByCompany[name])).toEqual(['ManTech', 'Tampa1', 'TCS']);
});
