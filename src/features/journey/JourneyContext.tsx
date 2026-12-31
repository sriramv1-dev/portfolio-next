'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { currentJob, jobs, skillsAt, summarize, type JourneyView } from './journey';

interface JourneyState {
  view: JourneyView;
  /** The job the logo stands above. */
  logoJobId: number;
  /** The last job opened, where the character stands on phones. A search doesn't change it. */
  stopJobId: number;
  /** The last job opened that has skills. The web wheel lights it at rest. */
  litJobId: number;
  isPlaying: boolean;
}

interface Journey extends JourneyState {
  search: (text: string) => void;
  openJob: (id: number) => void;
  /** Phones: sends the character to a job, and keeps the search. */
  flyTo: (id: number) => void;
  /** Clears the search or closes the story. */
  reset: () => void;
  togglePlaying: () => void;
  playFromStart: () => void;
  /** Moves on to the next job, or stops after the last one. */
  playNext: () => void;
}

const JourneyContext = createContext<Journey | null>(null);

function show(state: JourneyState, view: JourneyView, isPlaying = false): JourneyState {
  const job = view.kind === 'job' ? jobs.find(({ id }) => id === view.id) : undefined;
  return {
    view,
    logoJobId: summarize(view).logoJob?.id ?? state.logoJobId,
    stopJobId: job?.id ?? state.stopJobId,
    litJobId: job && skillsAt(job).length > 0 ? job.id : state.litJobId,
    isPlaying,
  };
}

const openedIndex = ({ view }: JourneyState) =>
  view.kind === 'job' ? jobs.findIndex(({ id }) => id === view.id) : -1;

/** Holds what Journey shows, so the top bar and the orbit in About can search it too. Every action but play stops play. */
export function JourneyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<JourneyState>({
    view: { kind: 'default' },
    logoJobId: currentJob.id,
    stopJobId: currentJob.id,
    litJobId: currentJob.id,
    isPlaying: false,
  });

  const search = useCallback(
    (text: string) => setState((now) => show(now, text ? { kind: 'search', text } : { kind: 'default' })),
    [],
  );
  const openJob = useCallback((id: number) => setState((now) => show(now, { kind: 'job', id })), []);
  const flyTo = useCallback(
    (id: number) =>
      setState((now) =>
        now.view.kind === 'search' ? { ...now, stopJobId: id } : show(now, { kind: 'job', id }),
      ),
    [],
  );
  const reset = useCallback(() => setState((now) => show(now, { kind: 'default' })), []);
  const togglePlaying = useCallback(
    () =>
      setState((now) => {
        if (now.isPlaying) return { ...now, isPlaying: false };
        const index = openedIndex(now);
        // Carries on from a paused job, and starts over from anywhere else.
        const start = index === jobs.length - 1 ? 0 : Math.max(index, 0);
        return show(now, { kind: 'job', id: jobs[start].id }, true);
      }),
    [],
  );
  const playFromStart = useCallback(
    () => setState((now) => show(now, { kind: 'job', id: jobs[0].id }, true)),
    [],
  );
  const playNext = useCallback(
    () =>
      setState((now) => {
        const next = jobs[openedIndex(now) + 1];
        return next ? show(now, { kind: 'job', id: next.id }, true) : { ...now, isPlaying: false };
      }),
    [],
  );

  const journey = useMemo(
    () => ({ ...state, search, openJob, flyTo, reset, togglePlaying, playFromStart, playNext }),
    [state, search, openJob, flyTo, reset, togglePlaying, playFromStart, playNext],
  );
  return <JourneyContext.Provider value={journey}>{children}</JourneyContext.Provider>;
}

export function useJourney(): Journey {
  const journey = useContext(JourneyContext);
  if (!journey) throw new Error('useJourney needs a JourneyProvider above it');
  return journey;
}
