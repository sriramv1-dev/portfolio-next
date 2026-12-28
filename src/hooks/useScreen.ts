'use client';

import { useSyncExternalStore } from 'react';

const PHONE = '(max-width: 767px)';

function subscribe(callback: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

/**
 * Which of two layouts to keep. Undefined in the server HTML, which holds both, so CSS has to hide one of them
 * at the same width or the page would jump on load.
 */
export function useScreen(): 'phone' | 'wide' | undefined {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(PHONE).matches ? 'phone' : 'wide'),
    () => undefined,
  );
}
