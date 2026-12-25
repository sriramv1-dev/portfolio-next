import Image from 'next/image';
import { FaPlay } from 'react-icons/fa';
import type { VideoProject } from '@/data/projects';
import styles from './videoCard.module.css';

/** The title is the link, and CSS stretches it over the whole card. */
export default function VideoCard({ title, image, url }: Pick<VideoProject, 'title' | 'image' | 'url'>) {
  return (
    <article className={styles.card}>
      <div className={styles.thumbnail}>
        {/* The picture is widescreen and the card shows its middle third, so it is drawn three times as wide */}
        <Image src={image} alt="" fill sizes="(max-width: 767px) 200vw, 950px" />
        <FaPlay className={styles.play} aria-hidden />
      </div>
      <h3 className={styles.title}>
        <a href={url} target="_blank" rel="noopener noreferrer">
          {title}
        </a>
      </h3>
    </article>
  );
}
