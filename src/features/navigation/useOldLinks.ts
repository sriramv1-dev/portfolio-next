import { useEffect } from 'react';
import { sectionHref, type SectionId } from '@/data/sections';

const MOVED: Record<string, SectionId> = {
  '#home': 'about',
  '#contact': 'about',
  '#experience': 'journey',
  '#skills': 'journey',
};

/** Sends links to sections that no longer exist to the ones that replaced them. The server never sees the hash. */
export function useOldLinks() {
  useEffect(() => {
    const redirect = () => {
      const id = MOVED[window.location.hash];
      if (id) window.location.replace(sectionHref(id));
    };
    redirect();
    window.addEventListener('hashchange', redirect);
    return () => window.removeEventListener('hashchange', redirect);
  }, []);
}
