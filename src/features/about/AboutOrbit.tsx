'use client';

import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { sectionHref } from '@/data/sections';
import { aboutSkills, findCategory } from '@/data/skills';
import {
  categoryStyle,
  pointOnCircle,
  skillIcons,
  toRadians,
  useRotation,
  useSkillSearch,
} from '@/features/skills';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useOnScreen } from '@/hooks/useOnScreen';
import styles from './aboutOrbit.module.css';

/** A skill's place on a ring of radius 1. CSS multiplies it by the ring's size. */
function place(index: number, rotation: number) {
  const angle = toRadians(-90 + (360 / aboutSkills.length) * index + rotation);
  const [x, y] = pointOnCircle(1, angle);
  return { '--x': x.toFixed(4), '--y': y.toFixed(4) };
}

/** The main skills, turning around the drawing. Each one opens Skills and searches for itself. */
export default function AboutOrbit() {
  const { search } = useSkillSearch();
  const orbit = useRef<HTMLUListElement>(null);
  // Also false on phones, where CSS hides the orbit.
  const isOnScreen = useOnScreen(orbit);
  const prefersStill = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);

  const turn = useCallback((rotation: number) => {
    [...orbit.current!.children].forEach((item, i) => {
      Object.entries(place(i, rotation)).forEach(([name, value]) =>
        (item as HTMLElement).style.setProperty(name, value),
      );
    });
  }, []);
  useRotation(isOnScreen && !prefersStill && !isHovered && !hasFocus, turn);

  return (
    <ul
      ref={orbit}
      className={styles.orbit}
      aria-label="Main skills"
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      // A mouse click also focuses, but shouldn't keep the ring still afterwards.
      onFocus={(event) => setHasFocus(event.target.matches(':focus-visible'))}
      onBlur={() => setHasFocus(false)}
    >
      {aboutSkills.map((name, i) => {
        const Icon = skillIcons[name];
        return (
          <li key={name} style={{ ...categoryStyle(findCategory(name)), ...place(i, 0) } as CSSProperties}>
            <a href={sectionHref('skills')} aria-label={`${name}, show in Skills`} onClick={() => search(name)}>
              <span className={styles.icon}>
                <Icon aria-hidden />
              </span>
              {name}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
