'use client';

import { useSyncExternalStore } from 'react';

const PHONE = '(max-width: 767px)';

const subscribe = (callback: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};

/** False on the server, so keep it for behavior and do layout in CSS. */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => false);
}
