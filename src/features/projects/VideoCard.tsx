import Image from 'next/image';
import type { VideoProject } from '@/data/projects';
import ProjectCard from './ProjectCard';
import styles from './projectCard.module.css';

export default function VideoCard({ title, description, image, url, tags }: VideoProject) {
  return (
    <ProjectCard
      title={title}
      image={
        <div className={styles.thumbnail}>
          <Image src={image} alt="" fill sizes="(max-width: 767px) 50vw, 300px" />
        </div>
      }
      details={
        <>
          <p className={styles.text}>{description}</p>
          <p className={styles.tags}>{tags.join(', ')}</p>
        </>
      }
      links={[{ label: 'Watch', name: `Watch ${title}`, url }]}
    />
  );
}
