import Facts from './Facts';
import styles from './about.module.css';

/** The end of the page. */
export default function EducationSection() {
  return (
    <section aria-label="Education" className={styles.educationSection}>
      <Facts />
    </section>
  );
}
