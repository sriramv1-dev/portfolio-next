import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { projectsData } from '@/data/projects';
import ProjectsClient from './ProjectsClient';

test('a project stack is a button, and focus follows the visitor in and back out', async () => {
  render(<ProjectsClient projects={projectsData} />);

  fireEvent.click(screen.getByRole('button', { name: 'Web Applications' }));
  const backButton = screen.getByRole('button', { name: 'Back to Overview' });
  expect(document.activeElement).toBe(backButton);
  expect(await screen.findByRole('link', { name: /Nostalgia Cricket Card/ })).toBeDefined();

  fireEvent.click(backButton);
  const stack = await screen.findByRole('button', { name: 'Web Applications' });
  expect(document.activeElement).toBe(stack);
});
