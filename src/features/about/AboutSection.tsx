'use client';

import Steps from '@/components/Steps';
import { HEADLINE } from '@/data/profile';
import { useScreen } from '@/hooks/useScreen';
import AboutFigure from './AboutFigure';
import styles from './about.module.css';

/**
 * Phones: the name, headline and steps, and Journey carries on below them. From 768px Journey has its own, so only
 * the drawing stays, hidden, because the wheel and the Portfolio card show it.
 */
export default function AboutSection() {
  const isWide = useScreen() === 'wide';

  return (
    <section id={isWide ? undefined : 'about'} aria-label="About" className={styles.about}>
      {!isWide && (
        <div className={styles.text}>
          <div className={styles.intro}>
            <h1 className={styles.name}>Sriram Voonna</h1>
            <p className={styles.headline}>{HEADLINE}</p>
          </div>
          <Steps shape="stairs" className={styles.steps} />
        </div>
      )}
      <AboutFigure />
    </section>
  );
}
