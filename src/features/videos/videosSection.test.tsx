import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { projectsData, videoTools } from '@/data/projects';
import VideosSection from './VideosSection';

const videos = projectsData.video;

beforeEach(() => {
  render(<VideosSection videos={videos} />);
});

afterEach(cleanup);

test('the shelf shows every video as a lazy picture and a title that opens YouTube in a new tab', () => {
  const links = screen.getAllByRole('link');

  expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual(
    videos.map(({ title, url }) => [title, url]),
  );
  expect(links.every((link) => link.getAttribute('target') === '_blank')).toBe(true);

  const pictures = [...document.querySelectorAll('img')];
  expect(pictures).toHaveLength(videos.length);
  expect(pictures.every((picture) => picture.getAttribute('loading') === 'lazy')).toBe(true);
});

test('the section says which AI tools made the videos', () => {
  for (const { step, tools } of videoTools) {
    expect(screen.getByText(step).nextElementSibling!.textContent).toBe(tools.join(', '));
  }
});

test('the arrows move the shelf by whole cards and stop at each end', () => {
  // jsdom has no layout: cards every 200px, in a shelf that shows two and a bit inside its padding.
  const shelf = screen.getByRole('list');
  Object.defineProperties(shelf, { clientWidth: { value: 600 }, scrollWidth: { value: 2100 } });
  shelf.style.paddingLeft = '24px';
  Object.defineProperty(shelf.children[0], 'offsetWidth', { value: 184 });
  Object.defineProperty(shelf.children[1], 'offsetLeft', { value: 200 });
  shelf.scrollBy = (({ left }: ScrollToOptions) => {
    shelf.scrollLeft = Math.min(1500, Math.max(0, shelf.scrollLeft + left!));
    fireEvent.scroll(shelf);
  }) as typeof shelf.scrollBy;
  fireEvent.scroll(shelf);

  const previous = screen.getByRole('button', { name: 'Previous videos' });
  const next = screen.getByRole('button', { name: 'Next videos' });
  const disabled = () => [previous, next].map((button) => button.getAttribute('aria-disabled'));

  expect(disabled()).toEqual(['true', 'false']);
  fireEvent.click(previous);
  expect(shelf.scrollLeft).toBe(0);

  fireEvent.click(next);
  expect(shelf.scrollLeft).toBe(400);
  expect(disabled()).toEqual(['false', 'false']);

  for (let i = 0; i < 5; i++) fireEvent.click(next);
  expect(shelf.scrollLeft).toBe(1500);
  expect(disabled()).toEqual(['false', 'true']);

  fireEvent.click(previous);
  expect(shelf.scrollLeft).toBe(1100);
});
