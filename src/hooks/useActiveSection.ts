import { useEffect, useState } from 'react';
import { SECTIONS, type SectionId } from '@/data/sections';
import { useScreen } from './useScreen';

/** The section that crosses a line 40% of the way down the window. From 768px, Journey takes the place of About. */
export function useActiveSection(): SectionId {
  const isWide = useScreen() === 'wide';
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
  }, [isWide]);

  return isWide && activeId === 'about' ? 'journey' : activeId;
}
