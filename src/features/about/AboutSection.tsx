import { HEADLINE, SUMMARY } from '@/data/profile';
import AboutFigure from './AboutFigure';
import Facts from './Facts';
import styles from './about.module.css';

/** On phones only the name, headline and summary show, and Journey carries on below them. */
export default function AboutSection() {
  return (
    <section id="about" aria-label="About" className={styles.about}>
      <div className={styles.text}>
        <div className={styles.intro}>
          <p className={styles.greeting}>Hi.. I am</p>
          <h1 className={styles.name}>Sriram Voonna</h1>
          <p className={styles.headline}>{HEADLINE}</p>
        </div>
        <p className={styles.summary}>{SUMMARY}</p>
      </div>

      <AboutFigure />

      <Facts />
    </section>
  );
}
