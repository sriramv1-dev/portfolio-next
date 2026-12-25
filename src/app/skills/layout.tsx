import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Skills',
  description: 'Skills of Sriram Voonna, with where each was used: React, TypeScript, Node.js, Java, GraphQL, AWS and AI tools.',
  openGraph: {
    title: 'Skills | Sriram Voonna',
    url: 'https://sriram-voonna-portfolio.vercel.app/skills',
    type: 'website',
  },
};

export default function SkillsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
