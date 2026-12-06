'use client';

import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

type ThemeMode = 'light' | 'dark';
type ViewMode = 'desktop' | 'mobile';

interface UiControlsContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

const UiControlsContext = createContext<UiControlsContextValue>({
  theme: 'light',
  toggleTheme: () => {},
  viewMode: 'desktop',
  setViewMode: () => {},
});

export function useUiControls() {
  return useContext(UiControlsContext);
}

export function UiControlsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [viewMode, setViewMode] = useState<ViewMode>('desktop');

  useEffect(() => {
    const savedTheme = localStorage.getItem('ksi_theme') as ThemeMode | null;
    if (savedTheme === 'dark' || savedTheme === 'light') {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, []);

  function toggleTheme() {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('ksi_theme', next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  }

  return (
    <UiControlsContext.Provider value={{ theme, toggleTheme, viewMode, setViewMode }}>
      <div
        className={
          viewMode === 'mobile'
            ? 'mx-auto my-4 max-w-[430px] overflow-x-hidden rounded-[2rem] border-4 border-ksi-navy/20 bg-white shadow-2xl dark:border-white/20 dark:bg-ksi-deep'
            : 'min-h-screen'
        }
      >
        {children}
      </div>
    </UiControlsContext.Provider>
  );
}
