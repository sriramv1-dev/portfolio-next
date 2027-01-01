import { useScreen } from '@/hooks/useScreen';
import { summarize } from './journey';
import { useJourney } from './JourneyContext';
import styles from './skillSearch.module.css';

/**
 * The skill search in the top bar. While it has the focus, the result shows below it up to 1279px, because a tablet's
 * keyboard can cover the panel.
 */
export default function SkillSearch({ onType }: { onType?: () => void }) {
  const { view, search, reset } = useJourney();
  const isWheel = useScreen() === 'wide';
  const text = view.kind === 'search' ? view.text : '';

  return (
    <div className={styles.box}>
      <input
        className={styles.search}
        type="text"
        placeholder="search for a skill"
        aria-label="Search skills"
        autoComplete="off"
        enterKeyHint="search"
        value={text}
        onChange={(event) => {
          search(event.target.value);
          onType?.();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && text) reset();
          // Puts the phone's keyboard away, which covers the results.
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur();
        }}
      />
      <p role="status" className={styles.result}>
        {summarize(view, isWheel).status}
      </p>
    </div>
  );
}
