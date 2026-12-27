import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { EMAIL } from '@/data/profile';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import ContactBar from './ContactBar';

const writeText = vi.fn();
vi.stubGlobal('navigator', { clipboard: { writeText } });

let setOnScreen: ReturnType<typeof stubIntersectionObserver>['setOnScreen'];

beforeEach(() => {
  ({ setOnScreen } = stubIntersectionObserver());
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  writeText.mockReset();
});

const copy = () => act(async () => { fireEvent.click(screen.getByRole('button')); });

test('Copy email copies the address, says so and then resets', async () => {
  vi.useFakeTimers();
  render(<ContactBar renderedYear={2026} />);
  expect(screen.getByRole('button').textContent).toBe('Copy email');

  await copy();
  expect(writeText).toHaveBeenCalledWith(EMAIL);
  expect(screen.getByRole('button').textContent).toBe('Copied');
  expect(screen.getByRole('status').textContent).toBe('Email address copied');

  act(() => { vi.advanceTimersByTime(2000); });
  expect(screen.getByRole('button').textContent).toBe('Copy email');
  expect(screen.getByRole('status').textContent).toBe('');
});

test('shows the address when the browser blocks copying', async () => {
  writeText.mockRejectedValue(new Error('blocked'));
  render(<ContactBar renderedYear={2026} />);

  await copy();
  expect(screen.getByRole('button').textContent).toBe('Copy email');
  expect(screen.getByRole('status').textContent).toContain(EMAIL);
});

test('the links go to the resume file, LinkedIn and GitHub', () => {
  render(<ContactBar renderedYear={2026} />);

  const resume = screen.getByRole('link', { name: 'Resume' });
  expect(resume.hasAttribute('download')).toBe(true);
  expect(existsSync(join(process.cwd(), 'public', resume.getAttribute('href')!))).toBe(true);
  expect(screen.getByRole('link', { name: 'LinkedIn' }).getAttribute('href')).toContain('linkedin.com/in/');
  expect(screen.getByRole('link', { name: 'GitHub' }).getAttribute('href')).toContain('github.com/');
});

test('the bar opens into a footer at the end of the page and closes above it', () => {
  render(<ContactBar renderedYear={2026} />);
  const bar = screen.getByRole('contentinfo');
  const isOpen = () => bar.hasAttribute('data-open');
  expect(isOpen()).toBe(false);

  // The marker at the end of the page is the only element observed.
  setOnScreen('div', true);
  expect(isOpen()).toBe(true);
  expect(bar.textContent).toContain('Open to new opportunities');
  expect(bar.textContent).toContain(`© ${new Date().getFullYear()} Sriram Voonna`);

  setOnScreen('div', false);
  expect(isOpen()).toBe(false);
});
