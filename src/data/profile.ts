export const HEADLINE = 'Senior Full Stack Developer';

export const SUMMARY =
  'I am a senior full stack engineer with 10+ years in software development, including 8+ years delivering production React applications in healthcare, financial services and HR/payroll. ' +
  'My core stack is React, TypeScript, Node.js/NestJS and Java Spring Boot, and I deploy and support cloud services on AWS. ' +
  'I also integrate large language models into enterprise applications and build team-wide AI workflows with structured Claude prompts for implementation, testing and code review.';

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
}

export const certifications: Certification[] = [
  { name: 'Claude Certified Associate – Foundations', issuer: 'Anthropic' },
  { name: 'Professional Scrum Master I (PSM I)', issuer: 'Scrum.org' },
  { name: 'DAT201x: Querying Data with Transact-SQL', issuer: 'Cloudera & Microsoft' },
];
