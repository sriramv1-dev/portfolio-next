import Image from 'next/image';
import { FaPlay } from 'react-icons/fa';
import type { VideoProject } from '@/data/projects';
import styles from './videoCard.module.css';

/** The title is the link, and CSS stretches it over the whole card. */
export default function VideoCard({ title, description, image, url }: VideoProject) {
  return (
    <article className={styles.card}>
      <div className={styles.thumbnail}>
        <Image src={image} alt="" fill sizes="(max-width: 767px) 50vw, 300px" />
        <FaPlay className={styles.play} aria-hidden />
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {title}
          </a>
        </h3>
        {description && <p className={styles.description}>{description}</p>}
      </div>
    </article>
  );
}
