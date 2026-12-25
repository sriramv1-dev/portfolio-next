'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import Section from '@/components/Section';
import TabList, { panelProps } from '@/components/TabList';
import { experienceData, type Experience } from '@/data/portfolio';
import styles from './ct.module.css';

const ACCENT_COLORS = ['#1D9E75', '#185FA5', '#854F0B', '#993556', '#534AB7', '#5F5E5A'];

const LATEST_JOBS = 3;

/** Tablet and desktop list the companies and show one job. Phones show the latest jobs, then the rest on request. */
export default function ExperienceSection() {
  const [selected, setSelected] = useState(String(experienceData[0].id));
  const [isShowingAll, setIsShowingAll] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const toggleAll = () => {
    flushSync(() => setIsShowingAll(!isShowingAll));
    // Closing makes the page shorter, which would leave the visitor further down it.
    if (isShowingAll) toggleRef.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
  };

  return (
    <Section id="experience">
      <div className={styles.jobs}>
        <TabList
          label="Companies"
          idPrefix="job"
          isVertical
          className={styles.companies}
          tabs={experienceData.map((job) => ({
            id: String(job.id),
            content: <Company job={job} />,
          }))}
          selected={selected}
          onSelect={setSelected}
        />
        {experienceData.map((job, i) => (
          <div
            key={job.id}
            {...panelProps('job', String(job.id), selected)}
            className={i >= LATEST_JOBS && !isShowingAll ? `${styles.job} ${styles.older}` : styles.job}
            style={{ borderLeftColor: ACCENT_COLORS[i % ACCENT_COLORS.length] }}
          >
            <div className={styles.jobCompany}>
              <Company job={job} />
            </div>
            <h3 className={styles.role}>{job.role}</h3>
            <ul className={styles.bullets}>
              {job.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        ))}
        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={isShowingAll}
          onClick={toggleAll}
        >
          {isShowingAll ? 'Show less' : 'Show all'}
        </button>
      </div>
    </Section>
  );
}

function Company({ job }: { job: Experience }) {
  return (
    <>
      <span className={styles.logo}>
        <Image src={job.logo} alt="" width={40} height={40} />
      </span>
      <span>
        <span className={styles.company}>
          {job.company}
          {!job.to && <span className={styles.badge}>Current</span>}
        </span>
        <span className={styles.dates}>{`${job.from} — ${job.to ?? 'Present'}`}</span>
      </span>
    </>
  );
}
