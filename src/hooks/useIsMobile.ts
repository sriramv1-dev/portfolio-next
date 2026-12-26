'use client';

import { useMediaQuery } from './useMediaQuery';

/** False on the server, so keep it for behavior and do layout in CSS. */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 767px)');
}
