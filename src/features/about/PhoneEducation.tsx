import Facts from './Facts';
import styles from './about.module.css';

/** Phones only: what About shows last on wider screens, as the end of the page. CSS shows one of the two. */
export default function PhoneEducation() {
  return (
    <section aria-label="Education" className={styles.phoneEducation}>
      <Facts />
    </section>
  );
}
