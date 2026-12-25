import { cleanup, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import nextConfig from '../../next.config';
import { ThemeProvider } from '@/context/ThemeContext';
import { SUMMARY } from '@/data/profile';
import { SECTIONS } from '@/data/sections';
import { Navbar } from '@/features/navigation';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubSystemTheme } from '@/test/systemTheme';
import Page from './page';

// The page then shows the saved videos and never calls YouTube.
vi.stubEnv('YOUTUBE_API_KEY', '');

beforeEach(() => {
  stubSystemTheme(false);
  stubIntersectionObserver();
});

afterEach(cleanup);

const page = await Page();
const site = (
  <ThemeProvider>
    <Navbar />
    {page}
  </ThemeProvider>
);
const ids = SECTIONS.map(({ id }) => id);

test('the page has every section in menu order', () => {
  render(site);

  expect([...document.querySelectorAll('main > section')].map(({ id }) => id)).toEqual(ids);
  for (const { label } of SECTIONS) {
    expect(screen.getByRole('region', { name: label })).toBeDefined();
  }
});

test('the only h1 is the name, and every later section starts with an h2', () => {
  render(site);

  expect(screen.getAllByRole('heading', { level: 1 }).map((h1) => h1.textContent)).toEqual(['Sriram Voonna']);
  for (const id of ids.slice(1)) {
    expect(document.querySelectorAll(`#${id} h2`)).toHaveLength(1);
  }
});

test('no id is used twice', () => {
  render(site);

  const all = [...document.querySelectorAll('[id]')].map(({ id }) => id);
  expect(all).toEqual([...new Set(all)]);
});

test('the Portfolio card shows the character drawn on Home', () => {
  render(site);

  const target = document.querySelector('#projects use')!.getAttribute('href')!;
  expect(document.querySelector(`#home ${target}`)).not.toBeNull();
});

test('the server HTML has the section links and the sections they point to', () => {
  const html = document.createElement('div');
  html.innerHTML = renderToString(site);

  const links = [...html.querySelectorAll('nav a')].map((link) => link.getAttribute('href'));
  expect(links).toEqual(ids.map((id) => `/#${id}`));
  for (const id of ids) {
    expect(html.querySelector(`section#${id}`)).not.toBeNull();
  }
});

test('the old pages redirect permanently to their sections', async () => {
  const redirects = await nextConfig.redirects!();

  expect(redirects).toEqual([
    { source: '/companies', destination: '/#experience', permanent: true },
    { source: '/skills', destination: '/#skills', permanent: true },
    { source: '/projects', destination: '/#projects', permanent: true },
    { source: '/contact', destination: '/#contact', permanent: true },
  ]);
});

test('Home shows the summary, education and certifications', () => {
  render(site);

  for (const text of [
    SUMMARY,
    'M.S., Business Analytics and Information Systems',
    'University of South Florida, 2017',
    'B.Tech., Electronics & Communications Engineering',
    'Koneru Lakshmaiah College of Engineering, 2012',
    'Claude Certified Associate – Foundations',
    'Professional Scrum Master I (PSM I)',
    'DAT201x: Querying Data with Transact-SQL',
  ]) {
    expect(screen.getByText(text)).toBeDefined();
  }
});

test('the summary has three sentences, and the page has no semicolons', () => {
  render(site);

  expect(SUMMARY.split('. ')).toHaveLength(3);
  expect(document.body.textContent).not.toContain(';');
});

test('the footer is at the end of Contact', () => {
  render(site);

  expect(document.querySelector('#contact')!.lastElementChild!.tagName).toBe('FOOTER');
});
