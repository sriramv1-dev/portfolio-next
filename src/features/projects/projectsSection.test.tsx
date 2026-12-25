import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { projectsData } from '@/data/projects';
import ProjectsSection from './ProjectsSection';

beforeEach(() => {
  render(<ProjectsSection />);
});

afterEach(cleanup);

const panel = () => within(screen.getByRole('tabpanel'));
const titles = () => panel().getAllByRole('heading').map((heading) => heading.textContent);

test('Engineering is the first tab, and Videos shows every video', () => {
  expect(titles()).toEqual(projectsData.engineering.map(({ title }) => title));

  fireEvent.click(screen.getByRole('tab', { name: 'Videos' }));
  expect(titles()).toEqual(projectsData.video.map(({ title }) => title));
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

test('a video card links to the video and opens its description', () => {
  const [video] = projectsData.video;
  fireEvent.click(screen.getByRole('tab', { name: 'Videos' }));

  expect(screen.getByRole('link', { name: `Watch ${video.title}` })).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: `Details for ${video.title}` }));
  expect(screen.getByText(video.description).closest('[hidden]')).toBeNull();
});
