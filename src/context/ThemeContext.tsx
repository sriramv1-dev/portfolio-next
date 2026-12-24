'use client';

import { createContext, useContext, useState, useEffect, useSyncExternalStore } from 'react';

interface ThemeContextType {
  theme: string;
  toggleTheme: () => void;
  DARK: string;
  LIGHT: string;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

const DARK = 'dark';
const LIGHT = 'light';
const STORAGE_KEY = 'portfilio.theme';

// Storage is read once and then cached. There is deliberately no `storage`
// listener, so open tabs don't sync with each other.
function createThemeStore() {
  let theme: string | undefined;
  const listeners = new Set<() => void>();

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => (theme ??= localStorage.getItem(STORAGE_KEY) || LIGHT),
    getServerSnapshot: () => LIGHT,
    setTheme: (next: string) => {
      theme = next;
      listeners.forEach((listener) => listener());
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

  // Only set the attribute for a saved choice, so the OS preference
  // applies otherwise.
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      document.documentElement.setAttribute('color-scheme', stored);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === DARK ? LIGHT : DARK;
    store.setTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.setAttribute('color-scheme', next);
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
