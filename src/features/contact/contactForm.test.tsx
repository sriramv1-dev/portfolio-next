import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import ContactSection from './ContactSection';

test('every contact field is found by its label', () => {
  render(<ContactSection />);

  for (const label of ['Name', 'Email', 'Subject', 'Message']) {
    expect(screen.getByLabelText(label).getAttribute('name')).toBe(label.toLowerCase());
  }
});
