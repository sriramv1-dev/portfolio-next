import type { ReactNode } from 'react';
import { SECTIONS, type SectionId } from '@/data/sections';
import styles from './section.module.css';

interface SectionProps {
  id: Exclude<SectionId, 'about'>;
  /** Replaces the menu label as the heading. The section keeps the label as its name. */
  heading?: string;
  /** Shown beside the heading, such as tabs or a status line. */
  controls?: ReactNode;
  /** On phones it carries on from the section above: no heading, and a link to it leads to the top of the page. */
  continuesOnPhones?: boolean;
  /** From 768px its content is a full screen with its own heading. */
  fillsScreen?: boolean;
  children: ReactNode;
}

/** A page section after About, with the shared heading, width and spacing. */
export default function Section({ id, heading, controls, continuesOnPhones, fillsScreen, children }: SectionProps) {
  const { label } = SECTIONS.find((section) => section.id === id)!;

  return (
    <section
      id={id}
      aria-label={label}
      className={styles.section}
      data-continues={continuesOnPhones}
      data-fills-screen={fillsScreen}
    >
      <div className={styles.header}>
        <h2 className={styles.heading}>{heading ?? label}</h2>
        {controls}
      </div>
      {children}
    </section>
  );
}
