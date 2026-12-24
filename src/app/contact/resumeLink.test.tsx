import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import ContactPage from './page';

test('the resume link has a dated label and points to a file that exists', () => {
  // jsdom has no IntersectionObserver, which the page's scroll animations need.
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });

  render(<ContactPage />);

  const link = screen.getByRole('link', { name: /Download resume/ });
  expect(link.textContent).toContain('PDF · Updated Dec 2026');
  expect(existsSync(join(process.cwd(), 'public', link.getAttribute('href')!))).toBe(true);
});
