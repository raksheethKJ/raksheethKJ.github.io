import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

function readSavedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === 'light' || value === 'dark') {
      return value;
    }
  } catch {
    return null;
  }
  return null;
}

function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage may be unavailable in restricted browsing contexts.
  }
}

function applyThemeToDocument(theme: Theme): void {
  const root = document.documentElement;
  const isDark = theme === 'dark';
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = theme;
}

function getInitialTheme(): Theme {
  if (typeof document === 'undefined') {
    return 'light';
  }
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  const setTheme = useCallback((next: Theme) => {
    applyThemeToDocument(next);
    saveTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      applyThemeToDocument(next);
      saveTheme(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const syncFromDom = () => {
      const next: Theme = document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light';
      setThemeState((current) => (current === next ? current : next));
    };

    const observer = new MutationObserver(syncFromDom);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    if (!window.matchMedia) {
      return () => {
        observer.disconnect();
      };
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (readSavedTheme() !== null) {
        return;
      }
      const next: Theme = event.matches ? 'dark' : 'light';
      applyThemeToDocument(next);
      setThemeState(next);
    };

    media.addEventListener('change', handleChange);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', handleChange);
    };
  }, []);

  return { theme, setTheme, toggleTheme };
}
