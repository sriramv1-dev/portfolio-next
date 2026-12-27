import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { projectsData } from '@/data/projects';
import ProjectsSection from './ProjectsSection';

beforeEach(() => {
  render(<ProjectsSection />);
});

afterEach(cleanup);

test('the section shows the engineering projects and nothing else', () => {
  const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

  expect(titles).toEqual(projectsData.engineering.map(({ title }) => title));
  expect(screen.queryByRole('tab')).toBeNull();
});

test.each(projectsData.engineering)('$title opens and closes its details', (project) => {
  const isVisible = (text: string) => !screen.getByText(text).closest('[hidden]');
  const details = [project.role, project.stack.join(', '), project.designDecision];
  const button = screen.getByRole('button', { name: `Details for ${project.title}` });

  expect(isVisible(project.problem)).toBe(true);
  expect(details.map(isVisible)).toEqual([false, false, false]);

  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(details.map(isVisible)).toEqual([true, true, true]);

  fireEvent.click(button);
  expect(details.map(isVisible)).toEqual([false, false, false]);
});

test.each(projectsData.engineering)('$title links to its code and live site', ({ title, repoUrl, liveUrl }) => {
  expect(screen.getByRole('link', { name: `Code for ${title}` }).getAttribute('href')).toBe(repoUrl);
  expect(screen.getByRole('link', { name: `Live site for ${title}` }).getAttribute('href')).toBe(liveUrl);
});
