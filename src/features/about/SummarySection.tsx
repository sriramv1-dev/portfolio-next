import { SUMMARY } from '@/data/profile';
import AboutSection, { type CollapsibleProps } from './AboutSection';
import styles from './about.module.css';

export default function SummarySection(props: CollapsibleProps) {
  return (
    <AboutSection id="summary" title="Summary" {...props}>
      <p className={styles.summary}>{SUMMARY}</p>
    </AboutSection>
  );
}
