import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import CompaniesTimeline from './CompaniesTimeline';
import CompaniesTimelineMobile from './CompaniesTimelineMobile';

afterEach(cleanup);

test.each([
  { layout: 'desktop', timeline: <CompaniesTimeline isTablet={false} /> },
  { layout: 'tablet', timeline: <CompaniesTimeline isTablet /> },
  { layout: 'mobile', timeline: <CompaniesTimelineMobile /> },
])('$layout timeline lists Humana first as the only current job', ({ timeline }) => {
  render(timeline);

  const dateRanges = screen.getAllByText(/ — /).map(({ textContent }) => textContent);
  expect(dateRanges.slice(0, 2)).toEqual(['Aug 2026 — Present', 'Jul 2025 — Jul 2026']);

  const currentBadge = screen.getByText('Current');
  expect(within(currentBadge.parentElement!).getByText(/Humana/)).toBeTruthy();
});
