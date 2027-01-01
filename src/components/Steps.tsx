import { STEPS } from '@/data/profile';
import styles from './steps.module.css';

interface StepsProps {
  /** Along the wheel, over its top or down its upper right. Or stairs, each step further in than the one above. */
  shape: 'arch' | 'side' | 'stairs';
  className?: string;
}

/** Dream it, build it, modernize it. */
export default function Steps({ shape, className = '' }: StepsProps) {
  return (
    <ul className={`${styles.steps} ${styles[shape]} ${className}`}>
      {STEPS.map(({ phrase, lines }) => (
        <li key={phrase}>
          <span className={styles.phrase}>{phrase}</span>{' '}
          {lines.map((line) => (
            <span key={line} className={styles.line}>{`${line} `}</span>
          ))}
        </li>
      ))}
    </ul>
  );
}
