'use client';

import { useSyncExternalStore } from 'react';

const PHONE = '(max-width: 767px)';
const WEB = '(min-width: 1280px)';

function subscribe(callback: () => void) {
  const queries = [PHONE, WEB].map((media) => window.matchMedia(media));
  queries.forEach((query) => query.addEventListener('change', callback));
  return () => queries.forEach((query) => query.removeEventListener('change', callback));
}

function readScreen() {
  if (window.matchMedia(PHONE).matches) return 'phone';
  return window.matchMedia(WEB).matches ? 'web' : 'wide';
}

export type Screen = 'phone' | 'wide' | 'web';

/**
 * Which of three layouts to keep: phones, tablets and narrow windows ("wide"), or web. Undefined in the server
 * HTML, which holds them all, so CSS has to hide the others at the same widths or the page would jump on load.
 */
export function useScreen(): Screen | undefined {
  return useSyncExternalStore<Screen | undefined>(subscribe, readScreen, () => undefined);
}
