'use client';

import { HEADLINE, SUMMARY } from '@/data/profile';
import { useScreen } from '@/hooks/useScreen';
import AboutFigure from './AboutFigure';
import Facts from './Facts';
import styles from './about.module.css';

/**
 * On phones only the name, headline and summary show, and Journey carries on below them. Web shows its first screen
 * in Journey instead, and keeps only the drawing from here, hidden, because the wheel and the Portfolio card show it.
 */
export default function AboutSection() {
  const isWeb = useScreen() === 'web';

  return (
    <section id={isWeb ? undefined : 'about'} aria-label="About" className={styles.about}>
      {!isWeb && (
        <div className={styles.text}>
          <div className={styles.intro}>
            <p className={styles.greeting}>Hi.. I am</p>
            <h1 className={styles.name}>Sriram Voonna</h1>
            <p className={styles.headline}>{HEADLINE}</p>
          </div>
          <p className={styles.summary}>{SUMMARY}</p>
        </div>
      )}

      <AboutFigure />

      {!isWeb && <Facts />}
    </section>
  );
}
