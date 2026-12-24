import { certifications } from '@/data/profile';
import styles from './about.module.css';

export default function CertificationsSection() {
  return (
    <section aria-labelledby="certifications-heading">
      <h2 id="certifications-heading" className={styles.heading}>Certifications</h2>
      <ul className={styles.list}>
        {certifications.map(({ name, issuer }) => (
          <li key={name}>
            <p className={styles.itemTitle}>{name}</p>
            <p className={styles.itemDetail}>{issuer}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
