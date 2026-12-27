import { FaTimes } from 'react-icons/fa';
import type { Experience } from '@/data/portfolio';
import { storyId } from './CareerPath';
import styles from './jobStory.module.css';

interface JobStoryProps {
  job: Experience;
  isOpen: boolean;
  onClose: () => void;
}

export default function JobStory({ job, isOpen, onClose }: JobStoryProps) {
  const headingId = `${storyId(job.id)}-heading`;

  return (
    <article id={storyId(job.id)} className={styles.story} aria-labelledby={headingId} hidden={!isOpen}>
      <div className={styles.header}>
        <h3 id={headingId}>{job.role}</h3>
        <p>
          <strong>{job.company}</strong> {`${job.from} — ${job.to ?? 'Present'}`}
        </p>
        <button type="button" aria-label={`Close ${job.shortName} story`} onClick={onClose}>
          <FaTimes aria-hidden />
        </button>
      </div>
      <ul>
        {job.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </article>
  );
}
