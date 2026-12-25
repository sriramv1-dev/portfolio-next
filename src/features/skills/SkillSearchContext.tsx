'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { findSkill, normalizeQuery } from './searchSkills';

interface SkillSearch {
  searchText: string;
  selectedSkill: string;
  /** Sets the search text and selects the best match, if there is one. */
  search: (text: string) => void;
  selectSkill: (skillName: string) => void;
}

const SkillSearchContext = createContext<SkillSearch | null>(null);

/** Holds the Skills search, so the orbit in About can set it too. */
export function SkillSearchProvider({ children }: { children: ReactNode }) {
  const [searchText, setSearchText] = useState('');
  const [selectedSkill, selectSkill] = useState('React');

  const search = (text: string) => {
    setSearchText(text);
    const query = normalizeQuery(text);
    const found = query && findSkill(query);
    if (found) selectSkill(found);
  };

  return (
    <SkillSearchContext.Provider value={{ searchText, selectedSkill, search, selectSkill }}>
      {children}
    </SkillSearchContext.Provider>
  );
}

export function useSkillSearch(): SkillSearch {
  const skillSearch = useContext(SkillSearchContext);
  if (!skillSearch) throw new Error('useSkillSearch needs a SkillSearchProvider above it');
  return skillSearch;
}
