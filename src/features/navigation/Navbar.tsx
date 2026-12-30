'use client';

import type { IconType } from 'react-icons';
import { IoBusinessOutline, IoExtensionPuzzleOutline, IoPlayCircleOutline } from 'react-icons/io5';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import { PHONE_SECTIONS, SECTIONS, WEB_SECTIONS, sectionHref } from '@/data/sections';
import { SkillSearch } from '@/features/journey';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useScreen } from '@/hooks/useScreen';
import styles from './navbar.module.css';
import { useOldLinks } from './useOldLinks';

const icons: Record<(typeof PHONE_SECTIONS)[number]['id'], IconType> = {
  journey: IoBusinessOutline,
  projects: IoExtensionPuzzleOutline,
  videos: IoPlayCircleOutline,
};

/** The top bar. The server HTML has both sets of links, and CSS shows the names or, on phones, the icons. */
export default function Navbar() {
  const activeId = useActiveSection();
  const screen = useScreen();
  // On phones, About is the top of the Journey screen.
  const activePhoneId = activeId === 'about' ? 'journey' : activeId;
  useOldLinks(screen);

  // The results are in Journey. Its link does the same, but would add a Back step for each search.
  const showResults = () => {
    if (activeId !== 'journey') document.getElementById('journey')?.scrollIntoView();
  };

  return (
    <header className={styles.bar}>
      <a href={sectionHref(screen === 'web' ? 'journey' : 'about')} className={styles.logo} aria-label="SV, back to top">
        SV
      </a>
      <nav aria-label="Sections" className={styles.links}>
        {(screen === 'web' ? WEB_SECTIONS : SECTIONS).map(({ id, label }) => (
          <a key={id} data-section={id} href={sectionHref(id)} aria-current={id === activeId ? 'location' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <SkillSearch onType={showResults} />
      <nav aria-label="Sections" className={styles.iconLinks}>
        {PHONE_SECTIONS.map(({ id, label }) => {
          const Icon = icons[id];
          return (
            <a
              key={id}
              href={sectionHref(id)}
              aria-label={label}
              aria-current={id === activePhoneId ? 'location' : undefined}
            >
              <Icon size={20} aria-hidden />
            </a>
          );
        })}
      </nav>
      <ThemeSwitcher />
    </header>
  );
}
