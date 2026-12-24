import { expect, test } from 'vitest';
import { experienceData } from './portfolio';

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
