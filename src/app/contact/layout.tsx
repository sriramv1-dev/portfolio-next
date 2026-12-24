import type { Metadata } from 'next';
import { HEADLINE } from '@/data/profile';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Get in touch with Sriram Voonna — ${HEADLINE} available for opportunities.`,
  openGraph: {
    title: 'Contact | Sriram Voonna',
    url: 'https://sriram-voonna-portfolio.vercel.app/contact',
    type: 'website',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
