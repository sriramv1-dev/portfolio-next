import { allSkillNames, type Skill } from '@/data/skills';

/** `query` is trimmed and lower case in every function here, and empty when nobody is searching. */
export function normalizeQuery(text: string): string {
  return text.trim().toLowerCase();
}

export function nameMatches(name: string, query: string): boolean {
  return query !== '' && name.toLowerCase().includes(query);
}

/** Searching a category's name keeps all of its skills lit. */
export function isLit(skillName: string, categoryName: string, query: string): boolean {
  return query === '' || nameMatches(skillName, query) || nameMatches(categoryName, query);
}

/** True for a matching skill and for every parent above one. */
export function isOnPath(skill: Skill, query: string): boolean {
  return nameMatches(skill.name, query) || (skill.children ?? []).some((child) => isOnPath(child, query));
}

/** The skill to select for a search: an exact name first, then the first partial match. */
export function findSkill(query: string): string | undefined {
  return (
    allSkillNames.find((name) => name.toLowerCase() === query) ??
    allSkillNames.find((name) => nameMatches(name, query))
  );
}
