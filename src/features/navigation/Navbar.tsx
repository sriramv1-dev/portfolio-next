'use client';

import { useCallback, useRef, useState } from 'react';
import { FaBars } from 'react-icons/fa';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import { SECTIONS, sectionHref } from '@/data/sections';
import MobileMenu from './MobileMenu';
import styles from './navbar.module.css';
import { useActiveSection } from './useActiveSection';

/** The top bar. CSS decides whether the links or the menu button show. */
export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const activeId = useActiveSection();

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  return (
    <>
      <header className={styles.bar}>
        <a href={sectionHref('home')} className={styles.logo} aria-label="SV, back to top">
          SV
        </a>
        <nav aria-label="Sections" className={styles.links}>
          {SECTIONS.map(({ id, label }) => (
            <a key={id} href={sectionHref(id)} aria-current={id === activeId ? 'location' : undefined}>
              {label}
            </a>
          ))}
        </nav>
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
