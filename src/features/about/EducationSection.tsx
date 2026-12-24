import { education } from '@/data/profile';
import AboutSection, { type CollapsibleProps } from './AboutSection';
import styles from './about.module.css';

export default function EducationSection(props: CollapsibleProps) {
  return (
    <AboutSection id="education" title="Education" {...props}>
      <ul className={styles.list}>
        {education.map(({ degree, school, year }) => (
          <li key={degree}>
            <p className={styles.itemTitle}>{degree}</p>
            <p className={styles.itemDetail}>{school}, {year}</p>
          </li>
        ))}
      </ul>
    </AboutSection>
  );
}
