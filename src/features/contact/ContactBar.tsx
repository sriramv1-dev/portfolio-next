'use client';

import { useRef } from 'react';
import { useCurrentYear } from '@/hooks/useCurrentYear';
import { useOnScreen } from '@/hooks/useOnScreen';
import ConnectActions from './ConnectActions';
import styles from './contactBar.module.css';

/**
 * The contact actions, fixed to the bottom of the window. At the end of the page it opens into a
 * footer. The space it covers there is always reserved, so opening it never moves the page.
 */
export default function ContactBar({ renderedYear }: { renderedYear: number }) {
  const year = useCurrentYear(renderedYear);
  const endOfPage = useRef<HTMLDivElement>(null);
  const isOpen = useOnScreen(endOfPage);

  return (
    <>
      <div className={styles.space}>
        <div ref={endOfPage} className={styles.end} />
      </div>
      <footer className={styles.bar} data-open={isOpen || undefined}>
        <p className={styles.extra}>Open to new opportunities</p>
        <ConnectActions />
        <small className={styles.extra}>© {year} Sriram Voonna</small>
      </footer>
    </>
  );
}
