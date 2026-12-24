import type { ReactNode } from 'react';
import styles from './about.module.css';

/** Pass these to a section to make its heading open and close its content. */
export interface CollapsibleProps {
  open?: boolean;
  onToggle?: () => void;
}

interface AboutSectionProps extends CollapsibleProps {
  id: string;
  title: string;
  children: ReactNode;
}

export default function AboutSection({ id, title, open = true, onToggle, children }: AboutSectionProps) {
  const headingId = `${id}-heading`;
  const contentId = `${id}-content`;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className={onToggle ? styles.toggleHeading : styles.heading}>
        {onToggle ? (
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={contentId}
            onClick={onToggle}
          >
            {title}
          </button>
        ) : title}
      </h2>
      <div id={contentId} hidden={!open}>{children}</div>
    </section>
  );
}
