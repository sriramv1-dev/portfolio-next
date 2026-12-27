'use client';

import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Section from '@/components/Section';
import { videoTools, type VideoProject } from '@/data/projects';
import { useShelf } from './useShelf';
import VideoCard from './VideoCard';
import styles from './videosSection.module.css';

/** Every video in one row that scrolls sideways. */
export default function VideosSection({ videos }: { videos: VideoProject[] }) {
  const { shelfRef, isAtStart, isAtEnd, move } = useShelf();

  return (
    <Section
      id="videos"
      controls={
        <>
          <p className={styles.madeWith}>Made with AI</p>
          <dl className={styles.tools}>
            {videoTools.map(({ step, tools }) => (
              <div key={step}>
                <dt>{step}</dt>
                <dd>{tools.join(', ')}</dd>
              </div>
            ))}
          </dl>
          {/* aria-disabled, not disabled, so a button keeps the focus when it reaches the end */}
          <div className={styles.arrows}>
            <button
              type="button"
              aria-label="Previous videos"
              aria-disabled={isAtStart}
              onClick={() => !isAtStart && move(-1)}
            >
              <FaChevronLeft aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next videos"
              aria-disabled={isAtEnd}
              onClick={() => !isAtEnd && move(1)}
            >
              <FaChevronRight aria-hidden />
            </button>
          </div>
        </>
      }
    >
      <ul ref={shelfRef} className={styles.shelf}>
        {videos.map((video) => (
          <li key={video.url}>
            <VideoCard {...video} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
