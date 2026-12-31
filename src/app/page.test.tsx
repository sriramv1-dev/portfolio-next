import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import nextConfig from '../../next.config';
import { ThemeProvider } from '@/context/ThemeContext';
import { experienceData } from '@/data/portfolio';
import { allSkillNames } from '@/data/skills';
import { SECTIONS } from '@/data/sections';
import { JourneyProvider } from '@/features/journey';
import { Navbar } from '@/features/navigation';
import { stubIntersectionObserver } from '@/test/intersectionObserver';
import { stubMedia } from '@/test/media';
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
    <JourneyProvider>
      <Navbar />
      {page}
    </JourneyProvider>
  </ThemeProvider>
);
const ids = SECTIONS.map(({ id }) => id);

test('the page has every section in menu order', () => {
  render(site);

  expect(ids).toEqual(['about', 'journey', 'projects', 'videos']);
  // The last one is for phones and web, and has no menu link.
  const sections = [...document.querySelectorAll('main > section')];
  expect(sections.map(({ id }) => id)).toEqual([...ids, '']);
  expect(sections.at(-1)!.getAttribute('aria-label')).toBe('Education');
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

test('the Portfolio card shows the character drawn in About', () => {
  render(site);

  const target = document.querySelector('#projects use')!.getAttribute('href')!;
  expect(document.querySelector(`#about ${target}`)).not.toBeNull();
});

test('the server HTML has the section links and the sections they point to', () => {
  const html = document.createElement('div');
  html.innerHTML = renderToString(site);

  const [links, phoneLinks] = [...html.querySelectorAll('nav')].map((nav) =>
    [...nav.querySelectorAll('a')].map((link) => link.getAttribute('href')),
  );
  expect(links).toEqual(ids.map((id) => `/#${id}`));
  expect(phoneLinks).toEqual(['/#journey', '/#projects', '/#videos']);
  for (const id of ids) {
    expect(html.querySelector(`section#${id}`)).not.toBeNull();
  }
});

test('the old pages redirect permanently to their sections', async () => {
  const redirects = await nextConfig.redirects!();

  expect(redirects).toEqual([
    { source: '/companies', destination: '/#journey', permanent: true },
    { source: '/skills', destination: '/#journey', permanent: true },
    { source: '/projects', destination: '/#projects', permanent: true },
    { source: '/contact', destination: '/#about', permanent: true },
  ]);
});

test('About shows the summary, education and certifications', () => {
  render(site);

  const about = document.querySelector('#about')!.textContent;
  const phoneEducation = screen.getByRole('region', { name: 'Education' }).textContent;
  for (const text of [
    'Hi.. I am',
    'Senior Full Stack Developer',
    'I make complex enterprise apps feel simple, using React, Node.js and AI.',
  ]) {
    expect(about).toContain(text);
  }
  for (const text of [
    'M.S., Business Analytics and Information Systems',
    'University of South Florida, 2017',
    'B.Tech., Electronics & Communications Engineering',
    'Koneru Lakshmaiah College of Engineering, 2012',
  ]) {
    expect(about).toContain(text);
    expect(phoneEducation).toContain(text);
  }
});

test('each certification has its issuer, its logo and a link when it has a public page', () => {
  render(site);

  const about = within(screen.getByRole('region', { name: 'About' }));
  const list = about.getByRole('heading', { name: 'Certifications' }).nextElementSibling!;
  const items = [...list.children].map((item) => ({
    text: [...item.querySelectorAll('p')].map((p) => p.textContent!.trim()),
    logo: /certs[^&]+\.png/.exec(decodeURIComponent(item.querySelector('img')!.src))![0],
    link: item.querySelector('a')?.getAttribute('href'),
  }));

  expect(items).toEqual([
    {
      text: ['Claude Certified Associate – Foundations', 'Anthropic'],
      logo: 'certs/claude-certified-associate.png',
      link: undefined,
    },
    {
      text: ['DAT201x: Querying Data with Transact-SQL', 'Microsoft · edX'],
      logo: 'certs/microsoft.png',
      link: 'https://courses.edx.org/certificates/d9ed43c5b0ef46e999693707dc7e61d0',
    },
    {
      text: ['Professional Scrum Master I (PSM I)', 'Scrum.org'],
      logo: 'certs/psm-i.png',
      link: 'https://scrum.org/certificates/534932',
    },
  ]);
  for (const { logo } of items) {
    expect(existsSync(join(process.cwd(), 'public', logo))).toBe(true);
  }

  const link = about.getByRole('link', {
    name: 'Professional Scrum Master I (PSM I), view certificate, opens in a new tab',
  });
  expect(link.getAttribute('target')).toBe('_blank');
});

test('the server HTML has the work of every job', () => {
  const html = document.createElement('div');
  html.innerHTML = renderToString(site);

  for (const { role, bullets } of experienceData) {
    for (const text of [role, ...bullets]) expect(html.querySelector('#journey')!.textContent).toContain(text);
  }
});

test('the server HTML has every layout of Journey, with every skill and Humana open', () => {
  const html = document.createElement('div');
  html.innerHTML = renderToString(site);

  const text = html.querySelector('#journey')!.textContent;
  for (const name of allSkillNames) expect(text).toContain(name);
  const open = html.querySelectorAll('#journey [aria-expanded="true"]');
  expect([...open].map(({ textContent }) => textContent)).toEqual(['Humana Aug 2026 — Present']);
  expect(html.querySelector('#journey [aria-pressed]')).not.toBeNull();
});

test('the only skill search is in the top bar', () => {
  render(site);

  const search = screen.getByRole('textbox', { name: 'Search skills' });
  expect(search.closest('header')).not.toBeNull();
  expect(document.body.textContent).not.toContain('●');
});

test('the page has no semicolons in any layout', () => {
  const html = document.createElement('div');
  html.innerHTML = renderToString(site);

  expect(html.textContent).not.toContain(';');
});

test('web starts with Journey, without About, and ends with education', () => {
  stubMedia('(min-width: 1280px)');
  render(site);

  expect(document.querySelector('#about')).toBeNull();
  expect(screen.queryByText('Hi.. I am')).toBeNull();
  expect(screen.getAllByRole('heading', { level: 1 }).map((h1) => h1.closest('section')!.id)).toEqual(['journey']);
  expect(screen.getAllByText('University of South Florida, 2017')).toHaveLength(1);
  // The wheel and the Portfolio card show the one drawing.
  expect(document.querySelectorAll('#character')).toHaveLength(1);
  expect(document.querySelectorAll('use[href="#character"]')).toHaveLength(2);

  const all = [...document.querySelectorAll('[id]')].map(({ id }) => id);
  expect(all).toEqual([...new Set(all)]);

  const nav = screen.getAllByRole('navigation', { name: 'Sections' })[0];
  expect(within(nav).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
    '/#journey', '/#projects', '/#videos',
  ]);
  expect(within(nav).getByRole('link', { name: 'Journey' }).getAttribute('aria-current')).toBe('location');
  expect(screen.getByRole('link', { name: 'SV, back to top' }).getAttribute('href')).toBe('/#journey');
});

test('the bottom bar has the only contact actions', () => {
  render(site);

  const controls = [...document.querySelectorAll('footer :is(button, a)')].map(({ textContent }) => textContent);
  expect(controls).toEqual(['Copy email', 'Resume', 'LinkedIn', 'GitHub']);
  for (const name of controls) {
    expect(screen.getAllByText(name!)).toHaveLength(1);
  }
});
