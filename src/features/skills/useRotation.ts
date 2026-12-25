'use client';

import { useEffect, useRef } from 'react';

const DEGREES_PER_SECOND = 360 / 120;
// Longest step after a dropped frame, so nothing jumps.
const MAX_FRAME_SECONDS = 0.05;

/**
 * Calls `onTurn` with the angle in degrees on every frame while turning, without a React render.
 * Returns the current angle. Keep `onTurn` the same between renders.
 */
export function useRotation(isTurning: boolean, onTurn: (rotation: number) => void) {
  const rotation = useRef(0);

  useEffect(() => {
    if (!isTurning) return;
    let previousTime: number | undefined;
    let frame = requestAnimationFrame(function turn(time) {
      const seconds = Math.min(MAX_FRAME_SECONDS, (time - (previousTime ?? time)) / 1000);
      previousTime = time;
      rotation.current = (rotation.current + seconds * DEGREES_PER_SECOND) % 360;
      onTurn(rotation.current);
      frame = requestAnimationFrame(turn);
    });
    return () => cancelAnimationFrame(frame);
  }, [isTurning, onTurn]);

  return rotation;
}
