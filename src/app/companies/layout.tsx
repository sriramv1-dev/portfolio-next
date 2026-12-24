import type { Metadata } from 'next';
import { HEADLINE } from '@/data/profile';

export const metadata: Metadata = {
  title: 'About',
  description: `Learn about Sriram Voonna — ${HEADLINE} with experience in React, Node.js, and cloud technologies.`,
  openGraph: {
    title: 'About | Sriram Voonna',
    url: 'https://sriram-voonna-portfolio.vercel.app/companies',
    type: 'website',
  },
};

export default function CompaniesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
