'use client';

import { useId, useState, type ReactNode } from 'react';
import styles from './projectCard.module.css';

interface ProjectCardProps {
  title: string;
  image: ReactNode;
  /** Always visible. */
  summary?: ReactNode;
  /** Shown when the visitor opens the card. */
  details: ReactNode;
  /** `name` is what screen readers say. It has to start with the label. */
  links: { label: string; name: string; url: string }[];
}

/** A short card whose Details button opens the rest. */
export default function ProjectCard({ title, image, summary, details, links }: ProjectCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const detailsId = useId();

  return (
    <article className={styles.card}>
      {image}
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        {summary}
        <div id={detailsId} hidden={!isOpen}>
          {details}
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={detailsId}
            aria-label={`Details for ${title}`}
            onClick={() => setIsOpen(!isOpen)}
          >
            Details
          </button>
          {links.map(({ label, name, url }) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>
              {label}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
