'use client';

import { useCallback, useRef, useState } from 'react';
import { FaBars } from 'react-icons/fa';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import { SECTIONS, sectionHref } from '@/data/sections';
import { SkillSearch } from '@/features/journey';
import { useActiveSection } from '@/hooks/useActiveSection';
import MobileMenu from './MobileMenu';
import styles from './navbar.module.css';
import { useOldLinks } from './useOldLinks';

/** The top bar. CSS decides whether the links or the menu button show. */
export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const activeId = useActiveSection();
  useOldLinks();

  // The results are in Journey. Its link does the same, but would add a Back step for each search.
  const showResults = () => {
    if (activeId !== 'journey') document.getElementById('journey')?.scrollIntoView();
  };

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  return (
    <>
      <header className={styles.bar}>
        <a href={sectionHref('about')} className={styles.logo} aria-label="SV, back to top">
          SV
        </a>
        <nav aria-label="Sections" className={styles.links}>
          {SECTIONS.map(({ id, label }) => (
            <a key={id} href={sectionHref(id)} aria-current={id === activeId ? 'location' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <SkillSearch onType={showResults} />
        <ThemeSwitcher />
        <button
          ref={menuButtonRef}
          type="button"
          className={styles.menuButton}
          onClick={() => setIsMenuOpen(true)}
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
        >
          <FaBars />
        </button>
      </header>
      {/* Outside the bar, whose blur would trap a fixed-position child */}
      <MobileMenu isOpen={isMenuOpen} onClose={closeMenu} activeId={activeId} />
    </>
  );
}
