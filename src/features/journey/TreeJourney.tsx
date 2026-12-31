import CareerPath, { stopId } from './CareerPath';
import GardenTree from './GardenTree';
import JobStory from './JobStory';
import { jobs, summarize } from './journey';
import { useJourney } from './JourneyContext';
import styles from './treeJourney.module.css';

/** The career path and the skill tree it grew. Tablets showed it before they had the wheel. Kept, not shown. */
export default function TreeJourney() {
  const { view, logoJobId, isPlaying, search, openJob, reset, togglePlaying } = useJourney();
  const { highlighted, matches, usedAt } = summarize(view);
  const openId = view.kind === 'job' ? view.id : undefined;

  const closeStory = () => {
    document.getElementById(stopId(openId!))!.focus();
    reset();
  };

  return (
    <div
      className={styles.content}
      onKeyDown={(event) => {
        // The story takes its focused button with it when it closes.
        if (event.key === 'Escape' && (event.target as Element).closest('article')) closeStory();
      }}
    >
      <CareerPath
        openId={openId}
        logoJobId={logoJobId}
        usedAt={usedAt}
        isPlaying={isPlaying}
        onOpen={openJob}
        onTogglePlaying={togglePlaying}
      />
      {jobs.map((job) => (
        <JobStory key={job.id} job={job} isOpen={job.id === openId} onClose={closeStory} />
      ))}
      <GardenTree highlighted={highlighted} matches={matches} onSelect={search} />
    </div>
  );
}
