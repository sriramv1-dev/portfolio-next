import { experienceData, type Experience } from '@/data/portfolio';
import { allSkillNames, flattenSkills, skillCategories, skillsByCompany } from '@/data/skills';

export type JourneyView =
  | { kind: 'default' }
  | { kind: 'job'; id: number }
  | { kind: 'search'; text: string };

/** Oldest first, the order of the career path. */
export const jobs: Experience[] = [...experienceData].reverse();
export const currentJob = experienceData.find(({ to }) => !to)!;

export const skillsAt = ({ shortName }: Experience): string[] => skillsByCompany[shortName] ?? [];

/** An exact skill name matches only that skill. Otherwise every name containing the text matches. */
export function findMatches(text: string): string[] {
  const query = text.trim().toLowerCase();
  if (!query) return [];
  const exact = allSkillNames.find((name) => name.toLowerCase() === query);
  return exact ? [exact] : allSkillNames.filter((name) => name.toLowerCase().includes(query));
}

/**
 * The web wheel's matches. It has no group headings, so a group stands for the skills in it. It names its
 * categories, so a whole category name matches everything in one.
 */
function findOnWheel(text: string): string[] {
  const query = text.trim().toLowerCase();
  const category = skillCategories.find(({ name }) => name.toLowerCase() === query);
  const found = category ? category.skills : allSkills.filter(({ name }) => findMatches(text).includes(name));
  const skills = found.flatMap((entry) => (entry.isGroup || category ? flattenSkills([entry]) : [entry]));
  return [...new Set(skills.filter(({ isGroup }) => !isGroup).map(({ name }) => name))];
}

const allSkills = skillCategories.flatMap(({ skills }) => flattenSkills(skills));

interface JourneySummary {
  /** The result of a search. */
  status?: string;
  /** Skills marked with a light. */
  highlighted: string[];
  /** Search results, whose whole path is marked too. */
  matches: string[];
  /** The jobs that used a match, latest first. Undefined unless there is a search. */
  usedAt?: Experience[];
  /** Where the logo stands. Undefined leaves it where it is. */
  logoJob?: Experience;
}

/** Everything the section shows for a view. The web wheel finds and words a search a little differently. */
export function summarize(view: JourneyView, isWheel = false): JourneySummary {
  if (view.kind === 'job') {
    const job = jobs.find(({ id }) => id === view.id)!;
    return { highlighted: skillsAt(job), matches: [], logoJob: job };
  }

  if (view.kind === 'search' && view.text.trim()) {
    const matches = isWheel ? findOnWheel(view.text) : findMatches(view.text);
    const usedAt = experienceData.filter((job) => skillsAt(job).some((name) => matches.includes(name)));
    return {
      status: describeSearch(view.text.trim(), matches, usedAt, isWheel),
      highlighted: matches,
      matches,
      usedAt,
      logoJob: usedAt[0],
    };
  }

  return {
    highlighted: skillsAt(currentJob),
    matches: [],
    logoJob: currentJob,
  };
}

function describeSearch(text: string, matches: string[], usedAt: Experience[], isWheel: boolean): string {
  if (matches.length === 0 && isWheel) return 'No matching skill yet';
  if (matches.length === 0) return `Nothing on the tree matches “${text}”`;
  const found = matches.length === 1 ? matches[0] : `${matches.length} skills match “${text}”`;
  if (usedAt.length === 0) return `${found} · no company is linked to ${matches.length === 1 ? 'it' : 'them'}`;
  return `${found} · used at ${usedAt.map(({ shortName }) => shortName).join(', ')}`;
}
