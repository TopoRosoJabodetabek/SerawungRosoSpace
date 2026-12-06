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
      <div className="relative min-h-screen overflow-x-hidden">
        {/* Ambient Gradient Mesh & Floating Shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="animate-float-slow absolute -left-24 -top-24 h-96 w-96 rounded-full bg-ksi-royal/15 blur-3xl dark:bg-ksi-royal/25" />
          <div
            className="animate-float-slow absolute -right-24 top-1/4 h-[28rem] w-[28rem] rounded-full bg-ksi-gold/15 blur-3xl dark:bg-ksi-gold/10"
            style={{ animationDelay: '2.5s' }}
          />
          <div
            className="animate-float-slow absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-ksi-horizon/15 blur-3xl dark:bg-ksi-navy/40"
            style={{ animationDelay: '4s' }}
          />
        </div>

        <div
          className={
            viewMode === 'mobile'
              ? 'mx-auto my-4 max-w-[430px] overflow-x-hidden rounded-[2rem] border-4 border-ksi-navy/25 bg-ksi-ambient shadow-2xl dark:border-white/20 dark:bg-ksi-midnight'
              : 'min-h-screen'
          }
        >
          {children}
        </div>
      </div>
    </UiControlsContext.Provider>
  );
}
