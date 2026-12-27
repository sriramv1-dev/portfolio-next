'use client';

import { useEffect, useRef } from 'react';
import Section from '@/components/Section';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useOnScreen } from '@/hooks/useOnScreen';
import CareerPath, { stopId } from './CareerPath';
import GardenTree from './GardenTree';
import JobStory from './JobStory';
import { jobs, summarize } from './journey';
import { useJourney } from './JourneyContext';
import styles from './journeySection.module.css';

const SECONDS_PER_JOB = 4;

/** The career path and the skill tree it grew. */
export default function JourneySection() {
  const { view, logoJobId, isPlaying, search, openJob, reset, togglePlaying, playNext } = useJourney();
  const content = useRef<HTMLDivElement>(null);
  const isOnScreen = useOnScreen(content);
  const isActive = useActiveSection() === 'journey';
  const { status, highlighted, matches, usedAt } = summarize(view);
  const openId = view.kind === 'job' ? view.id : undefined;

  useEffect(() => {
    if (!isPlaying || !isOnScreen) return;
    const timer = setTimeout(playNext, SECONDS_PER_JOB * 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, isOnScreen, openId, playNext]);

  useEffect(() => {
    const resetOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const target = event.target as Element;
      const isInside = content.current!.contains(target);
      // Elsewhere, Escape closes menus and must not change this section.
      if (!isInside && (!isActive || target.closest('header, [role="dialog"]'))) return;
      // The story takes its focused button with it when it closes.
      if (openId && target.closest('article')) document.getElementById(stopId(openId))!.focus();
      reset();
    };
    document.addEventListener('keydown', resetOnEscape);
    return () => document.removeEventListener('keydown', resetOnEscape);
  }, [isActive, openId, reset]);

  const closeStory = () => {
    document.getElementById(stopId(openId!))!.focus();
    reset();
  };

  return (
    <Section
      id="journey"
      heading="Where my skills grew"
      controls={
        <p role="status" className={styles.status}>
          {status}
        </p>
      }
    >
      <div ref={content} className={styles.content}>
        <CareerPath
          openId={openId}
          logoJobId={logoJobId}
          usedAt={usedAt}
          isPlaying={isPlaying}
          onOpen={openJob}
          onTogglePlaying={togglePlaying}
        />
        <input
          className={styles.search}
          type="text"
          placeholder="try react"
          aria-label="Search skills"
          autoComplete="off"
          value={view.kind === 'search' ? view.text : ''}
          onChange={(event) => search(event.target.value)}
        />
        {/* All in the server HTML, so search engines can read every job */}
        {jobs.map((job) => (
          <JobStory key={job.id} job={job} isOpen={job.id === openId} onClose={closeStory} />
        ))}
        <GardenTree highlighted={highlighted} matches={matches} onSelect={search} />
      </div>
    </Section>
  );
}
