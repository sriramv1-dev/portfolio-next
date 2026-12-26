import { useState } from 'react';
import TabList, { panelProps } from '@/components/TabList';
import viewTabs from '@/components/viewTabs.module.css';
import { flattenSkills, skillCategories, type Skill, type SkillCategory } from '@/data/skills';
import { categoryStyle, skillIcons } from '@/features/skills';
import styles from './gardenTree.module.css';

interface GardenTreeProps {
  /** Skills marked with a flower. */
  highlighted: string[];
  /** Search results. Their whole path is marked, and a butterfly flies to the first. */
  matches: string[];
  onSelect: (skillName: string) => void;
}

const isBig = ({ skills }: SkillCategory) => skills.some(({ children }) => children);
const bigCategories = skillCategories.filter(isBig);
// Tools comes before Cloud so that they fill two rows on a desktop.
const smallCategories = ['languages', 'data', 'tools', 'cloud', 'testing'].map(
  (id) => skillCategories.find((category) => category.id === id)!,
);

/** The groups in the second and third column of each big category. The first column has the rest. */
const LATER_COLUMNS: Record<string, string[][]> = {
  ai: [['Agents'], ['Prompt Engineering']],
  frontend: [['GraphQL', 'UI/UX'], ['Practices']],
  backend: [['Spring Boot'], ['APIs & Security', 'Architecture']],
};

function columnsOf({ id, skills }: SkillCategory): Skill[][] {
  const later = LATER_COLUMNS[id];
  const inColumn = (names: string[]) => skills.filter(({ name }) => names.includes(name));
  return [skills.filter(({ name }) => !later.flat().includes(name)), ...later.map(inColumn)];
}

const hasAny = (skills: Skill[], names: string[]) =>
  flattenSkills(skills).some(({ name }) => names.includes(name));
const classNames = (...names: (string | false)[]) => names.filter(Boolean).join(' ');

/** Every skill. Phones show AI, Frontend and Backend one at a time, under tabs. */
export default function GardenTree(props: GardenTreeProps) {
  const { highlighted, matches } = props;
  const [tab, setTab] = useState(bigCategories[0].id);
  const [lastMatch, setLastMatch] = useState<string>();

  // A new search opens the tab that has its first match.
  if (matches[0] !== lastMatch) {
    setLastMatch(matches[0]);
    const found = bigCategories.find(({ skills }) => hasAny(skills, matches.slice(0, 1)));
    if (found) setTab(found.id);
  }

  return (
    <div>
      <TabList
        label="Skill categories"
        idPrefix="garden"
        className={`${viewTabs.tabs} ${styles.tabs}`}
        tabs={bigCategories.map(({ id, name, skills }) => ({
          id,
          content: (
            <>
              {name}
              {hasAny(skills, highlighted) && <Flower />}
            </>
          ),
        }))}
        selected={tab}
        onSelect={setTab}
      />
      <div className={styles.big}>
        {bigCategories.map((category) => (
          <div
            key={category.id}
            {...panelProps('garden', category.id, tab)}
            className={styles.category}
            style={categoryStyle(category)}
          >
            <CategoryName category={category} matches={matches} />
            <Columns {...props} category={category} />
          </div>
        ))}
      </div>
      <div className={styles.small}>
        {smallCategories.map((category) => (
          <div key={category.id} className={styles.row} style={categoryStyle(category)}>
            <CategoryName category={category} matches={matches} />
            <ul className={styles.pills}>
              {category.skills.map(({ name }) => (
                <li key={name}>
                  <Pill {...props} name={name} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoryName({ category, matches }: { category: SkillCategory; matches: string[] }) {
  return (
    <h3 className={classNames(styles.categoryName, hasAny(category.skills, matches) && styles.nameOnPath)}>
      {category.name}
    </h3>
  );
}

function Columns({ category, ...props }: GardenTreeProps & { category: SkillCategory }) {
  const columns = columnsOf(category);
  const lastOnPath = columns.findLastIndex((skills) => hasAny(skills, props.matches));

  return (
    <div className={styles.columns}>
      {columns.map((skills, i) => (
        <ul key={skills[0].name} className={classNames(styles.column, i < lastOnPath && styles.beforePath)}>
          <Branches {...props} skills={skills} />
        </ul>
      ))}
    </div>
  );
}

function Branches({ skills, ...props }: GardenTreeProps & { skills: Skill[] }) {
  const lastOnPath = skills.findLastIndex((skill) => hasAny([skill], props.matches));

  return skills.map((skill, i) => {
    const isOnPath = hasAny([skill], props.matches);
    return (
      <li
        key={skill.name}
        className={classNames(isOnPath && styles.onPath, i < lastOnPath && styles.beforePath)}
      >
        <Pill {...props} name={skill.name} isOnPath={isOnPath} />
        {skill.children && (
          <ul>
            <Branches {...props} skills={skill.children} />
          </ul>
        )}
      </li>
    );
  });
}

function Pill({
  name,
  highlighted,
  matches,
  onSelect,
  isOnPath = false,
}: GardenTreeProps & { name: string; isOnPath?: boolean }) {
  const Icon = skillIcons[name];
  const isHighlighted = highlighted.includes(name);

  return (
    <button
      type="button"
      className={styles.pill}
      aria-current={isHighlighted || undefined}
      data-on-path={isOnPath || undefined}
      onClick={() => onSelect(name)}
    >
      <Icon size={13} aria-hidden />
      {name}
      {isHighlighted && <Flower />}
      {name === matches[0] && <Butterfly />}
    </button>
  );
}

function Flower() {
  return (
    <svg className={styles.flower} viewBox="-10 -10 20 20" aria-hidden>
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle key={angle} cy="-5" r="4.2" transform={`rotate(${angle})`} />
      ))}
      <circle className={styles.flowerCenter} r="3" />
    </svg>
  );
}

function Butterfly() {
  return (
    <svg className={styles.butterfly} viewBox="-12 -10 24 20" aria-hidden>
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path className={styles.wing} d="M0 0C3-10 12-10 11-3 10 1 4 1 0 0 5 1 9 4 7 7 4 10 1 5 0 0Z" />
        </g>
      ))}
      <path className={styles.body} d="M0-4V5" />
    </svg>
  );
}
