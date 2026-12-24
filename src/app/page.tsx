import type { Metadata } from 'next';
import MyLogo from '@/components/MyLogo';
import { HEADLINE } from '@/data/profile';
import { CertificationsSection, EducationSection, SummarySection } from '@/features/about';
import Hero from '@/features/home/Hero';
import './home.scss';

export const metadata: Metadata = {
  description: `${HEADLINE} specializing in React, JavaScript and TypeScript.`,
  keywords: ['Sriram Voonna', HEADLINE, 'React developer', 'JavaScript', 'TypeScript'],
  openGraph: {
    title: `Sriram Voonna | ${HEADLINE}`,
    description: `${HEADLINE} specializing in React, JavaScript and TypeScript.`,
    url: 'https://sriram-voonna-portfolio.vercel.app',
    siteName: 'Sriram Voonna Portfolio',
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <div className="container home-page">
      <div className="home-hero">
        <Hero />
        <div className="box2">
          <MyLogo />
        </div>
      </div>
      <div className="home-sections">
        <SummarySection />
        <EducationSection />
        <CertificationsSection />
      </div>
    </div>
  );
}
