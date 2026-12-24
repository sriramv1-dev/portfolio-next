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
    role: 'Lead Full-Stack Developer',
    logo: '/images/companies/GoldmanSachs.png',
    from: 'Jul 2025',
    to: 'Jul 2026',
    bullets: [
      'Led full-stack development across enterprise applications, owning both UI component architecture and backend API design with a focus on scalability and maintainability.',
      'Drove performance and observability improvements by integrating real-user monitoring, upgrading the internal design system, and containerizing microservices for automated deployment.',
      'Collaborated cross-functionally with UX, backend, and data teams to deliver responsive interfaces, cross-database schema updates, and event-driven service integrations.',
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
      'Delivered scalable, performant UI components for a Virtual Care Platform, focusing on state management, accessibility, and seamless client-side navigation.',
      'Integrated real-time data visualizations, built comprehensive API documentation, and maintained high code quality through unit and integration testing achieving 95% coverage.',
      'Automated CI/CD pipelines for cloud deployments, implemented serverless APIs, and drove observability through real-time monitoring and proactive production support.',
    ],
  },
  {
    id: 4,
    company: 'DATIS HR Cloud Inc.',
    role: 'Application Developer',
    logo: '/images/companies/DATIS.png',
    from: 'Jan 2020',
    to: 'Mar 2022',
    bullets: [
      'Designed and deployed full-stack solutions for enterprise SaaS payroll and HR software, building dynamic front-end applications and scalable REST APIs for benefits and accrual processes.',
      'Optimized database interactions through ORM-based operations, deployed serverless microservices for improved scalability, and maintained legacy desktop and web modules.',
      'Enhanced application reliability through comprehensive cross-environment testing and proactive cloud-based production support, minimizing service disruptions.',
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
      'Designed and delivered full-stack healthcare web applications end-to-end, from requirements and architecture through development and deployment, following SOLID design principles.',
      'Built and maintained cross-platform mobile applications for 10,000+ users, engineering custom notification services and interactive UI features that improved retention and engagement.',
      'Automated data extraction and report generation via stored procedures and cloud storage, saving the team 10 hours per week and improving data accessibility.',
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
      'Collaborated directly with customers to translate business needs into tailored applications, reducing order processing time by 10% and improving user satisfaction by 15%.',
      'Provided production support for client-facing apps and enhanced the company website\'s functionality and user experience.',
      'Led a SQL server migration ensuring data integrity, and automated recurring report generation reducing manual reporting effort by 20 hours per month.',
    ],
  },
  {
    id: 1,
    company: 'Tata Consultancy Services',
    role: 'IT Analyst',
    logo: '/images/companies/TCS.png',
    from: 'Jun 2012',
    to: 'Oct 2016',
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
