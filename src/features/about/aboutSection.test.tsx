import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { stubMedia } from '@/test/media';
import AboutSection from './AboutSection';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('phones have the name, the headline and the three steps', () => {
  stubMedia('(max-width: 767px)');
  render(<AboutSection />);

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Sriram Voonna');
  expect(screen.getAllByRole('listitem').map(({ textContent }) => textContent!.trim())).toEqual([
    'Dream it Ideas become screens that feel simple.',
    'Build it Solid services, well tested.',
    'Modernize it Old systems get new life, with AI where it helps.',
  ]);
});

test('wider screens keep only the drawing, which the wheel and the Portfolio card show', () => {
  stubMedia();
  render(<AboutSection />);

  expect(screen.queryByRole('heading')).toBeNull();
  expect(document.querySelector('#about')).toBeNull();
  expect(document.querySelector('#character')).not.toBeNull();
});
