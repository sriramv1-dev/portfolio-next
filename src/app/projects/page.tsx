import type { Metadata } from 'next';
import ProjectsClient from './ProjectsClient';
import { projectsData } from '@/data/projects';
import './projects.scss';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Engineering projects with the problem, my role, stack and one design decision for each, plus my video work.',
  openGraph: {
    title: 'Projects | Sriram Voonna',
    url: 'https://sriram-voonna-portfolio.vercel.app/projects',
    type: 'website',
  },
};

export default function ProjectsPage() {
  return <ProjectsClient projects={projectsData} />;
}
