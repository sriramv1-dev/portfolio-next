import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { projectsData } from '@/data/projects';
import ProjectsClient from './ProjectsClient';

afterEach(cleanup);

test.each(projectsData.engineering)('$title shows its details, repo link and live link', (project) => {
  render(<ProjectsClient projects={projectsData} />);
  const card = within(
    screen.getAllByRole('article').find((article) => within(article).queryByRole('heading', { name: project.title }))!,
  );

  for (const text of [project.problem, project.role, project.stack.join(', '), project.designDecision]) {
    expect(card.getByText(text)).toBeDefined();
  }
  expect(card.getByRole('link', { name: `Code for ${project.title}` }).getAttribute('href')).toBe(project.repoUrl);
  expect(card.getByRole('link', { name: `Live site for ${project.title}` }).getAttribute('href')).toBe(project.liveUrl);
});

test('engineering work comes before videos', () => {
  render(<ProjectsClient projects={projectsData} />);

  const sections = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
  expect(sections).toEqual(['Engineering', 'Videos']);
});

test('the video stack is a button, and focus follows the visitor in and back out', async () => {
  render(<ProjectsClient projects={projectsData} />);

  fireEvent.click(screen.getByRole('button', { name: 'Video Content' }));
  const backButton = screen.getByRole('button', { name: 'Back to Overview' });
  expect(document.activeElement).toBe(backButton);
  expect(await screen.findByRole('link', { name: /Time Traveller/ })).toBeDefined();
  expect(screen.getByRole('heading', { name: 'Engineering' })).toBeDefined();

  fireEvent.click(backButton);
  const stack = await screen.findByRole('button', { name: 'Video Content' });
  expect(document.activeElement).toBe(stack);
});
