'use client';

import { useRef, useState } from 'react';
import Steps from '@/components/Steps';
import { HEADLINE } from '@/data/profile';
import { useScreen } from '@/hooks/useScreen';
import { currentJob, summarize, type JourneyView } from './journey';
import { useJourney } from './JourneyContext';
import WebStory from './WebStory';
import Wheel from './Wheel';
import styles from './webJourney.module.css';

/**
 * The first screen from 768px: the wheel, who I am, and the story of the company it shows, beside the wheel or below
 * it. One thing is lit at a time. A search comes first, then the company or skill under the pointer, the one with keyboard focus, and at rest the
 * last company opened, which is the current job at first.
 */
export default function WebJourney() {
  const { view, stopJobId, litJobId, isPlaying, search, openJob, togglePlaying } = useJourney();
  const isInBrowser = useScreen() !== undefined;
  // A skill shows the same as a search for it.
  const [hovered, setHovered] = useState<JourneyView>();
  const [focused, setFocused] = useState<JourneyView>();
  const isSearching = summarize(view, true).status !== undefined;

  const shown: JourneyView = isSearching ? view : (hovered ?? focused ?? { kind: 'job', id: stopJobId });
  // A company without skills shows its story, and leaves the wheel as it is.
  const lit: JourneyView = isSearching
    ? view
    : ([hovered, focused].find((target) => target && summarize(target, true).highlighted.length > 0) ?? {
        kind: 'job',
        id: litJobId,
      });
  const { highlighted, usedAt } = summarize(lit, true);
  const pointerType = useRef('');

  return (
    <div
      className={styles.screen}
      onKeyDown={(event) => {
        // The section clears the search. The focus stays, but no longer chooses what is lit.
        if (event.key === 'Escape') setFocused(undefined);
      }}
      onPointerDown={(event) => {
        pointerType.current = event.pointerType;
      }}
      onClick={(event) => {
        // A tap on empty space goes back to the start. The turning skills and the story are not empty.
        const isEmpty = !(event.target as Element).closest('button, [data-ring], [data-story]');
        if (pointerType.current === 'touch' && isEmpty) openJob(currentJob.id);
      }}
    >
      <div className={styles.intro}>
        <h1 className={styles.name}>Sriram Voonna</h1>
        <p className={styles.headline}>{HEADLINE}</p>
      </div>
      <div className={styles.stage}>
        <Wheel
          hasRings={isInBrowser}
          isHeld={isSearching || hovered !== undefined}
          isMatching={lit.kind === 'search'}
          litCompanies={lit.kind === 'job' ? [lit.id] : usedAt!.map(({ id }) => id)}
          litSkills={highlighted}
          pickedCompany={stopJobId}
          onHover={setHovered}
          onFocus={setFocused}
          onPickCompany={openJob}
          onPickSkill={search}
        />
        {/* CSS shows one of the two */}
        <Steps shape="arch" className={styles.arch} />
        <Steps shape="side" className={styles.side} />
      </div>
      <WebStory
        shownId={shown.kind === 'job' ? shown.id : undefined}
        status={summarize(shown, true).status}
        isPlaying={isPlaying}
        onTogglePlaying={togglePlaying}
      />
    </div>
  );
}
