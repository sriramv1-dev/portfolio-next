import { HEADLINE, HIGHLIGHTS } from '@/data/profile';
import { jobs, skillsAt } from './journey';
import PlayButton from './PlayButton';
import styles from './webPanel.module.css';

interface WebPanelProps {
  /** The company whose story shows. Undefined while skills are shown. */
  shownId?: number;
  /** The result of a search, or the companies that used the skill pointed at. */
  status?: string;
  isPlaying: boolean;
  onTogglePlaying: () => void;
}

export const STORY_ID = 'web-story';

export default function WebPanel({ shownId, status, isPlaying, onTogglePlaying }: WebPanelProps) {
  return (
    <div className={styles.panel}>
      <h1 className={styles.name}>Sriram Voonna</h1>
      <p className={styles.headline}>{HEADLINE}</p>
      <ul className={styles.highlights}>
        {HIGHLIGHTS.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      <div className={styles.hint}>
        <PlayButton isPlaying={isPlaying} onClick={onTogglePlaying} />
        <p>Hover or click a company</p>
      </div>
      {/* All the stories share one place, so it is as high as the longest and nothing moves between them */}
      <div id={STORY_ID} className={styles.stories}>
        {jobs.map((job) => {
          const skillCount = skillsAt(job).length;
          return (
            <div key={job.id} className={styles.story} data-shown={job.id === shownId || undefined}>
              <h2>{job.company}</h2>
              <p className={styles.role}>{job.role}</p>
              <p className={styles.dates}>
                {`${job.from} — ${job.to ?? 'Present'}`}
                {skillCount > 0 && ` · ${skillCount} skills lit on the wheel`}
              </p>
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
    </div>
  );
}
