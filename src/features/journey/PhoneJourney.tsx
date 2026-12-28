import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { experienceData } from '@/data/portfolio';
import CompanyRow from './CompanyRow';
import FlyingCoder from './FlyingCoder';
import { skillsAt, summarize } from './journey';
import { useJourney } from './JourneyContext';
import { keepInView } from './keepInView';
import LightTube from './LightTube';
import styles from './phoneJourney.module.css';
import PlayButton from './PlayButton';
import SkillBranches from './SkillBranches';
import { CLOSING, FLIGHT, useFlight } from './useFlight';

/** While playing: the flight, and a moment at each company. */
export const SECONDS_PER_HOP = FLIGHT + 0.35;

/** Journey on phones. The character flies up a tube past the companies, and skills branch out where he lands. */
export default function PhoneJourney() {
  const { view, stopJobId, isPlaying, flyTo, togglePlaying, playFromStart } = useJourney();
  const { hasLanded, wait, closeFirst } = useFlight(stopJobId);
  const [isClosed, setIsClosed] = useState(false);
  const list = useRef<HTMLOListElement>(null);

  const isStopped = hasLanded && !isPlaying;
  const openId = isStopped && !isClosed ? stopJobId : undefined;
  // A closing row keeps its content until another one opens.
  const [filledId, setFilledId] = useState(openId);
  if (openId !== undefined && openId !== filledId) setFilledId(openId);

  const { matches, usedAt } = summarize(view);
  const row = experienceData.findIndex(({ id }) => id === stopJobId);

  // Follows him, but leaves the page alone until the visitor does something.
  const shown = `${row} ${openId}`;
  const lastShown = useRef(shown);
  useEffect(() => {
    if (lastShown.current === shown) return;
    lastShown.current = shown;
    keepInView(list.current!, row, openId !== undefined);
  }, [shown, row, openId]);

  const leave = () => {
    if (openId !== undefined) closeFirst();
    setIsClosed(false);
  };

  const choose = (id: number) => {
    if (id === openId) {
      setIsClosed(true);
      return;
    }
    if (id !== stopJobId) leave();
    setIsClosed(false);
    flyTo(id);
  };

  const togglePlay = () => {
    if (isPlaying) {
      togglePlaying();
      return;
    }
    leave();
    playFromStart();
  };

  return (
    <div
      className={styles.journey}
      style={{ '--closing': `${CLOSING}s`, '--flight': `${FLIGHT}s`, '--wait': `${wait}s` } as CSSProperties}
    >
      <PlayButton className={styles.play} isPlaying={isPlaying} onClick={togglePlay} />
      <div className={styles.path}>
        <LightTube />
        <FlyingCoder row={row} isFlying={!hasLanded || isPlaying} hasLotus={isStopped} />
        <ol ref={list} className={styles.companies}>
          {experienceData.map((job) => (
            <CompanyRow
              key={job.id}
              job={job}
              isOpen={job.id === openId}
              isStop={isStopped && job.id === stopJobId}
              isMatch={usedAt?.includes(job) ?? false}
              onClick={() => choose(job.id)}
            >
              {job.id === (openId ?? filledId) && (
                <div className={styles.story}>
                  <p className={styles.role}>{job.role}</p>
                  {skillsAt(job).length > 0 && <SkillBranches used={skillsAt(job)} matches={matches} />}
                </div>
              )}
            </CompanyRow>
          ))}
        </ol>
      </div>
    </div>
  );
}
