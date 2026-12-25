'use client';

import { useEffect, useId, useRef, useState } from 'react';
import ConnectActions from '@/components/ConnectActions';
import styles from './connectMenu.module.css';

/** A button in the top bar that opens the four contact actions. */
export default function ConnectMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const closeFromOutside = ({ target }: Event) => {
      if (!wrapperRef.current?.contains(target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };

    document.addEventListener('pointerdown', closeFromOutside);
    // Tab moved the focus past the panel.
    document.addEventListener('focusin', closeFromOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeFromOutside);
      document.removeEventListener('focusin', closeFromOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={wrapperRef} className={styles.wrapper}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        Let&apos;s connect
      </button>
      {isOpen && (
        <div id={panelId} role="group" aria-label="Contact options" className={styles.panel}>
          <ConnectActions />
        </div>
      )}
    </div>
  );
}
