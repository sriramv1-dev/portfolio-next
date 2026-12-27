import { useEffect, useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import { FaPause, FaPlay } from 'react-icons/fa';
import type { Experience } from '@/data/portfolio';
import styles from './careerPath.module.css';
import { jobs } from './journey';
import WalkingLogo from './WalkingLogo';

interface CareerPathProps {
  openId?: number;
  logoJobId: number;
  /** Jobs to mark for a search. The other logos turn grey. */
  usedAt?: Experience[];
  isPlaying: boolean;
  onOpen: (id: number) => void;
  onTogglePlaying: () => void;
}

export const stopId = (jobId: number) => `journey-stop-${jobId}`;
export const storyId = (jobId: number) => `journey-story-${jobId}`;

/** The seven jobs, oldest to newest, with the logo above one of them. */
export default function CareerPath({
  openId,
  logoJobId,
  usedAt,
  isPlaying,
  onOpen,
  onTogglePlaying,
}: CareerPathProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const logoIndex = jobs.findIndex(({ id }) => id === logoJobId);

  // On phones the path is wider than the screen, so keep the logo in view.
  useEffect(() => {
    const { scrollWidth, clientWidth } = scroller.current!;
    scroller.current!.scrollLeft = ((logoIndex + 0.5) / jobs.length) * scrollWidth - clientWidth / 2;
  }, [logoIndex]);

  const usedClass = (job: Experience) => {
    if (!usedAt) return '';
    return usedAt.includes(job) ? styles.used : styles.unused;
  };

  return (
    <div className={styles.path}>
      <button
        type="button"
        className={styles.play}
        aria-label={isPlaying ? 'Pause career story' : 'Play career story'}
        onClick={onTogglePlaying}
      >
        {isPlaying ? <FaPause aria-hidden /> : <FaPlay aria-hidden />}
      </button>
      <div ref={scroller} className={styles.scroller}>
        <div className={styles.track} style={{ '--stops': jobs.length, '--at': logoIndex } as CSSProperties}>
          <WalkingLogo stop={logoIndex} />
          <ol className={styles.stops}>
            {jobs.map((job) => (
              <li key={job.id}>
                <button
                  type="button"
                  id={stopId(job.id)}
                  className={`${styles.stop} ${usedClass(job)}`}
                  aria-pressed={job.id === openId}
                  aria-controls={storyId(job.id)}
                  onClick={() => onOpen(job.id)}
                >
                  <span className={styles.logo}>
                    <Image src={job.logo} alt="" width={64} height={40} />
                  </span>
                  <span className={styles.name}>{job.shortName}</span>{' '}
                  <span className={styles.year}>{job.from.split(' ')[1]}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
