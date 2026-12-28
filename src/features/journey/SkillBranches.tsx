import type { CSSProperties } from 'react';
import { flattenSkills, skillCategories, type SkillCategory } from '@/data/skills';
import { categoryStyle, skillIcons } from '@/features/skills';
import styles from './skillBranches.module.css';

interface SkillBranchesProps {
  /** The skills used at the open company, which are marked. */
  used: string[];
  /** Search results. */
  matches: string[];
}

/** Leaves out group names, such as Models, which are headings and not skills. */
const skillNames = ({ skills }: SkillCategory) =>
  flattenSkills(skills)
    .filter(({ isGroup }) => !isGroup)
    .map(({ name }) => name);

/** One branch out of the tube for each category, with every skill. */
export default function SkillBranches({ used, matches }: SkillBranchesProps) {
  return (
    <ul className={styles.branches}>
      {skillCategories.map((category, i) => (
        <li key={category.id} style={{ ...categoryStyle(category), '--i': i } as CSSProperties}>
          <svg className={styles.branch} viewBox="0 0 34 24" aria-hidden>
            <path d="M0 23 C14 23 12 10 34 10" pathLength={1} />
          </svg>
          <p className={styles.category}>{category.name}</p>
          <ul className={styles.skills}>
            {skillNames(category).map((name) => {
              const Icon = skillIcons[name];
              const isUsed = used.includes(name);
              const isMatch = matches.includes(name);
              const Tag = isMatch ? 'mark' : isUsed ? 'strong' : 'span';
              return (
                <li key={name}>
                  <Tag className={styles.skill} data-used={isUsed || undefined}>
                    <Icon size={13} aria-hidden />
                    {name}
                  </Tag>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}
