import { useEffect } from 'react';
import { sectionHref, type SectionId } from '@/data/sections';
import type { Screen } from '@/hooks/useScreen';

const MOVED: Record<string, SectionId> = {
  '#home': 'about',
  '#contact': 'about',
  '#experience': 'journey',
  '#skills': 'journey',
};
/** From 768px there is no About. */
const MOVED_WHEN_WIDE: Record<string, SectionId> = {
  ...MOVED,
  '#about': 'journey',
  '#home': 'journey',
  '#contact': 'journey',
};

/** Sends links to sections that no longer exist to the ones that replaced them. The server never sees the hash. */
export function useOldLinks(screen?: Screen) {
  useEffect(() => {
    if (!screen) return;
    const redirect = () => {
      const id = (screen === 'wide' ? MOVED_WHEN_WIDE : MOVED)[window.location.hash];
      if (id) window.location.replace(sectionHref(id));
    };
    redirect();
    window.addEventListener('hashchange', redirect);
    return () => window.removeEventListener('hashchange', redirect);
  }, [screen]);
}
