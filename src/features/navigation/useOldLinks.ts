import { useEffect } from 'react';
import { sectionHref } from '@/data/sections';

const OLD_HASHES = ['#home', '#contact'];

/** Sends links to sections that no longer exist to About. The server never sees the hash. */
export function useOldLinks() {
  useEffect(() => {
    const redirect = () => {
      if (OLD_HASHES.includes(window.location.hash)) window.location.replace(sectionHref('about'));
    };
    redirect();
    window.addEventListener('hashchange', redirect);
    return () => window.removeEventListener('hashchange', redirect);
  }, []);
}
