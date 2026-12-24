import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import Hero from './Hero';

test('the home page shows the current headline', () => {
  render(<Hero />);

  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Senior Full Stack Developer');
});
