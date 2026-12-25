import type { CSSProperties } from 'react';
import type { SkillCategory } from '@/data/skills';

/** Sets `--cat`, the category's color for the current theme. */
export function categoryStyle({ id }: SkillCategory): CSSProperties {
  return { '--cat': `var(--cat-${id})` } as CSSProperties;
}
