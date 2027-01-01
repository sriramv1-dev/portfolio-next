import Image from 'next/image';
import { jobs, skillsAt } from './journey';
import PlayButton from './PlayButton';
import styles from './webStory.module.css';

interface WebStoryProps {
  /** The company whose story shows. Undefined while skills are shown. */
  shownId?: number;
  /** The result of a search, or the companies that used the skill pointed at. */
  status?: string;
  isPlaying: boolean;
  onTogglePlaying: () => void;
}

export const STORY_ID = 'web-story';

/** A column, or a row with the bullets on the right where there is 700px for it. */
export default function WebStory({ shownId, status, isPlaying, onTogglePlaying }: WebStoryProps) {
  return (
    <div className={styles.panel} data-story>
      <div className={styles.area}>
        {/* All the stories share one place, so it is as high as the longest and nothing moves between them */}
        <div id={STORY_ID} className={styles.stories}>
          {jobs.map((job) => {
            const skillCount = skillsAt(job).length;
            return (
              <div key={job.id} className={styles.story} data-shown={job.id === shownId || undefined}>
                <div>
                  <Image
                    className={styles.logo}
                    src={job.logo}
                    alt=""
                    width={160}
                    height={104}
                    data-white-in-dark={job.isWhiteInDark}
                  />
                  <h2>{job.company}</h2>
                  <p className={styles.role}>{job.role}</p>
                  <p className={styles.dates}>
                    {`${job.from} — ${job.to ?? 'Present'}`}
                    {skillCount > 0 && <span>{` · ${skillCount} skills lit on the wheel`}</span>}
                  </p>
                </div>
                <ul>
                  {job.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            );
          })}
          {/* The top bar's copy is the one screen readers hear */}
          <p className={styles.result} aria-hidden>
            {status}
          </p>
        </div>
        <div className={styles.controls}>
          <PlayButton isPlaying={isPlaying} onClick={onTogglePlaying} />
          <p className={styles.hint}>
            <span className={styles.hoverHint}>Hover or click a company</span>
            <span className={styles.tapHint}>Tap a company</span>
          </p>
        </div>
      </div>
    </div>
  );
}
