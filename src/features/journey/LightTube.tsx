import styles from './lightTube.module.css';

/** The light tube behind the character, as high as the list. */
export default function LightTube() {
  return (
    <div className={styles.tube} aria-hidden>
      <svg viewBox="0 0 70 100" preserveAspectRatio="none">
        <path className={styles.fill} d="M8 0 C16 30 16 70 6 100 H62 C52 70 52 30 60 0 Z" />
        <path className={styles.edge} d="M8 0 C16 30 16 70 6 100" />
        <path className={styles.edge} d="M60 0 C52 30 52 70 62 100" />
      </svg>
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
