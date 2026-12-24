'use client';

import { createContext, useContext, useState, useEffect, useSyncExternalStore } from 'react';
import {
  DARK,
  LIGHT,
  SYSTEM_DARK_QUERY,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY,
} from '@/lib/theme';

interface ThemeContextType {
  theme: string;
  toggleTheme: () => void;
  DARK: string;
  LIGHT: string;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

function readSavedTheme(): string | null {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === DARK || saved === LIGHT ? saved : null;
}

// Storage is read once and then cached. There is deliberately no `storage`
// listener, so open tabs don't sync with each other.
function createThemeStore() {
  let savedTheme: string | null | undefined;
  const listeners = new Set<() => void>();

  return {
    subscribe: (listener: () => void) => {
      const systemDark = window.matchMedia(SYSTEM_DARK_QUERY);
      listeners.add(listener);
      systemDark.addEventListener('change', listener);
      return () => {
        listeners.delete(listener);
        systemDark.removeEventListener('change', listener);
      };
    },
    getSnapshot: () => {
      if (savedTheme === undefined) {
        savedTheme = readSavedTheme();
      }
      return savedTheme ?? (window.matchMedia(SYSTEM_DARK_QUERY).matches ? DARK : LIGHT);
    },
    getServerSnapshot: () => LIGHT,
    saveTheme: (next: string) => {
      savedTheme = next;
      listeners.forEach((listener) => listener());
      localStorage.setItem(THEME_STORAGE_KEY, next);
    },
  };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(createThemeStore);
  const theme = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );

  // Reads the store, not `theme`, which is still the server's value while hydrating.
  useEffect(() => {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, store.getSnapshot());
  }, [store, theme]);

  const toggleTheme = () => {
    store.saveTheme(theme === DARK ? LIGHT : DARK);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, DARK, LIGHT }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
