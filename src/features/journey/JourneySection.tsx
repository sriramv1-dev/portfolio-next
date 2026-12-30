'use client';

import { useEffect, useRef } from 'react';
import Section from '@/components/Section';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useOnScreen } from '@/hooks/useOnScreen';
import { useScreen } from '@/hooks/useScreen';
import CareerPath, { stopId } from './CareerPath';
import GardenTree from './GardenTree';
import JobStory from './JobStory';
import { jobs, summarize } from './journey';
import { useJourney } from './JourneyContext';
import PhoneJourney, { SECONDS_PER_HOP } from './PhoneJourney';
import WebJourney from './WebJourney';
import styles from './journeySection.module.css';

const SECONDS_PER_JOB = 4;

/** The career path and the skill tree it grew. Phones and web have their own versions, and share the play timer and Escape. */
export default function JourneySection() {
  const { view, logoJobId, isPlaying, search, openJob, reset, togglePlaying, playNext } = useJourney();
  const content = useRef<HTMLDivElement>(null);
  const isOnScreen = useOnScreen(content);
  const screen = useScreen();
  const activeId = useActiveSection();
  // On phones, About is the top of the same screen.
  const isActive = activeId === 'journey' || (screen === 'phone' && activeId === 'about');
  const { highlighted, matches, usedAt } = summarize(view);
  const openId = view.kind === 'job' ? view.id : undefined;

  const secondsPerJob = screen === 'phone' ? SECONDS_PER_HOP : SECONDS_PER_JOB;

  useEffect(() => {
    if (!isPlaying || !isOnScreen) return;
    const timer = setTimeout(playNext, secondsPerJob * 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, isOnScreen, openId, playNext, secondsPerJob]);

  useEffect(() => {
    const resetOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const target = event.target as Element;
      const isInside = content.current!.contains(target);
      // Elsewhere, Escape has other uses and must not change this section.
      if (!isInside && (!isActive || target.closest('header'))) return;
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
      continuesOnPhones
      fillsWeb
    >
      <div ref={content}>
        {(!screen || screen === 'phone') && <PhoneJourney />}
        {(!screen || screen === 'web') && <WebJourney />}
        {(!screen || screen === 'wide') && (
          <div className={styles.content}>
            <CareerPath
              openId={openId}
              logoJobId={logoJobId}
              usedAt={usedAt}
              isPlaying={isPlaying}
              onOpen={openJob}
              onTogglePlaying={togglePlaying}
            />
            {/* All in the server HTML, so search engines can read every job */}
            {jobs.map((job) => (
              <JobStory key={job.id} job={job} isOpen={job.id === openId} onClose={closeStory} />
            ))}
            <GardenTree highlighted={highlighted} matches={matches} onSelect={search} />
          </div>
        )}
      </div>
    </Section>
  );
}
