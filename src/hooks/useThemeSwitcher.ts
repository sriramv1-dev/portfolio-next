import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { HUE_PROPERTY, HUE_STORAGE_KEY } from '@/lib/theme';

function readPageHue(): number {
  return Number(getComputedStyle(document.documentElement).getPropertyValue(HUE_PROPERTY));
}

export function useThemeSwitcher() {
  const { theme, toggleTheme, DARK } = useTheme();
  const [hue, setHue] = useState<number>(0);
  const [isColorPicking, setIsColorPickingState] = useState(false);

  // The slider only exists while the picker is open, so opening it is
  // when the page's current hue is needed.
  const setIsColorPicking = (isOpen: boolean) => {
    if (isOpen) {
      setHue(readPageHue());
    }
    setIsColorPickingState(isOpen);
  };

  const handleHueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newHue = Number(e.target.value);
    setHue(newHue);
    document.documentElement.style.setProperty(HUE_PROPERTY, String(newHue));
    localStorage.setItem(HUE_STORAGE_KEY, String(newHue));
  };

  return { theme, toggleTheme, DARK, hue, handleHueChange, isColorPicking, setIsColorPicking };
}
