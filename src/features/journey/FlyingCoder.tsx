import type { CSSProperties } from 'react';
import styles from './flyingCoder.module.css';

const DIGITS = Array.from({ length: 30 }, (_, i) => i);
const PETALS = [
  'M20 15 C8 14 2 9 1 4 C9 4 16 8 20 15 Z',
  'M20 15 C32 14 38 9 39 4 C31 4 24 8 20 15 Z',
  'M20 15 C11 11 9 5 10 1 C16 3 20 9 20 15 Z',
  'M20 15 C29 11 31 5 30 1 C24 3 20 9 20 15 Z',
  'M20 15 C14 10 15 4 20 0 C25 4 26 10 20 15 Z',
];

interface FlyingCoderProps {
  /** The row he is at or on his way to, from the top. */
  row: number;
  isFlying: boolean;
  hasLotus: boolean;
}

/**
 * The drawing from About, shown again without its icons. Closed rows are all `--row` high and only his own row
 * opens, so CSS can place him from the row number alone.
 */
export default function FlyingCoder({ row, isFlying, hasLotus }: FlyingCoderProps) {
  return (
    <div
      className={styles.coder}
      style={{ '--at': row } as CSSProperties}
      data-flying={isFlying || undefined}
      aria-hidden
    >
      {/* CSS writes the 0s and 1s, so they are never read as text */}
      <div className={styles.portal}>
        <div className={styles.ring}>
          {DIGITS.map((i) => (
            <i key={i} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
      </div>
      {hasLotus && (
        <svg className={styles.lotus} viewBox="0 0 40 16">
          {PETALS.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
      )}
      <svg className={styles.figure} viewBox="380 460 1050 1250">
        <use href="#character" />
      </svg>
    </div>
  );
}
