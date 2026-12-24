import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import ContactPage from './page';

test('every contact field is found by its label', () => {
  // jsdom has no IntersectionObserver, which the page's scroll animations need.
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });

  render(<ContactPage />);

  for (const label of ['Name', 'Email', 'Subject', 'Message']) {
    expect(screen.getByLabelText(label).getAttribute('name')).toBe(label.toLowerCase());
  }
});
