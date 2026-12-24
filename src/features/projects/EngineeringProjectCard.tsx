import Image from 'next/image';
import type { EngineeringProject } from '@/data/projects';
import styles from './engineeringProjectCard.module.css';

export default function EngineeringProjectCard({
  title,
  problem,
  role,
  stack,
  designDecision,
  image,
  repoUrl,
  liveUrl,
}: EngineeringProject) {
  const details = [
    { label: 'Problem', text: problem },
    { label: 'My role', text: role },
    { label: 'Stack', text: stack.join(', ') },
    { label: 'Design decision', text: designDecision },
  ];

  return (
    <article className={styles.card}>
      <div className={styles.image}>
        <Image src={image} alt="" fill sizes="(max-width: 1279px) 100vw, 600px" />
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        <dl className={styles.details}>
          {details.map(({ label, text }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.links}>
          <a href={repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Code for ${title}`}>
            Code
          </a>
          <a href={liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Live site for ${title}`}>
            Live site
          </a>
        </div>
      </div>
    </article>
  );
}
