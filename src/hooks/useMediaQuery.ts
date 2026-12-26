'use client';

import { useCallback, useSyncExternalStore } from 'react';

/** False on the server, so keep it for behavior and do layout in CSS. */
export function useMediaQuery(media: string): boolean {
  const subscribe = useCallback(
    (callback: () => void) => {
      const query = window.matchMedia(media);
      query.addEventListener('change', callback);
      return () => query.removeEventListener('change', callback);
    },
    [media],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(media).matches, () => false);
}
