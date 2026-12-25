'use client';

import { useEffect, useRef } from 'react';
import type { IconType } from 'react-icons';
import { IoHomeOutline, IoBusinessOutline, IoExtensionPuzzleOutline, IoBarChartOutline } from 'react-icons/io5';
import { MdOutlineContactMail } from 'react-icons/md';
import { AiOutlineClose } from 'react-icons/ai';
import { SECTIONS, sectionHref, type SectionId } from '@/data/sections';
import styles from './MobileMenu.module.css';

const icons: Record<SectionId, IconType> = {
  home: IoHomeOutline,
  experience: IoBusinessOutline,
  skills: IoBarChartOutline,
  projects: IoExtensionPuzzleOutline,
  contact: MdOutlineContactMail,
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  activeId: SectionId;
}

export default function MobileMenu({ isOpen, onClose, activeId }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) {
        return;
      }

      // Keep Tab inside the menu while it covers the page.
      const controls = panelRef.current.querySelectorAll<HTMLElement>('button, a[href]');
      const first = controls[0];
      const last = controls[controls.length - 1];
      const isOutside = !panelRef.current.contains(document.activeElement);

      if (event.shiftKey && (isOutside || document.activeElement === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (isOutside || document.activeElement === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div ref={panelRef} className={styles.panel} role="dialog" aria-modal="true" aria-label="Menu">
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close menu" autoFocus>
          <AiOutlineClose />
        </button>
        <nav aria-label="Sections" className={styles.nav}>
          {SECTIONS.map(({ id, label }) => {
            const Icon = icons[id];
            return (
              <a
                key={id}
                href={sectionHref(id)}
                onClick={onClose}
                aria-current={id === activeId ? 'location' : undefined}
                className={id === activeId ? `${styles.link} ${styles.active}` : styles.link}
              >
                <Icon size={20} aria-hidden />
                <span>{label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </>
  );
}
