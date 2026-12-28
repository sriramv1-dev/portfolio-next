import { useEffect, useState } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';

/** In seconds. The styles get these from PhoneJourney. */
export const CLOSING = 0.2;
export const FLIGHT = 0.75;

/** Whether the character has reached `stopJobId`. An open row closes before he leaves. */
export function useFlight(stopJobId: number) {
  const isReduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [trip, setTrip] = useState({ to: stopJobId, hasLanded: true, wait: 0 });
  /** Set by whatever starts a trip while a row is open. */
  const [nextWait, setNextWait] = useState(0);

  if (trip.to !== stopJobId) {
    setTrip({ to: stopJobId, hasLanded: isReduced, wait: nextWait });
    setNextWait(0);
  }

  useEffect(() => {
    if (trip.hasLanded) return;
    const timer = setTimeout(
      () => setTrip((now) => ({ ...now, hasLanded: true })),
      (trip.wait + FLIGHT) * 1000,
    );
    return () => clearTimeout(timer);
  }, [trip]);

  return { hasLanded: trip.hasLanded, wait: trip.wait, closeFirst: () => setNextWait(CLOSING) };
}
