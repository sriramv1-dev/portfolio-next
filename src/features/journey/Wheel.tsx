import { useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { FaPause, FaPlay } from 'react-icons/fa';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useOnScreen } from '@/hooks/useOnScreen';
import { jobs, type JourneyView } from './journey';
import { STORY_ID } from './WebPanel';
import { COMPANY_RADIUS, COMPANY_SIZE, FIGURE_SCALE, WHEEL_RADIUS, wheelCompanies } from './wheelGeometry';
import WheelRings from './WheelRings';
import styles from './wheel.module.css';

interface WheelProps {
  /** The skills and wires. Left out of the server HTML, like the orbit in About. */
  hasRings: boolean;
  /** Keeps the skills still. */
  isHeld: boolean;
  /** The lit skills are a search's matches or one skill, not a company's. */
  isMatching: boolean;
  litCompanies: number[];
  litSkills: string[];
  /** The company whose story shows at rest. */
  pickedCompany: number;
  onHover: (target?: JourneyView) => void;
  onFocus: (target?: JourneyView) => void;
  onPickCompany: (id: number) => void;
  onPickSkill: (name: string) => void;
}

const percent = (units: number) => `${(units / (2 * WHEEL_RADIUS)) * 100}%`;
const sizes = {
  '--company-radius': percent(COMPANY_RADIUS),
  '--company-size': percent(COMPANY_SIZE),
  // The drawing is 240 wide in the orbit.
  '--figure-width': percent(240 * FIGURE_SCALE),
} as CSSProperties;

/** The character, wired to every company, with the skills turning around them. */
export default function Wheel({
  hasRings,
  isHeld,
  isMatching,
  litCompanies,
  litSkills,
  pickedCompany,
  onHover,
  onFocus,
  onPickCompany,
  onPickSkill,
}: WheelProps) {
  const wheel = useRef<HTMLDivElement>(null);
  const isOnScreen = useOnScreen(wheel);
  const isStill = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [isPaused, setIsPaused] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const isTurning = isOnScreen && !isStill && !isPaused && !isHeld && !hasFocus;

  return (
    <div ref={wheel} className={styles.wheel} style={sizes}>
      <div
        onFocus={(event) => {
          // A mouse click also focuses, but shouldn't keep the wheel still afterwards.
          if (event.target.matches(':focus-visible')) setHasFocus(true);
        }}
        onBlur={() => setHasFocus(false)}
      >
        {/* The drawing in About, shown again */}
        <svg className={styles.figure} viewBox="380 460 1050 1250" aria-hidden>
          <use href="#character" />
        </svg>
        <ol className={styles.companies}>
          {wheelCompanies.map(({ id, direction: [x, y] }) => {
            const { shortName, from, logo, isWhiteInDark } = jobs.find((job) => job.id === id)!;
            const year = from.split(' ')[1];
            const isLit = litCompanies.includes(id);
            return (
              <li key={id} style={{ '--x': x.toFixed(4), '--y': y.toFixed(4) } as CSSProperties}>
                <button
                  type="button"
                  className={styles.company}
                  data-lit={isLit || undefined}
                  data-dimmed={(isMatching && !isLit) || undefined}
                  data-white-in-dark={isWhiteInDark}
                  aria-label={`${shortName} ${year}`}
                  aria-pressed={id === pickedCompany}
                  aria-controls={STORY_ID}
                  onClick={() => onPickCompany(id)}
                  onPointerEnter={() => onHover({ kind: 'job', id })}
                  onPointerLeave={() => onHover()}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible')) onFocus({ kind: 'job', id });
                  }}
                  onBlur={() => onFocus()}
                >
                  <Image src={logo} alt="" width={160} height={104} />
                  <span>{year}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {hasRings && (
          <WheelRings
            isTurning={isTurning}
            isMatching={isMatching}
            litCompanies={litCompanies}
            litSkills={litSkills}
            onHover={onHover}
            onFocus={onFocus}
            onPickSkill={onPickSkill}
          />
        )}
      </div>
      {!isStill && (
        <button
          type="button"
          className={styles.pause}
          aria-label={isPaused ? 'Play rotation' : 'Pause rotation'}
          onClick={() => setIsPaused((wasPaused) => !wasPaused)}
        >
          {isPaused ? <FaPlay aria-hidden /> : <FaPause aria-hidden />}
        </button>
      )}
    </div>
  );
}
