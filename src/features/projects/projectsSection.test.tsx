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

test('a video card is a lazy thumbnail and a title that links to the video', () => {
  const [video] = projectsData.video;
  fireEvent.click(screen.getByRole('tab', { name: 'Videos' }));

  const link = screen.getByRole('link', { name: video.title });
  expect(link.getAttribute('href')).toBe(video.url);
  expect(link.getAttribute('target')).toBe('_blank');
  expect(panel().getAllByRole('link')).toHaveLength(projectsData.video.length);
  expect(screen.queryByText(video.description)).toBeNull();

  const thumbnails = [...document.querySelectorAll('#projects-panel-videos img')];
  expect(thumbnails).toHaveLength(projectsData.video.length);
  expect(thumbnails.every((image) => image.getAttribute('loading') === 'lazy')).toBe(true);
});

test('the arrows move the row by whole cards and stop at each end', () => {
  expect(screen.queryByRole('button', { name: 'Next videos' })).toBeNull();

  // jsdom has no layout: 10 cards, one every 200px, in a row that shows two and a bit inside its padding.
  const row = document.querySelector<HTMLElement>('#projects-panel-videos > div')!;
  Object.defineProperties(row, { clientWidth: { value: 600 }, scrollWidth: { value: 2100 } });
  row.style.paddingLeft = '24px';
  Object.defineProperty(row.children[0], 'offsetWidth', { value: 184 });
  Object.defineProperty(row.children[1], 'offsetLeft', { value: 200 });
  row.scrollBy = (({ left }: ScrollToOptions) => {
    row.scrollLeft = Math.min(1500, Math.max(0, row.scrollLeft + left!));
    fireEvent.scroll(row);
  }) as typeof row.scrollBy;

  fireEvent.click(screen.getByRole('tab', { name: 'Videos' }));
  const previous = screen.getByRole('button', { name: 'Previous videos' });
  const next = screen.getByRole('button', { name: 'Next videos' });
  const disabled = () => [previous, next].map((button) => button.getAttribute('aria-disabled'));

  expect(disabled()).toEqual(['true', 'false']);
  fireEvent.click(previous);
  expect(row.scrollLeft).toBe(0);

  fireEvent.click(next);
  expect(row.scrollLeft).toBe(400);
  expect(disabled()).toEqual(['false', 'false']);

  for (let i = 0; i < 5; i++) fireEvent.click(next);
  expect(row.scrollLeft).toBe(1500);
  expect(disabled()).toEqual(['false', 'true']);

  fireEvent.click(previous);
  expect(row.scrollLeft).toBe(1100);
});
