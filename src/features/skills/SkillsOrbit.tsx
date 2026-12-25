import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import MyLogo from '@/components/MyLogo';
import { flattenSkills, skillCategories } from '@/data/skills';
import { useOnScreen } from '@/hooks/useOnScreen';
import { useResponsive } from '@/hooks/useResponsive';
import { categoryStyle } from './categoryStyle';
import {
  RING_RADIUS,
  SIDES,
  categoryLines,
  labelCenter,
  layOutRing,
  linePath,
  pointOnCircle,
  ringArcPath,
  toDegrees,
  toRadians,
  type Side,
} from './orbitGeometry';
import { isLit, nameMatches } from './searchSkills';
import { skillIcons } from './skillIcons';
import styles from './skillsOrbit.module.css';

interface SkillsOrbitProps {
  /** See searchSkills.ts for the format. */
  query: string;
  selectedSkill: string;
  onSelect: (skillName: string) => void;
  isOpen: boolean;
}

const DEGREES_PER_SECOND = 360 / 120;
// Longest step after a dropped frame, so the ring never jumps.
const MAX_FRAME_SECONDS = 0.05;

const skillNames = skillCategories.map(({ skills }) =>
  flattenSkills(skills)
    .filter(({ isGroup }) => !isGroup)
    .map(({ name }) => name),
);
const ring = layOutRing(
  skillCategories.map(({ name }, i) => ({ name, skillCount: skillNames[i].length })),
);

interface SkillElements {
  node: SVGGElement;
  icon: SVGGElement;
  label: SVGTextElement;
}

/** The elements that move, so each frame can update them without a React render. */
interface MovingElements {
  arcs: SVGGElement | null;
  labels: Map<string, SVGTextElement>;
  lines: Map<string, SVGPathElement>;
  spokes: Map<string, SVGLineElement>;
  skills: Map<string, SkillElements>;
}

const lineKey = (categoryName: string, side: Side) => `${categoryName} ${side}`;

function keepIn<T>(elements: Map<string, T>, key: string, element: T) {
  elements.set(key, element);
  return () => {
    elements.delete(key);
  };
}

function setAttributes(element: Element | undefined | null, attributes: Record<string, string | number>) {
  Object.entries(attributes).forEach(([name, value]) => element?.setAttribute(name, String(value)));
}

function placeOrbit(elements: MovingElements, rotation: number) {
  setAttributes(elements.arcs, { transform: `rotate(${rotation.toFixed(2)})` });

  ring.forEach((category, i) => {
    const [labelX, labelY] = labelCenter(category, rotation);
    setAttributes(elements.labels.get(category.name), {
      x: labelX.toFixed(1),
      y: (labelY + 6).toFixed(1),
    });

    const visibleLines = categoryLines(category, rotation);
    SIDES.forEach((side) => {
      const line = visibleLines.find((candidate) => candidate.side === side);
      setAttributes(elements.lines.get(lineKey(category.name, side)), {
        d: line ? linePath(line.points) : '',
        'stroke-opacity': line ? line.strength.toFixed(3) : 0,
      });
    });

    category.skillAngles.forEach((startAngle, j) => {
      const name = skillNames[i][j];
      const angle = startAngle + toRadians(rotation);
      const [spokeX, spokeY] = pointOnCircle(RING_RADIUS - 10, angle);
      setAttributes(elements.spokes.get(name), { x1: labelX, y1: labelY, x2: spokeX, y2: spokeY });
      placeSkill(elements.skills.get(name), angle);
    });
  });
}

function placeSkill(elements: SkillElements | undefined, angle: number) {
  if (!elements) return;
  const degrees = toDegrees(angle);
  // Turned round on the left half so the names never read upside down.
  const isLeftHalf = Math.cos(angle) < 0;

  setAttributes(elements.node, {
    transform: `rotate(${degrees.toFixed(2)}) translate(${RING_RADIUS} 0)`,
  });
  setAttributes(elements.icon, { transform: `rotate(${(-degrees).toFixed(2)})` });
  setAttributes(elements.label, {
    x: isLeftHalf ? -15 : 15,
    'text-anchor': isLeftHalf ? 'end' : 'start',
    transform: isLeftHalf ? 'rotate(180)' : '',
  });
}

function onEnterOrSpace(action: () => void) {
  return (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };
}

/** Rendered in the browser only, once its tab is opened. */
export default function SkillsOrbit({ query, selectedSkill, onSelect, isOpen }: SkillsOrbitProps) {
  const { isMobile } = useResponsive();
  const orbit = useRef<SVGSVGElement>(null);
  const isOnScreen = useOnScreen(orbit);
  const [isPaused, setIsPaused] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [focusedSkill, setFocusedSkill] = useState<string | null>(null);
  const rotation = useRef(0);
  const elements = useRef<MovingElements>({
    arcs: null,
    labels: new Map(),
    lines: new Map(),
    spokes: new Map(),
    skills: new Map(),
  });

  const isTurning =
    isOpen &&
    isOnScreen &&
    !isMobile &&
    !isPaused &&
    !hoveredSkill &&
    !focusedSkill &&
    query === '';

  // A search adds spokes, which need placing even though the ring is still.
  useLayoutEffect(() => {
    placeOrbit(elements.current, rotation.current);
  }, [query]);

  useEffect(() => {
    if (!isTurning) return;
    let previousTime: number | undefined;
    let frame = requestAnimationFrame(function turn(time) {
      const seconds = Math.min(MAX_FRAME_SECONDS, (time - (previousTime ?? time)) / 1000);
      previousTime = time;
      rotation.current = (rotation.current + seconds * DEGREES_PER_SECOND) % 360;
      placeOrbit(elements.current, rotation.current);
      frame = requestAnimationFrame(turn);
    });
    return () => cancelAnimationFrame(frame);
  }, [isTurning]);

  const togglePaused = () => setIsPaused((wasPaused) => !wasPaused);

  return (
    <svg
      ref={orbit}
      className={styles.orbit}
      viewBox="-520 -520 1040 1040"
      preserveAspectRatio="xMidYMin"
      role="group"
      aria-label="All skills in orbit"
    >
      <circle className={styles.ring} r={RING_RADIUS} />
      <g
        ref={(element) => {
          elements.current.arcs = element;
        }}
      >
        {ring.map((category, i) => (
          <path
            key={category.name}
            className={styles.arc}
            style={categoryStyle(skillCategories[i])}
            d={ringArcPath(category)}
          />
        ))}
      </g>

      {skillCategories.map((category, i) => {
        const { name } = category;
        const hasMatch = skillNames[i].some((skillName) => isLit(skillName, name, query));
        const lineClass = !query ? styles.line : hasMatch ? styles.lineLit : styles.lineDim;
        return (
          <g key={name} style={categoryStyle(category)}>
            {SIDES.map((side) => (
              <path
                key={side}
                ref={(element) => {
                  if (element) return keepIn(elements.current.lines, lineKey(name, side), element);
                }}
                className={lineClass}
              />
            ))}
            {skillNames[i]
              .filter((skillName) => nameMatches(skillName, query))
              .map((skillName) => (
                <line
                  key={skillName}
                  ref={(element) => {
                    if (element) return keepIn(elements.current.spokes, skillName, element);
                  }}
                  className={styles.spoke}
                />
              ))}
          </g>
        );
      })}

      <g
        role="button"
        tabIndex={0}
        aria-label={isPaused ? 'Play rotation' : 'Pause rotation'}
        className={styles.figure}
        onClick={togglePaused}
        onKeyDown={onEnterOrSpace(togglePaused)}
      >
        <svg x="-108" y="-143" width="240" height="286">
          <MyLogo showIcons={false} viewBox="380 460 1050 1250" />
        </svg>
        <rect x="-115" y="-105" width="230" height="234" rx="8" />
      </g>

      {skillCategories.map((category, i) => {
        const { name } = category;
        const hasMatch = skillNames[i].some((skillName) => isLit(skillName, name, query));
        return (
          <text
            key={name}
            ref={(element) => {
              if (element) return keepIn(elements.current.labels, name, element);
            }}
            className={hasMatch ? styles.categoryName : `${styles.categoryName} ${styles.dim}`}
            style={categoryStyle(category)}
          >
            {name}
          </text>
        );
      })}

      {skillCategories.map((category, i) => (
        <g key={category.name} style={categoryStyle(category)}>
          {skillNames[i].map((name) => {
            const Icon = skillIcons[name];
            return (
              <g
                key={name}
                ref={(node) => {
                  if (!node) return;
                  return keepIn(elements.current.skills, name, {
                    node,
                    icon: node.querySelector('g')!,
                    label: node.querySelector('text')!,
                  });
                }}
                role="button"
                tabIndex={0}
                aria-label={name}
                aria-pressed={name === selectedSkill}
                className={isLit(name, category.name, query) ? styles.skill : `${styles.skill} ${styles.dim}`}
                onClick={() => onSelect(name)}
                onKeyDown={onEnterOrSpace(() => onSelect(name))}
                onPointerEnter={() => setHoveredSkill(name)}
                onPointerLeave={() => setHoveredSkill(null)}
                onFocus={(event) => {
                  // A mouse click also focuses, but shouldn't keep the ring still afterwards.
                  if (event.currentTarget.matches(':focus-visible')) setFocusedSkill(name);
                }}
                onBlur={() => setFocusedSkill(null)}
              >
                <rect x="-11" y="-11" width="215" height="22" />
                <circle r="10" />
                <g>
                  <Icon x={-7} y={-7} size={14} aria-hidden />
                </g>
                <text y="7">{name}</text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
