import { experienceData, type Experience } from '@/data/portfolio';
import { allSkillNames, skillsByCompany } from '@/data/skills';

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

interface JourneySummary {
  status: string;
  /** Skills marked with a flower. */
  highlighted: string[];
  /** Search results, whose whole path is marked too. */
  matches: string[];
  /** The jobs that used a match, latest first. Undefined unless there is a search. */
  usedAt?: Experience[];
  /** Where the logo stands. Undefined leaves it where it is. */
  logoJob?: Experience;
}

/** Everything the section shows for a view. */
export function summarize(view: JourneyView): JourneySummary {
  if (view.kind === 'job') {
    const job = jobs.find(({ id }) => id === view.id)!;
    const highlighted = skillsAt(job);
    let status = `No skills are linked to ${job.shortName} yet`;
    if (highlighted.length > 0) {
      status = job.to ? `✿ Skills I used at ${job.shortName}` : `✿ Skills I use at ${job.shortName}`;
    }
    return { status, highlighted, matches: [], logoJob: job };
  }

  if (view.kind === 'search' && view.text.trim()) {
    const matches = findMatches(view.text);
    const usedAt = experienceData.filter((job) => skillsAt(job).some((name) => matches.includes(name)));
    return {
      status: describeSearch(view.text.trim(), matches, usedAt),
      highlighted: matches,
      matches,
      usedAt,
      logoJob: usedAt[0],
    };
  }

  return {
    status: '✿ I use these every day. I have worked with everything else on the tree too.',
    highlighted: skillsAt(currentJob),
    matches: [],
    logoJob: currentJob,
  };
}

function describeSearch(text: string, matches: string[], usedAt: Experience[]): string {
  if (matches.length === 0) return `Nothing on the tree matches “${text}”`;
  const found = matches.length === 1 ? matches[0] : `${matches.length} skills match “${text}”`;
  if (usedAt.length === 0) return `${found} · no company is linked to ${matches.length === 1 ? 'it' : 'them'}`;
  return `${found} · used at ${usedAt.map(({ shortName }) => shortName).join(', ')}`;
}
