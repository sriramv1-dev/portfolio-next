import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import ContactSection from './ContactSection';

test('the resume link has a dated label and points to a file that exists', () => {
  render(<ContactSection />);

  const link = screen.getByRole('link', { name: /Download resume/ });
  expect(link.textContent).toContain('PDF · Updated Dec 2026');
  expect(existsSync(join(process.cwd(), 'public', link.getAttribute('href')!))).toBe(true);
});
