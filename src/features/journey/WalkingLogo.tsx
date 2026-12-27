import { useState, useSyncExternalStore } from 'react';
import MyLogo from '@/components/MyLogo';
import styles from './careerPath.module.css';

const noSubscription = () => () => {};

/**
 * Walks to a stop, then rains 0s and 1s on it. CSS moves it, from `--at`. The drawing is left out of the server
 * HTML, because a second copy would add half as much again to the page's download.
 */
export default function WalkingLogo({ stop }: { stop: number }) {
  const isInBrowser = useSyncExternalStore(noSubscription, () => true, () => false);
  const [arrivedAt, setArrivedAt] = useState(stop);
  const isWalking = arrivedAt !== stop;

  return (
    <div
      className={styles.walker}
      data-walking={isWalking || undefined}
      aria-hidden
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget) setArrivedAt(stop);
      }}
    >
      <div className={styles.figure}>
        {isInBrowser && <MyLogo characterId="journey-character" showIcons={false} viewBox="380 460 1050 1250" />}
      </div>
      {!isWalking && (
        <div key={stop} className={styles.bits}>
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
    </div>
  );
}
