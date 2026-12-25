import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const getYear = () => new Date().getFullYear();

/**
 * The year on the visitor's clock. The page is cached, so its HTML may hold last year:
 * pass the year it was rendered with, and it is corrected once the page loads.
 */
export function useCurrentYear(renderedYear: number): number {
  return useSyncExternalStore(subscribe, getYear, () => renderedYear);
}
