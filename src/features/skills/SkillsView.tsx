'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { companiesUsing } from '@/data/skills';
import { findSkill, normalizeQuery } from './searchSkills';
import SkillsOrbit from './SkillsOrbit';
import SkillsTree from './SkillsTree';
import styles from './skillsView.module.css';

const VIEWS = ['tree', 'orbit'] as const;
type View = (typeof VIEWS)[number];

const VIEW_NAMES: Record<View, string> = { tree: 'Tree', orbit: 'Orbit' };
const tabId = (view: View) => `skills-tab-${view}`;
const panelId = (view: View) => `skills-panel-${view}`;

function nextView(key: string, current: View): View | undefined {
  const index = VIEWS.indexOf(current);
  switch (key) {
    case 'ArrowRight':
      return VIEWS[(index + 1) % VIEWS.length];
    case 'ArrowLeft':
      return VIEWS[(index - 1 + VIEWS.length) % VIEWS.length];
    case 'Home':
      return VIEWS[0];
    case 'End':
      return VIEWS[VIEWS.length - 1];
  }
}

export default function SkillsView() {
  const [view, setView] = useState<View>('tree');
  // Once opened, the orbit stays mounted so it keeps its angle and pause state.
  const [hasOpenedOrbit, setHasOpenedOrbit] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('React');
  const tabs = useRef<Partial<Record<View, HTMLButtonElement | null>>>({});

  const query = normalizeQuery(searchText);
  const hasNoMatches = query !== '' && !findSkill(query);

  useEffect(() => {
    const clearOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setSearchText('');
    };
    document.addEventListener('keydown', clearOnEscape);
    return () => document.removeEventListener('keydown', clearOnEscape);
  }, []);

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

  const handleTabKey = (event: KeyboardEvent) => {
    const next = nextView(event.key, view);
    if (!next) return;
    event.preventDefault();
    openView(next);
    tabs.current[next]?.focus();
  };

  const viewProps = { query, selectedSkill, onSelect: setSelectedSkill };

  return (
    <main className={view === 'orbit' ? `${styles.page} ${styles.fitsWindow}` : styles.page}>
      <div className={styles.controls}>
        <h1 className={styles.title}>Skills</h1>
        <div role="tablist" aria-label="View" className={styles.tabs}>
          {VIEWS.map((name) => (
            <button
              key={name}
              ref={(element) => {
                tabs.current[name] = element;
              }}
              type="button"
              role="tab"
              id={tabId(name)}
              aria-controls={panelId(name)}
              aria-selected={view === name}
              tabIndex={view === name ? 0 : -1}
              onClick={() => openView(name)}
              onKeyDown={handleTabKey}
            >
              {VIEW_NAMES[name]}
            </button>
          ))}
        </div>
        <input
          className={styles.search}
          type="text"
          placeholder="try react"
          aria-label="Search skills"
          autoComplete="off"
          value={searchText}
          onChange={(event) => search(event.target.value)}
        />
        <p role="status" className={styles.status}>
          {hasNoMatches ? 'No matches' : describeUse(selectedSkill)}
        </p>
      </div>

      <div
        role="tabpanel"
        id={panelId('tree')}
        aria-labelledby={tabId('tree')}
        hidden={view !== 'tree'}
        className={styles.treePanel}
      >
        <SkillsTree {...viewProps} />
      </div>
      <div
        role="tabpanel"
        id={panelId('orbit')}
        aria-labelledby={tabId('orbit')}
        hidden={view !== 'orbit'}
        className={styles.orbitPanel}
      >
        {hasOpenedOrbit && <SkillsOrbit {...viewProps} isOpen={view === 'orbit'} />}
      </div>
    </main>
  );
}

function describeUse(skillName: string): string {
  const companies = companiesUsing(skillName);
  return companies.length > 0 ? `${skillName} · used at ${companies.join(', ')}` : skillName;
}
