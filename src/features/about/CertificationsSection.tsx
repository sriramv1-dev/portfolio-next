import { certifications } from '@/data/profile';
import AboutSection, { type CollapsibleProps } from './AboutSection';
import styles from './about.module.css';

export default function CertificationsSection(props: CollapsibleProps) {
  return (
    <AboutSection id="certifications" title="Certifications" {...props}>
      <ul className={styles.list}>
        {certifications.map(({ name, issuer }) => (
          <li key={name}>
            <p className={styles.itemTitle}>{name}</p>
            <p className={styles.itemDetail}>{issuer}</p>
          </li>
        ))}
      </ul>
    </AboutSection>
  );
}
