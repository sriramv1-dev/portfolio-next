import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { skillCategories } from '@/data/skills';
import {
  allNames,
  categoryStyle,
  linePath,
  onEnterOrSpace,
  skillAfterKey,
  skillIcons,
  skillNames,
  toDegrees,
} from '@/features/skills';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { JourneyView } from './journey';
import {
  BAND_OUTSIDE,
  COMPACT,
  COMPACT_SIZE,
  FIGURE_SCALE,
  FULL_SIZE,
  WHEEL_RADIUS,
  bandPath,
  bracketPath,
  isLabelTurned,
  isNameTurned,
  labelPath,
  skillArea,
  wheelCompanies,
  wheelRing,
  type WheelSize,
} from './wheelGeometry';
import styles from './wheel.module.css';

const SECONDS_PER_TURN = 3 * 60;
// Longest step after a dropped frame, so the ring never jumps.
const MAX_FRAME_SECONDS = 0.05;

const labelId = (categoryId: string) => `wheel-label-${categoryId}`;
const places = wheelRing.flatMap(({ skillAngles }) => skillAngles);

/** Moves the SVG elements directly, because a React render for every frame would be slow. */
function placeRing(ring: SVGSVGElement, { names }: WheelSize, rotation: number) {
  ring.querySelector('[data-ring]')!.setAttribute('transform', `rotate(${rotation.toFixed(3)})`);

  ring.querySelectorAll('[data-upright]').forEach((logo, i) => {
    logo.setAttribute('transform', `rotate(${(-toDegrees(places[i]) - rotation).toFixed(3)})`);
  });

  // Names turn round as they pass the top and bottom.
  ring.querySelectorAll('[data-skill] text').forEach((name, i) => {
    const isTurned = isNameTurned(places[i], rotation);
    const x = String(isTurned ? -names : names);
    if (name.getAttribute('x') === x) return;
    name.setAttribute('x', x);
    name.setAttribute('text-anchor', isTurned ? 'end' : 'start');
    name.setAttribute('transform', isTurned ? 'rotate(180)' : '');
  });

  ring.querySelectorAll('[data-label]').forEach((path, i) => {
    const d = labelPath(wheelRing[i], isLabelTurned(wheelRing[i], rotation));
    if (path.getAttribute('d') !== d) path.setAttribute('d', d);
  });
}

interface WheelRingsProps {
  isTurning: boolean;
  isMatching: boolean;
  litCompanies: number[];
  litSkills: string[];
  onHover: (target?: JourneyView) => void;
  onFocus: (target?: JourneyView) => void;
  onPickSkill: (name: string) => void;
}

/**
 * The wires, and every skill in its category's band. Tab reaches one skill, and the arrow keys, Home and End the rest.
 */
export default function WheelRings({
  isTurning,
  isMatching,
  litCompanies,
  litSkills,
  onHover,
  onFocus,
  onPickSkill,
}: WheelRingsProps) {
  const ring = useRef<SVGSVGElement>(null);
  const rotation = useRef(0);
  const size = useMediaQuery(COMPACT) ? COMPACT_SIZE : FULL_SIZE;
  const [isHovered, setIsHovered] = useState(false);
  const [tabStop, setTabStop] = useState(allNames[0]);
  const isMoving = isTurning && !isHovered;

  useLayoutEffect(() => placeRing(ring.current!, size, rotation.current), [size]);

  useEffect(() => {
    if (!isMoving) return;
    let previousTime: number | undefined;
    let frame = requestAnimationFrame(function turn(time) {
      const seconds = Math.min(MAX_FRAME_SECONDS, (time - (previousTime ?? time)) / 1000);
      previousTime = time;
      rotation.current = (rotation.current + (seconds * 360) / SECONDS_PER_TURN) % 360;
      placeRing(ring.current!, size, rotation.current);
      frame = requestAnimationFrame(turn);
    });
    return () => cancelAnimationFrame(frame);
  }, [isMoving, size]);

  const viewBox = [-WHEEL_RADIUS, -WHEEL_RADIUS, 2 * WHEEL_RADIUS, 2 * WHEEL_RADIUS].join(' ');

  return (
    <>
      <svg className={styles.wires} viewBox={viewBox} aria-hidden>
        <g transform={`scale(${FIGURE_SCALE * size.inner})`}>
          {wheelCompanies.map(({ id, wire }) => (
            <path
              key={id}
              className={styles.wire}
              data-lit={litCompanies.includes(id) || undefined}
              data-dimmed={(isMatching && !litCompanies.includes(id)) || undefined}
              d={linePath(wire)}
            />
          ))}
        </g>
      </svg>

      <svg ref={ring} className={styles.ring} viewBox={viewBox} role="group" aria-label="Skills">
        <g data-ring onPointerEnter={() => setIsHovered(true)} onPointerLeave={() => setIsHovered(false)}>
          {skillCategories.map((category, i) => (
            <g
              key={category.id}
              className={styles.category}
              style={categoryStyle(category)}
              data-matched={(isMatching && skillNames[i].some((name) => litSkills.includes(name))) || undefined}
            >
              <path className={styles.band} d={bandPath(wheelRing[i], size.bandInside)} />
              <path className={styles.bracket} d={bracketPath(wheelRing[i])} />
              <path id={labelId(category.id)} data-label fill="none" />
              <text className={styles.categoryName} aria-hidden>
                <textPath href={`#${labelId(category.id)}`} startOffset="50%" textAnchor="middle">
                  {category.name}
                </textPath>
              </text>
              {skillNames[i].map((name, j) => (
                <g
                  key={name}
                  data-skill
                  data-lit={litSkills.includes(name) || undefined}
                  role="button"
                  tabIndex={name === tabStop ? 0 : -1}
                  aria-label={name}
                  className={styles.skill}
                  transform={`rotate(${toDegrees(wheelRing[i].skillAngles[j]).toFixed(3)})`}
                  onClick={() => onPickSkill(name)}
                  onKeyDown={(event) => {
                    onEnterOrSpace(() => onPickSkill(name))(event);
                    const next = skillAfterKey(event.key, name);
                    if (!next) return;
                    event.preventDefault();
                    ring.current!.querySelectorAll<SVGGElement>('[data-skill]')[allNames.indexOf(next)].focus();
                  }}
                  onPointerEnter={() => onHover({ kind: 'search', text: name })}
                  onPointerLeave={() => onHover()}
                  onFocus={(event) => {
                    setTabStop(name);
                    if (event.currentTarget.matches(':focus-visible')) onFocus({ kind: 'search', text: name });
                  }}
                  onBlur={() => onFocus()}
                >
                  <path className={styles.area} d={skillArea(size)} />
                  <rect x={size.chips - 9} y={-9} width={BAND_OUTSIDE - size.chips} height={18} rx={4} />
                  <text dominantBaseline="central" fontSize={size.fontSize}>
                    {name}
                  </text>
                </g>
              ))}
            </g>
          ))}
          {skillCategories.map((category, i) => (
            <g key={category.id} style={categoryStyle(category)} aria-hidden>
              {skillNames[i].map((name, j) => {
                const Icon = skillIcons[name];
                const angle = toDegrees(wheelRing[i].skillAngles[j]).toFixed(3);
                return (
                  <g
                    key={name}
                    data-chip
                    data-lit={litSkills.includes(name) || undefined}
                    className={styles.chip}
                    transform={`rotate(${angle}) translate(${size.chips} 0)`}
                  >
                    {/* The ring is 1px wide, just inside the edge */}
                    <circle r={size.chipSize / 2 - 0.7} />
                    <g data-upright>
                      <Icon x={-size.iconSize / 2} y={-size.iconSize / 2} size={size.iconSize} />
                    </g>
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      </svg>
    </>
  );
}
