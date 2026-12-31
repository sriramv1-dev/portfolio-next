import MyLogo from '@/components/MyLogo';
import styles from './about.module.css';

/** The drawing, hidden. It takes no room, but Journey and the Portfolio card show it through its id. */
export default function AboutFigure() {
  return (
    <div className={styles.figure} aria-hidden>
      <MyLogo characterId="character" />
    </div>
  );
}
