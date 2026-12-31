import { useScreen } from '@/hooks/useScreen';
import { summarize } from './journey';
import { useJourney } from './JourneyContext';
import styles from './skillSearch.module.css';

/** The skill search in the top bar. While it has the focus, the result shows below it, or on web in the panel. */
export default function SkillSearch({ onType }: { onType?: () => void }) {
  const { view, search, reset } = useJourney();
  const isWeb = useScreen() === 'web';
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
        {summarize(view, isWeb).status}
      </p>
    </div>
  );
}
