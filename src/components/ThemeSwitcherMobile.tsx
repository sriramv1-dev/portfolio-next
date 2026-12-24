'use client';
import { AiOutlineBgColors } from 'react-icons/ai';
import { BsFillCloudMoonFill, BsFillCloudSunFill } from 'react-icons/bs';
import { IoCloseSharp } from 'react-icons/io5';
import { useThemeSwitcher } from '@/hooks/useThemeSwitcher';
import styles from './ThemeSwitcherMobile.module.css';

interface Props { inNavbar?: boolean; }

export default function ThemeSwitcherMobile({ inNavbar }: Props) {
  const { theme, toggleTheme, DARK, hue, handleHueChange, isColorPicking, setIsColorPicking } = useThemeSwitcher();
  return (
    <div className={inNavbar ? styles.wrapperNav : styles.wrapper}>
      <button className={styles.btn} onClick={toggleTheme} aria-label={theme === DARK ? 'Switch to light theme' : 'Switch to dark theme'}>
        {theme === DARK ? <BsFillCloudMoonFill /> : <BsFillCloudSunFill />}
      </button>
      <button className={styles.btn} onClick={() => setIsColorPicking(!isColorPicking)} aria-label="Choose theme color">
        <AiOutlineBgColors />
      </button>
      {isColorPicking && (
        <div className={styles.pickerPanel}>
          <button className={styles.closeBtn} onClick={() => setIsColorPicking(false)} aria-label="Close color picker">
            <IoCloseSharp />
          </button>
          <input type="range" min="0" max="360" value={hue} onChange={handleHueChange} className={styles.slider} aria-label="Theme color" />
        </div>
      )}
    </div>
  );
}
