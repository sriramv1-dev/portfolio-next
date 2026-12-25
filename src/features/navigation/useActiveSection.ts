import { useEffect, useState } from 'react';
import { SECTIONS, type SectionId } from '@/data/sections';

/** The section that crosses a line 40% of the way down the window. */
export function useActiveSection(): SectionId {
  const [activeId, setActiveId] = useState<SectionId>('about');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.find(({ isIntersecting }) => isIntersecting);
        if (entering) setActiveId(entering.target.id as SectionId);
      },
      { rootMargin: '-40% 0px -60% 0px' },
    );
    SECTIONS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return activeId;
}
