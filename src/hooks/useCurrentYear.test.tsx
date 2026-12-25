import { act } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { useCurrentYear } from './useCurrentYear';

function Year() {
  return <p>{useCurrentYear(2026)}</p>;
}

afterEach(() => vi.useRealTimers());

test('a page cached last year shows the new year once it loads', async () => {
  vi.useFakeTimers({ now: new Date(2027, 0, 1), toFake: ['Date'] });
  const onRecoverableError = vi.fn();
  const container = document.createElement('div');
  container.innerHTML = renderToString(<Year />);
  expect(container.textContent).toBe('2026');

  await act(async () => hydrateRoot(container, <Year />, { onRecoverableError }));
  expect(container.textContent).toBe('2027');
  expect(onRecoverableError).not.toHaveBeenCalled();
});
