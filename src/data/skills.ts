export interface Skill {
  name: string;
  /** A heading that groups skills. It shows in the Tree but isn't a skill of its own in the Orbit. */
  isGroup?: boolean;
  children?: Skill[];
}

export interface SkillCategory {
  /** Names the category's color, `--cat-<id>` in globals.css. */
  id: string;
  name: string;
  skills: Skill[];
}

const list = (...names: string[]): Skill[] => names.map((name) => ({ name }));
const skill = (name: string, children: Skill[]): Skill => ({ name, children });
const group = (name: string, children: Skill[]): Skill => ({ name, children, isGroup: true });

export const skillCategories: SkillCategory[] = [
  {
    id: 'ai',
    name: 'AI',
    skills: [
      group('Models', list('Claude', 'GPT', 'Gemini')),
      group('Agents', list('Flowise', 'GitHub Copilot', 'Agent instructions', 'Agent skills')),
      group(
        'Prompt Engineering',
        list('Prompt templates', 'Plan-first workflow', 'Test prompts', 'AI code review'),
      ),
      group('Integration', list('LLM APIs', 'LangSmith')),
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    skills: [
      group('Frameworks', [
        skill('React', list('Next.js', 'Redux', 'Context API')),
        ...list('Angular'),
        skill('Vue', list('Nuxt')),
      ]),
      skill('GraphQL', list('Apollo Client')),
      group('UI/UX', list('Material UI', 'HTML5', 'CSS3', 'D3.js', 'Figma')),
      group(
        'Practices',
        list('Responsive design', 'Accessibility', 'WCAG', 'Performance', 'Design systems'),
      ),
    ],
  },
  {
    id: 'backend',
    name: 'Backend',
    skills: [
      skill('Node.js', [
        ...list('Express', 'NestJS', 'TypeORM'),
        skill('GraphQL API', list('Schema design', 'Resolvers', 'Queries', 'Mutations')),
      ]),
      skill(
        'Spring Boot',
        list('REST controllers', 'Layered architecture', 'Java 21 upgrade', 'Lombok'),
      ),
      group('APIs & Security', list('REST', 'OpenAPI', 'JWT', 'OAuth')),
      group('Architecture', list('Microservices', 'Kafka')),
    ],
  },
  { id: 'languages', name: 'Languages', skills: list('TypeScript', 'JavaScript', 'Java', 'C#') },
  {
    id: 'data',
    name: 'Data',
    skills: list('SQL Server', 'MongoDB', 'Firestore', 'Stored Procedures'),
  },
  {
    id: 'cloud',
    name: 'Cloud',
    skills: list(
      'AWS',
      'Docker',
      'Jenkins',
      'CI/CD',
      'Azure DevOps',
      'Firebase',
      'Firebase Auth',
      'Google APIs',
    ),
  },
  {
    id: 'testing',
    name: 'Testing',
    skills: list('Jest', 'Testing Library', 'E2E', 'Datadog RUM'),
  },
  { id: 'tools', name: 'Tools', skills: list('Git', 'Jira') },
];

/** The skills that orbit the drawing in About, clockwise from the top. */
export const aboutSkills = ['React', 'TypeScript', 'Node.js', 'NestJS', 'GraphQL', 'AWS', 'SQL Server', 'Claude'];

/** Where each skill was used, most recent job first. */
export const skillsByCompany: Record<string, string[]> = {
  Humana: [
    'Vue',
    'Figma',
    'Responsive design',
    'React',
    'Node.js',
    'TypeScript',
    'LLM APIs',
    'Claude',
    'GPT',
    'Prompt templates',
    'Plan-first workflow',
    'Test prompts',
    'AI code review',
  ],
  'Goldman Sachs': [
    'REST controllers',
    'Layered architecture',
    'Java 21 upgrade',
    'Lombok',
    'Schema design',
    'Resolvers',
    'Queries',
    'Mutations',
    'Agent skills',
    'Apollo Client',
    'Performance',
    'Design systems',
    'Claude',
    'GPT',
    'Gemini',
    'GitHub Copilot',
    'Agent instructions',
    'React',
    'Redux',
    'Context API',
    'Spring Boot',
    'GraphQL',
    'Datadog RUM',
  ],
  Teladoc: [
    'D3.js',
    'Responsive design',
    'Accessibility',
    'Performance',
    'React',
    'TypeScript',
    'AWS',
    'MongoDB',
    'Jest',
    'Testing Library',
  ],
  DATIS: ['React', 'Redux', 'Node.js', 'NestJS', 'AWS'],
};

/** A category's skills in reading order, each parent before its children. */
export function flattenSkills(skills: Skill[]): Skill[] {
  return skills.flatMap((entry) => [entry, ...flattenSkills(entry.children ?? [])]);
}

export const allSkillNames = skillCategories.flatMap(({ skills }) =>
  flattenSkills(skills).map(({ name }) => name),
);

export function findCategory(skillName: string): SkillCategory {
  return skillCategories.find(({ skills }) => flattenSkills(skills).some(({ name }) => name === skillName))!;
}

export function companiesUsing(skillName: string): string[] {
  return Object.keys(skillsByCompany).filter((company) =>
    skillsByCompany[company].includes(skillName),
  );
}
