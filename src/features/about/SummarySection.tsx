import { SUMMARY } from '@/data/profile';
import styles from './about.module.css';

export default function SummarySection() {
  return (
    <section aria-labelledby="summary-heading">
      <h2 id="summary-heading" className={styles.heading}>Summary</h2>
      <p className={styles.summary}>{SUMMARY}</p>
    </section>
  );
}
