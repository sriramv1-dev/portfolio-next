import { education } from '@/data/profile';
import styles from './about.module.css';

export default function EducationSection() {
  return (
    <section aria-labelledby="education-heading">
      <h2 id="education-heading" className={styles.heading}>Education</h2>
      <ul className={styles.list}>
        {education.map(({ degree, school, year }) => (
          <li key={degree}>
            <p className={styles.itemTitle}>{degree}</p>
            <p className={styles.itemDetail}>{school}, {year}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
