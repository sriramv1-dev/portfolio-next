import { act } from '@testing-library/react';
import { vi } from 'vitest';

/** Stands in for requestAnimationFrame, so a test decides when time passes. */
export function stubAnimation() {
  let nextFrame: FrameRequestCallback | undefined;
  let time = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextFrame = callback;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    nextFrame = undefined;
  });

  return {
    /** Runs a second of animation. Returns false if nothing was animating. */
    playOneSecond: () => {
      const wasAnimating = nextFrame !== undefined;
      for (let i = 0; i < 60; i++) {
        const frame = nextFrame;
        nextFrame = undefined;
        time += 1000 / 60;
        act(() => frame?.(time));
      }
      return wasAnimating;
    },
  };
}
