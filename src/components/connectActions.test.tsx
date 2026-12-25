import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { EMAIL } from '@/data/profile';
import ConnectActions from './ConnectActions';

const writeText = vi.fn();
vi.stubGlobal('navigator', { clipboard: { writeText } });

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  writeText.mockReset();
});

const copy = () => act(async () => { fireEvent.click(screen.getByRole('button')); });

test('Copy email copies the address, says so and then resets', async () => {
  vi.useFakeTimers();
  render(<ConnectActions />);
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
  render(<ConnectActions />);

  await copy();
  expect(screen.getByRole('button').textContent).toBe('Copy email');
  expect(screen.getByRole('status').textContent).toContain(EMAIL);
});

test('the links go to the resume file, LinkedIn and GitHub', () => {
  render(<ConnectActions />);

  const resume = screen.getByRole('link', { name: 'Resume' });
  expect(resume.hasAttribute('download')).toBe(true);
  expect(existsSync(join(process.cwd(), 'public', resume.getAttribute('href')!))).toBe(true);
  expect(screen.getByRole('link', { name: 'LinkedIn' }).getAttribute('href')).toContain('linkedin.com/in/');
  expect(screen.getByRole('link', { name: 'GitHub' }).getAttribute('href')).toContain('github.com/');
});
