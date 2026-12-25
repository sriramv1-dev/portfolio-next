import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { experienceData } from '@/data/portfolio';
import ExperienceSection from './ExperienceSection';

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

test('every job stays in the page for phones, which show them all', () => {
  for (const { bullets } of experienceData) {
    expect(screen.getByText(bullets[0])).toBeDefined();
  }
});
