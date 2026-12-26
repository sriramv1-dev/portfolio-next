'use client';

import { useEffect, useRef } from 'react';
import Section from '@/components/Section';
import { companiesUsing } from '@/data/skills';
import { useActiveSection } from '@/hooks/useActiveSection';
import { findSkill, normalizeQuery } from './searchSkills';
import { useSkillSearch } from './SkillSearchContext';
import SkillsTree from './SkillsTree';
import styles from './skillsView.module.css';

export default function SkillsView() {
  const { searchText, selectedSkill, search, selectSkill } = useSkillSearch();
  const searchRef = useRef<HTMLInputElement>(null);
  const isActive = useActiveSection() === 'skills';

  const query = normalizeQuery(searchText);
  const hasNoMatches = query !== '' && !findSkill(query);

  useEffect(() => {
    const clearOnEscape = (event: globalThis.KeyboardEvent) => {
      // Elsewhere, Escape closes menus and must not lose the search.
      if (event.key === 'Escape' && (isActive || event.target === searchRef.current)) search('');
    };
    document.addEventListener('keydown', clearOnEscape);
    return () => document.removeEventListener('keydown', clearOnEscape);
  }, [isActive, search]);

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
    >
      <p role="status" className={styles.status}>
        {hasNoMatches ? 'No matches' : describeUse(selectedSkill)}
      </p>
      <div className={styles.tree}>
        <SkillsTree query={query} selectedSkill={selectedSkill} onSelect={selectSkill} />
      </div>
    </Section>
  );
}

function describeUse(skillName: string): string {
  const companies = companiesUsing(skillName);
  return companies.length > 0 ? `${skillName} · used at ${companies.join(', ')}` : skillName;
}
