import type { ReactNode } from 'react';
import { SECTIONS, type SectionId } from '@/data/sections';
import styles from './section.module.css';

interface SectionProps {
  id: Exclude<SectionId, 'about'>;
  /** Shown above the heading, such as a row that sticks under the top bar. */
  top?: ReactNode;
  /** Shown beside the heading, such as tabs or a search box. */
  controls?: ReactNode;
  children: ReactNode;
}

/** A page section after About, with the shared heading, width and spacing. */
export default function Section({ id, top, controls, children }: SectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section id={id} aria-labelledby={headingId} className={styles.section}>
      {top}
      <div className={styles.header}>
        <h2 id={headingId} className={styles.heading}>
          {SECTIONS.find((section) => section.id === id)!.label}
        </h2>
        {controls}
      </div>
      {children}
    </section>
  );
}
