'use client';

import { useSyncExternalStore } from 'react';

const PHONE = '(max-width: 767px)';

function subscribe(callback: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

function readScreen() {
  return window.matchMedia(PHONE).matches ? 'phone' : 'wide';
}

export type Screen = 'phone' | 'wide';

/**
 * Which of two layouts to keep: phones, or tablets and web ("wide"). Undefined in the server HTML, which holds
 * both, so CSS has to hide the other one at the same width or the page would jump on load.
 */
export function useScreen(): Screen | undefined {
  return useSyncExternalStore<Screen | undefined>(subscribe, readScreen, () => undefined);
}
