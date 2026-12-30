import type { KeyboardEvent } from 'react';
import { flattenSkills, skillCategories } from '@/data/skills';

/** The skills on a ring, by category. Group headings are left out. */
export const skillNames = skillCategories.map(({ skills }) =>
  flattenSkills(skills)
    .filter(({ isGroup }) => !isGroup)
    .map(({ name }) => name),
);
export const allNames = skillNames.flat();

/** SVG elements with the button role don't get this from the browser. */
export function onEnterOrSpace(action: () => void) {
  return (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };
}

/** The skill an arrow key, Home or End moves to, clockwise round the ring. */
export function skillAfterKey(key: string, name: string): string | undefined {
  const index = allNames.indexOf(name);
  const next = {
    ArrowRight: index + 1,
    ArrowDown: index + 1,
    ArrowLeft: index - 1,
    ArrowUp: index - 1,
    Home: 0,
    End: -1,
  }[key];
  return next === undefined ? undefined : allNames.at(next % allNames.length);
}
