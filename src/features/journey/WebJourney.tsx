'use client';

import { useState } from 'react';
import { useScreen } from '@/hooks/useScreen';
import { summarize, type JourneyView } from './journey';
import { useJourney } from './JourneyContext';
import WebPanel from './WebPanel';
import Wheel from './Wheel';
import styles from './webJourney.module.css';

/**
 * Web's first screen: the wheel, and beside it who I am and the company it shows. One thing is lit at a time. A
 * search comes first, then the company or skill under the pointer, the one with keyboard focus, and at rest the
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

  return (
    <div
      className={styles.screen}
      onKeyDown={(event) => {
        // The section clears the search. The focus stays, but no longer chooses what is lit.
        if (event.key === 'Escape') setFocused(undefined);
      }}
    >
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
      <WebPanel
        shownId={shown.kind === 'job' ? shown.id : undefined}
        status={summarize(shown, true).status}
        isPlaying={isPlaying}
        onTogglePlaying={togglePlaying}
      />
    </div>
  );
}
