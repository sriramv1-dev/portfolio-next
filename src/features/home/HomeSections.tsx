'use client';

import { useState } from 'react';
import { CertificationsSection, EducationSection, SummarySection } from '@/features/about';
import { useResponsive } from '@/hooks/useResponsive';

/** Three cards. On phones each one can be closed and opened by its heading. */
export default function HomeSections() {
  const { isMobile } = useResponsive();
  const [open, setOpen] = useState({ summary: true, education: true, certifications: true });

  const accordionProps = (id: keyof typeof open) => (isMobile ? {
    open: open[id],
    onToggle: () => setOpen((current) => ({ ...current, [id]: !current[id] })),
  } : {});

  return (
    <div className="home-sections">
      <SummarySection {...accordionProps('summary')} />
      <EducationSection {...accordionProps('education')} />
      <CertificationsSection {...accordionProps('certifications')} />
    </div>
  );
}
