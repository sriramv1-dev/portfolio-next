export const HEADLINE = 'Senior Full Stack Developer';

export const SUMMARY = 'I make complex enterprise apps feel simple, using React, Node.js and AI.';

/** Shown on web in place of the summary. */
export const HIGHLIGHTS = [
  'I make complex healthcare and finance screens simple to use',
  'I modernize backend services and keep them well tested',
  'I build AI summaries that make health plans easier to compare',
];

export const EMAIL = 'voonna.sriram@gmail.com';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/sriramvoonna/';
export const GITHUB_URL = 'https://github.com/sriramv1-dev';
export const RESUME_PATH = '/Sriram_Voonna_Resume_.pdf';

interface Education {
  degree: string;
  school: string;
  year: number;
}

export const education: Education[] = [
  {
    degree: 'M.S., Business Analytics and Information Systems',
    school: 'University of South Florida',
    year: 2017,
  },
  {
    degree: 'B.Tech., Electronics & Communications Engineering',
    school: 'Koneru Lakshmaiah College of Engineering',
    year: 2012,
  },
];

interface Certification {
  name: string;
  issuer: string;
  logo: string;
  /** The public certificate page, if there is one. */
  url?: string;
}

export const certifications: Certification[] = [
  {
    name: 'Claude Certified Associate – Foundations',
    issuer: 'Anthropic',
    logo: '/certs/claude-certified-associate.png',
  },
  {
    name: 'DAT201x: Querying Data with Transact-SQL',
    issuer: 'Microsoft · edX',
    logo: '/certs/microsoft.png',
    url: 'https://courses.edx.org/certificates/d9ed43c5b0ef46e999693707dc7e61d0',
  },
  {
    name: 'Professional Scrum Master I (PSM I)',
    issuer: 'Scrum.org',
    logo: '/certs/psm-i.png',
    url: 'https://scrum.org/certificates/534932',
  },
];
