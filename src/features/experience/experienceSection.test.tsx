import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { experienceData } from '@/data/portfolio';
import ExperienceSection from './ExperienceSection';
import styles from './ct.module.css';

beforeEach(() => {
  render(<ExperienceSection />);
});

afterEach(cleanup);

const tabs = () => screen.getAllByRole('tab');
const panel = () => within(screen.getByRole('tabpanel'));

test('Humana comes first, is open and is the only current job', () => {
  expect(tabs()).toHaveLength(experienceData.length);
  expect(tabs()[0].textContent).toBe('HumanaCurrentAug 2026 — Present');
  expect(tabs()[1].textContent).toBe('Goldman SachsJul 2025 — Jul 2026');
  expect(tabs().filter((tab) => tab.textContent!.includes('Current'))).toHaveLength(1);
  expect(panel().getByText('Humana')).toBeDefined();
});

test('choosing a company shows its role and work, and hides the others', () => {
  const job = experienceData[2];
  fireEvent.click(tabs()[2]);

  expect(panel().getByRole('heading', { name: job.role })).toBeDefined();
  expect(panel().getAllByRole('listitem').map((item) => item.textContent)).toEqual(job.bullets);
});

test('the up and down arrow keys move through the companies', () => {
  const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
  const selected = () => tabs().findIndex((tab) => tab.getAttribute('aria-selected') === 'true');

  tabs()[0].focus();
  for (const [key, index] of [['ArrowDown', 1], ['ArrowUp', 0], ['ArrowUp', 6], ['Home', 0], ['End', 6]] as const) {
    press(key);
    expect(selected()).toBe(index);
    expect(document.activeElement).toBe(tabs()[index]);
  }
});

test('the server HTML has every job', () => {
  const html = document.createElement('div');
  html.innerHTML = renderToString(<ExperienceSection />);

  for (const { bullets } of experienceData) {
    expect(html.textContent).toContain(bullets[0]);
  }
});

test('phones start with the three latest jobs, and one button shows and hides the rest', () => {
  const scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView;
  const olderJobs = () =>
    screen.getAllByRole('tabpanel', { hidden: true }).map((job) => job.classList.contains(styles.older));
  const button = screen.getByRole('button', { name: 'Show all' });
  const collapsed = experienceData.map((_, i) => i >= 3);

  expect(olderJobs()).toEqual(collapsed);
  expect(button.getAttribute('aria-expanded')).toBe('false');

  fireEvent.click(button);
  expect(olderJobs()).not.toContain(true);
  expect(button.textContent).toBe('Show less');
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(scrollIntoView).not.toHaveBeenCalled();

  fireEvent.click(button);
  expect(olderJobs()).toEqual(collapsed);
  expect(button.textContent).toBe('Show all');
  expect(scrollIntoView).toHaveBeenCalledOnce();
});
