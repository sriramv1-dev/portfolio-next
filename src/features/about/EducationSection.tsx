import Facts from './Facts';
import styles from './about.module.css';

/** Phones and web: what About shows last in between, as the end of the page. CSS shows one of the two. */
export default function EducationSection() {
  return (
    <section aria-label="Education" className={styles.educationSection}>
      <Facts />
    </section>
  );
}
