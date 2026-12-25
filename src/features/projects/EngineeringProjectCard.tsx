import Image from 'next/image';
import type { EngineeringProject } from '@/data/projects';
import ProjectCard from './ProjectCard';
import styles from './projectCard.module.css';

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
    { label: 'My role', text: role },
    { label: 'Stack', text: stack.join(', ') },
    { label: 'Design decision', text: designDecision },
  ];

  return (
    <ProjectCard
      title={title}
      image={
        <div className={styles.screenshot}>
          {image ? (
            <Image src={image} alt="" fill sizes="(max-width: 767px) 100vw, 50vw" />
          ) : (
            <svg viewBox="380 460 1050 1250" aria-hidden>
              <use href="#character" />
            </svg>
          )}
        </div>
      }
      summary={<p className={styles.text}>{problem}</p>}
      details={
        <dl className={styles.facts}>
          {details.map(({ label, text }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      }
      links={[
        { label: 'Code', name: `Code for ${title}`, url: repoUrl },
        { label: 'Live site', name: `Live site for ${title}`, url: liveUrl },
      ]}
    />
  );
}
