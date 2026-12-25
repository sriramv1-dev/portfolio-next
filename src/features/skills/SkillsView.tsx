'use client';

import { useEffect, useRef, useState } from 'react';
import Section from '@/components/Section';
import TabList, { panelProps } from '@/components/TabList';
import viewTabs from '@/components/viewTabs.module.css';
import { companiesUsing } from '@/data/skills';
import { useActiveSection } from '@/hooks/useActiveSection';
import { findSkill, normalizeQuery } from './searchSkills';
import SkillsOrbit from './SkillsOrbit';
import SkillsTree from './SkillsTree';
import styles from './skillsView.module.css';

const VIEWS = [
  { id: 'tree', content: 'Tree' },
  { id: 'orbit', content: 'Orbit' },
] as const;
type View = (typeof VIEWS)[number]['id'];

export default function SkillsView() {
  const [view, setView] = useState<View>('tree');
  // Once opened, the orbit stays mounted so it keeps its angle and pause state.
  const [hasOpenedOrbit, setHasOpenedOrbit] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('React');
  const searchRef = useRef<HTMLInputElement>(null);
  const isActive = useActiveSection() === 'skills';

  const query = normalizeQuery(searchText);
  const hasNoMatches = query !== '' && !findSkill(query);

  useEffect(() => {
    const clearOnEscape = (event: globalThis.KeyboardEvent) => {
      // Elsewhere, Escape closes menus and must not lose the search.
      if (event.key === 'Escape' && (isActive || event.target === searchRef.current)) setSearchText('');
    };
    document.addEventListener('keydown', clearOnEscape);
    return () => document.removeEventListener('keydown', clearOnEscape);
  }, [isActive]);

  const search = (text: string) => {
    setSearchText(text);
    const nextQuery = normalizeQuery(text);
    const found = nextQuery && findSkill(nextQuery);
    if (found) setSelectedSkill(found);
  };

  const openView = (next: View) => {
    setView(next);
    if (next === 'orbit') setHasOpenedOrbit(true);
  };

  const viewProps = { query, selectedSkill, onSelect: setSelectedSkill };

  return (
    <Section
      id="skills"
      top={
        // CSS puts it in the top bar, so it is never moved or recreated and keeps its focus.
        <div className={styles.searchRow} data-in-bar={isActive || undefined}>
          <input
            ref={searchRef}
            className={styles.search}
            type="text"
            placeholder="try react"
            aria-label="Search skills"
            autoComplete="off"
            value={searchText}
            onChange={(event) => search(event.target.value)}
          />
        </div>
      }
      controls={
        <div className={styles.tabs}>
          <TabList
            label="View"
            idPrefix="skills"
            className={viewTabs.tabs}
            tabs={VIEWS}
            selected={view}
            onSelect={openView}
          />
        </div>
      }
    >
      <p role="status" className={styles.status}>
        {hasNoMatches ? 'No matches' : describeUse(selectedSkill)}
      </p>
      <div {...panelProps('skills', 'tree', view)} className={styles.treePanel}>
        <SkillsTree {...viewProps} />
      </div>
      <div {...panelProps('skills', 'orbit', view)} className={styles.orbitPanel}>
        {hasOpenedOrbit && <SkillsOrbit {...viewProps} isOpen={view === 'orbit'} />}
      </div>
    </Section>
  );
}

function describeUse(skillName: string): string {
  const companies = companiesUsing(skillName);
  return companies.length > 0 ? `${skillName} · used at ${companies.join(', ')}` : skillName;
}
