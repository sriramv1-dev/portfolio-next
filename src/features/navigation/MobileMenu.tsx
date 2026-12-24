'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IoHomeOutline, IoBusinessOutline, IoExtensionPuzzleOutline, IoBarChartOutline } from 'react-icons/io5';
import { MdOutlineContactMail } from 'react-icons/md';
import { AiOutlineClose } from 'react-icons/ai';
import styles from './MobileMenu.module.css';

const routes = [
  { key: 'home',     label: 'Home',      icon: IoHomeOutline,            path: '/' },
  { key: 'about',    label: 'Companies', icon: IoBusinessOutline,        path: '/companies' },
  { key: 'skills',   label: 'Skills',    icon: IoBarChartOutline,        path: '/skills' },
  { key: 'contact',  label: 'Contact',   icon: MdOutlineContactMail,     path: '/contact' },
  { key: 'projects', label: 'Projects',  icon: IoExtensionPuzzleOutline, path: '/projects' },
];

const comingSoon: string[] = [];

interface Props { isOpen: boolean; onClose: () => void; }

export default function MobileMenu({ isOpen, onClose }: Props) {
  const pathname = usePathname();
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
        <nav className={styles.nav}>
          {routes.map(({ key, label, icon: Icon, path }) => {
            const isActive = pathname === path;
            const isDisabled = comingSoon.includes(key);
            return (
              <Link
                key={key}
                href={path}
                onClick={onClose}
                className={`${styles.link} ${isActive ? styles.active : ''} ${isDisabled ? styles.disabled : ''}`}
                style={isDisabled ? { pointerEvents: 'none' } : {}}
              >
                <Icon size={20} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
