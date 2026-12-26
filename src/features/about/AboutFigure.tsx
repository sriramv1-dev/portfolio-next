'use client';

import MyLogo from '@/components/MyLogo';
import { sectionHref } from '@/data/sections';
import { SkillsOrbit, useSkillSearch } from '@/features/skills';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import styles from './about.module.css';

/** The drawing, and from 768px the Skills orbit in its place once the page has loaded. */
export default function AboutFigure() {
  const { search } = useSkillSearch();
  const hasOrbit = useMediaQuery('(min-width: 768px)');

  const showInSkills = (skillName: string) => {
    search(skillName);
    const { hash } = new URL(sectionHref('skills'), location.href);
    // Setting the hash adds a Back step, but does nothing when it is already there.
    if (location.hash === hash) document.querySelector(hash)!.scrollIntoView();
    else location.hash = hash;
  };

  return (
    <div className={styles.figure}>
      <div className={styles.square}>
        {/* Stays in the page when hidden, because the Portfolio card shows it too. */}
        <div className={styles.drawing} data-replaced={hasOrbit || undefined} aria-hidden>
          <MyLogo characterId="character" />
        </div>
        {hasOrbit && (
          <SkillsOrbit label="Skills in orbit, each opens in Skills" query="" onSelect={showInSkills} isOpen hasOneTabStop />
        )}
      </div>
    </div>
  );
}
