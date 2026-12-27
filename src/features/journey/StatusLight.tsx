import { useEffect, useRef } from 'react';
import styles from './statusLight.module.css';

const TRAVEL_MS = 1100;

/** Marks a highlighted skill, like the light of a running service. */
export default function StatusLight() {
  return <span className={styles.light} aria-hidden />;
}

/** The light of the first search result. It arrives as a signal along the lines of the tree. */
export function SignalLight() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const light = ref.current!;
    // jsdom has no animations
    if (!light.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const points = signalPath(light);
    const lengths = points.map(({ x, y }, i) =>
      i === 0 ? 0 : Math.hypot(x - points[i - 1].x, y - points[i - 1].y),
    );
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let travelled = 0;
    const steps = points.map(({ x, y }, i) => {
      travelled += lengths[i];
      const isLast = i === points.length - 1;
      return {
        offset: isLast ? 1 : travelled / total,
        transform: `translate(${x}px, ${y}px) scale(${isLast ? 1 : 1.4})`,
      };
    });
    const animations = [
      light.animate(steps, { duration: TRAVEL_MS, easing: 'ease-in-out' }),
      light.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(4)' },
        ],
        { pseudoElement: '::after', delay: TRAVEL_MS, duration: 700, easing: 'ease-out' },
      ),
    ];
    return () => animations.forEach((animation) => animation.cancel());
  }, []);

  return <span ref={ref} className={styles.light} aria-hidden />;
}

/** The corners of the way from the category to the light, relative to where the light ends up. */
function signalPath(light: HTMLElement) {
  const end = light.getBoundingClientRect();
  const at = (x: number, y: number) => ({
    x: x - (end.left + end.width / 2),
    y: y - (end.top + end.height / 2),
  });

  const pill = light.closest('button')!.getBoundingClientRect();
  const branches: HTMLElement[] = [];
  for (let li = light.closest('li'); li; li = li.parentElement!.closest('li')) branches.unshift(li);

  const category = light.closest('[style]')!;
  // The small categories have no lines, so the signal starts at the name.
  const start = (category.querySelector('[data-lines]') ?? category).getBoundingClientRect();
  const hasLines = category.querySelector('[data-lines]') !== null;
  const points = [at(start.left, start.top)];

  if (hasLines) {
    let y = start.top;
    for (const li of branches) {
      const { left, top } = li.getBoundingClientRect();
      points.push(at(left, y));
      y = top + parseFloat(getComputedStyle(li, '::after').height);
      points.push(at(left, y));
    }
    points.push(at(pill.left, y));
  }
  return [...points, { x: 0, y: 0 }];
}
