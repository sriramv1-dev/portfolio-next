import { useEffect, useRef } from 'react';
import { skillCategories, type Skill, type SkillCategory } from '@/data/skills';
import { categoryStyle } from './categoryStyle';
import { isLit, isOnPath } from './searchSkills';
import { skillIcons } from './skillIcons';
import styles from './skillsTree.module.css';

interface SkillsTreeProps {
  /** See searchSkills.ts for the format. */
  query: string;
  selectedSkill: string;
  onSelect: (skillName: string) => void;
}

interface BranchProps extends SkillsTreeProps {
  category: SkillCategory;
}

const FIRST_COLUMN = ['ai', 'frontend'];
const columns = [
  skillCategories.filter(({ id }) => FIRST_COLUMN.includes(id)),
  skillCategories.filter(({ id }) => !FIRST_COLUMN.includes(id)),
];

const classNames = (...names: (string | false)[]) => names.filter(Boolean).join(' ');

export default function SkillsTree(props: SkillsTreeProps) {
  const { query, selectedSkill } = props;
  const tree = useRef<HTMLDivElement>(null);

  // On phones a category can be wider than the screen, so bring the match into view.
  useEffect(() => {
    if (!query) return;
    const match = tree.current?.querySelector('[data-on-path][aria-pressed="true"]');
    const scroller = match?.closest(`.${styles.scroller}`);
    if (match && scroller) {
      scroller.scrollLeft +=
        match.getBoundingClientRect().left - scroller.getBoundingClientRect().left - 40;
    }
  }, [query, selectedSkill]);

  return (
    <div ref={tree} className={styles.tree}>
      {columns.map((categories) => (
        <div key={categories[0].id} className={styles.column}>
          {categories.map((category) => (
            <CategoryTree key={category.id} {...props} category={category} />
          ))}
        </div>
      ))}
    </div>
  );
}

function CategoryTree(props: BranchProps) {
  const { category, query, onSelect } = props;
  const { name, skills } = category;
  const hasBranches = skills.some(({ children }) => children);
  const hasMatch = skills.some((skill) => isOnPath(skill, query));

  return (
    <section
      className={classNames(styles.category, !hasBranches && styles.flat)}
      style={categoryStyle(category)}
    >
      <h2 className={styles.heading}>
        <button
          type="button"
          className={classNames(
            styles.categoryName,
            hasMatch && styles.namePath,
            !hasMatch && !isLit(name, name, query) && styles.dim,
          )}
          onClick={() => onSelect(skills[0].name)}
        >
          {name}
        </button>
      </h2>
      {hasBranches ? (
        <div className={styles.scroller}>
          <ul className={styles.groups}>
            <Branches {...props} skills={skills} />
          </ul>
        </div>
      ) : (
        <div className={classNames(styles.line, hasMatch && styles.onPath)}>
          <ul className={styles.pills}>
            {skills.map((skill) => (
              <li key={skill.name}>
                <SkillPill {...props} skill={skill} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Branches({ skills, ...props }: BranchProps & { skills: Skill[] }) {
  const lastOnPath = skills.findLastIndex((skill) => isOnPath(skill, props.query));

  return skills.map((skill, i) => (
    <li
      key={skill.name}
      className={classNames(
        isOnPath(skill, props.query) && styles.onPath,
        i < lastOnPath && styles.beforePath,
      )}
    >
      <SkillPill {...props} skill={skill} />
      {skill.children && (
        <ul className={styles.branch}>
          <Branches {...props} skills={skill.children} />
        </ul>
      )}
    </li>
  ));
}

function SkillPill({
  skill,
  category,
  query,
  selectedSkill,
  onSelect,
}: BranchProps & { skill: Skill }) {
  const { name } = skill;
  const Icon = skillIcons[name];
  const onPath = isOnPath(skill, query);

  return (
    <button
      type="button"
      className={classNames(
        styles.pill,
        onPath && styles.pillPath,
        !onPath && !isLit(name, category.name, query) && styles.dim,
      )}
      aria-pressed={name === selectedSkill}
      data-on-path={onPath || undefined}
      onClick={() => onSelect(name)}
    >
      <Icon size={14} aria-hidden />
      {name}
    </button>
  );
}
