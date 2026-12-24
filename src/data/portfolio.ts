export interface Experience {
  id: number;
  company: string;
  role: string;
  logo: string;
  from: string;
  /** Left out for the current job. */
  to?: string;
  bullets: string[];
}

export const experienceData: Experience[] = [
  {
    id: 7,
    company: 'Humana',
    role: 'Lead Full Stack Developer',
    logo: '/images/companies/Humana.png',
    from: 'Aug 2026',
    bullets: [
      'Lead development of a health plan comparison module, building React interfaces for AI-generated plan summaries.',
      'Build Node.js and TypeScript REST APIs, including endpoints that send plan data to LLMs and return generated summaries.',
      'Standardized team-wide Claude prompt templates and a plan-first workflow for implementation, testing and code review.',
    ],
  },
  {
    id: 6,
    company: 'Goldman Sachs',
    role: 'Lead Full Stack Developer',
    logo: '/images/companies/GoldmanSachs.png',
    from: 'Jul 2025',
    to: 'Jul 2026',
    bullets: [
      'Led development of React components for an investments platform, managing state with Redux and Context API.',
      'Designed REST and GraphQL APIs in Java Spring Boot and led the upgrade of microservices from Java 11 to Java 21.',
      'Integrated Datadog Real User Monitoring to give the team data on user flows and performance bottlenecks.',
    ],
  },
  {
    id: 5,
    company: 'Teladoc Health Inc.',
    role: 'Software Engineer III',
    logo: '/images/companies/Teladoc_Health.png',
    from: 'Mar 2022',
    to: 'Apr 2025',
    bullets: [
      'Led the migration of a front end from AngularJS to React and built React and TypeScript components for virtual care.',
      'Developed serverless REST APIs on AWS Lambda and API Gateway, backed by MongoDB.',
      'Wrote unit and integration tests with Jest and React Testing Library, achieving 95% coverage on critical features.',
    ],
  },
  {
    id: 4,
    company: 'DATIS HR Cloud Inc.',
    role: 'Web Application Developer',
    logo: '/images/companies/DATIS.png',
    from: 'Jan 2020',
    to: 'Mar 2022',
    bullets: [
      'Built React front ends for payroll and HR software using hooks, Redux and React Router.',
      'Designed REST APIs in Node.js and NestJS for benefits and accrual processing.',
      'Deployed serverless microservices on AWS Lambda and API Gateway, reducing operational overhead.',
    ],
  },
  {
    id: 3,
    company: 'ManTech Enterprises Inc.',
    role: 'Software Developer II',
    logo: '/images/companies/MANTECH.png',
    from: 'Feb 2018',
    to: 'Dec 2019',
    bullets: [
      'Built React applications for a healthcare client with reusable components and structured error handling.',
      'Developed Node.js REST APIs with authentication and authorization for a medical and genetic database.',
      'Refactored existing code to improve maintainability, reducing bug occurrences by 25%.',
    ],
  },
  {
    id: 2,
    company: 'Tampa1 Technology Solutions',
    role: 'Technology Specialist Intern',
    logo: '/images/companies/Tampa1.png',
    from: 'May 2017',
    to: 'Dec 2017',
    bullets: [
      'Automated daily, weekly and monthly reporting in SSRS and Power BI, saving 20 hours per month.',
      'Migrated SQL Server databases while preserving data integrity and minimizing downtime.',
      'Developed custom survey order applications in C#, Windows Forms and WPF.',
    ],
  },
  {
    id: 1,
    company: 'Tata Consultancy Services',
    role: 'IT Analyst',
    logo: '/images/companies/TCS.png',
    from: 'Jun 2012',
    to: 'Jul 2016',
    bullets: [
      'Engaged across all phases of the SDLC to design, develop, and implement enterprise solutions for retail clients, consistently meeting business requirements.',
      'Reduced support ticket volume by 20% year-over-year through effective production support, root cause analysis, and delivery process improvements.',
      'Enhanced client communication by presenting support metrics and solution outcomes through data visualization, improving stakeholder visibility into performance.',
    ],
  },
];

export const skillsData = [
  { category: 'Front-End', items: ['React.js', 'Angular', 'Angular.js', 'ASP.NET', 'Redux', 'Flux'] },
  { category: 'Mobile', items: ['Xamarin Forms', 'Flutter'] },
  { category: 'Desktop', items: ['WPF', 'Windows Forms'] },
  { category: 'Back-End', items: ['Node.js', 'Express'] },
  { category: 'Database', items: ['MS-SQL', 'Oracle SQL'] },
  { category: 'Cloud & DevOps', items: ['Azure', 'AWS', 'Docker', 'Jenkins'] },
  { category: 'Languages', items: ['JavaScript', 'TypeScript', 'C#', 'Dart'] },
  { category: 'Tools', items: ['Git', 'Jira', 'Visual Studio Code', 'Visual Studio', 'Sourcetree'] },
];

export const projectsData = [
  {
    id: 1,
    title: 'Personal Portfolio',
    description: 'A responsive portfolio website built with React, React Router, and SCSS featuring dark/light mode and custom theming.',
    tech: ['React', 'SCSS', 'React Router'],
    repo: 'https://github.com/sriramv1-dev/my-portfolio',
  },
];
