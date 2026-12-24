import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { SUMMARY } from '@/data/profile';
import HomePage from './page';

test('Home shows the summary, education and certifications below the hero', () => {
  render(<HomePage />);

  expect(screen.getAllByRole('heading').map((heading) => heading.textContent).slice(-4)).toEqual([
    'Senior Full Stack Developer',
    'Summary',
    'Education',
    'Certifications',
  ]);
  for (const text of [
    SUMMARY,
    'M.S., Business Analytics and Information Systems',
    'University of South Florida, 2017',
    'B.Tech., Electronics & Communications Engineering',
    'Koneru Lakshmaiah College of Engineering, 2012',
    'Claude Certified Associate – Foundations',
    'Professional Scrum Master I (PSM I)',
    'DAT201x: Querying Data with Transact-SQL',
  ]) {
    expect(screen.getByText(text)).toBeDefined();
  }
});

test('the summary has three sentences and no semicolons', () => {
  expect(SUMMARY.split('. ')).toHaveLength(3);
  expect(SUMMARY).not.toContain(';');
});
