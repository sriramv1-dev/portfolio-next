'use client';

import MyLogo from '@/components/MyLogo';
import { sectionHref } from '@/data/sections';
import { useJourney } from '@/features/journey';
import { SkillsOrbit } from '@/features/skills';
import { useScreen } from '@/hooks/useScreen';
import styles from './about.module.css';

/** The drawing, and from 768 to 1279px the Skills orbit in its place once the page has loaded. */
export default function AboutFigure() {
  const { search } = useJourney();
  const hasOrbit = useScreen() === 'wide';

  const showInJourney = (skillName: string) => {
    search(skillName);
    const { hash } = new URL(sectionHref('journey'), location.href);
    // Setting the hash adds a Back step, but does nothing when it is already there.
    if (location.hash === hash) document.querySelector(hash)!.scrollIntoView();
    else location.hash = hash;
  };

  return (
    <div className={styles.figure}>
      <div className={styles.square}>
        {/* Stays in the page when hidden, because the Portfolio card and web's wheel show it too. */}
        <div className={styles.drawing} data-replaced={hasOrbit || undefined} aria-hidden>
          <MyLogo characterId="character" />
        </div>
        {hasOrbit && <SkillsOrbit onSelect={showInJourney} />}
      </div>
    </div>
  );
}
