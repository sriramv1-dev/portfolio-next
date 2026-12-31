'use client';

import { useEffect, useRef } from 'react';
import Section from '@/components/Section';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useOnScreen } from '@/hooks/useOnScreen';
import { useScreen } from '@/hooks/useScreen';
import { useJourney } from './JourneyContext';
import PhoneJourney, { SECONDS_PER_HOP } from './PhoneJourney';
import WebJourney from './WebJourney';

const SECONDS_PER_JOB = 4;

/** Where I worked and the skills it grew: the tube on phones, and the wheel from 768px. They share the play timer and Escape. */
export default function JourneySection() {
  const { view, isPlaying, reset, playNext } = useJourney();
  const content = useRef<HTMLDivElement>(null);
  const isOnScreen = useOnScreen(content);
  const screen = useScreen();
  const activeId = useActiveSection();
  // On phones, About is the top of the same screen.
  const isActive = activeId === 'journey' || (screen === 'phone' && activeId === 'about');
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
      reset();
    };
    document.addEventListener('keydown', resetOnEscape);
    return () => document.removeEventListener('keydown', resetOnEscape);
  }, [isActive, reset]);

  return (
    <Section id="journey" heading="Where my skills grew" continuesOnPhones fillsScreen>
      <div ref={content}>
        {(!screen || screen === 'phone') && <PhoneJourney />}
        {(!screen || screen === 'wide') && <WebJourney />}
      </div>
    </Section>
  );
}
