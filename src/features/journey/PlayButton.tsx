import { FaPause, FaPlay } from 'react-icons/fa';
import styles from './playButton.module.css';

interface PlayButtonProps {
  className?: string;
  isPlaying: boolean;
  onClick: () => void;
}

export default function PlayButton({ className = '', isPlaying, onClick }: PlayButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.play} ${className}`}
      aria-label={isPlaying ? 'Pause career story' : 'Play career story'}
      onClick={onClick}
    >
      {isPlaying ? <FaPause aria-hidden /> : <FaPlay aria-hidden />}
    </button>
  );
}
