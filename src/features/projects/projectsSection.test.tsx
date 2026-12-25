import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { projectsData } from '@/data/projects';
import ProjectsSection from './ProjectsSection';

beforeEach(() => {
  render(<ProjectsSection videos={projectsData.video} renderedYear={2026} />);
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

test('a video card shows its text and one link, with nothing to open', () => {
  const [video] = projectsData.video;
  fireEvent.click(screen.getByRole('tab', { name: 'Videos' }));

  expect(screen.getByRole('link', { name: video.title }).getAttribute('href')).toBe(video.url);
  expect(screen.getByText(video.description).closest('[hidden]')).toBeNull();
  expect(panel().queryAllByRole('button')).toEqual([]);
});

test('a video without a description still has its title and link', () => {
  cleanup();
  render(<ProjectsSection videos={[{ ...projectsData.video[0], description: '' }]} renderedYear={2026} />);
  fireEvent.click(screen.getByRole('tab', { name: 'Videos' }));

  expect(titles()).toEqual([projectsData.video[0].title]);
  expect(panel().getAllByRole('link')).toHaveLength(1);
  expect(document.querySelector('#projects-panel-videos p')).toBeNull();
});
