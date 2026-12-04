import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { loadThemeMode, saveThemeMode } from '../storage/themeStorage';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  onPrimary: string;
  inputBackground: string;
  danger: string;
}

const PALETTES: Record<ThemeMode, ThemeColors> = {
  light: {
    background: '#F2F4F8',
    card: '#FFFFFF',
    text: '#1B1F29',
    textSecondary: '#5B6372',
    border: '#E3E6EC',
    primary: '#4F6BED',
    onPrimary: '#FFFFFF',
    inputBackground: '#F8F9FB',
    danger: '#D64545',
  },
  dark: {
    background: '#0F1218',
    card: '#1A1F2A',
    text: '#E8EBF2',
    textSecondary: '#9AA3B5',
    border: '#2A3140',
    primary: '#7088F5',
    onPrimary: '#FFFFFF',
    inputBackground: '#141922',
    danger: '#F06A6A',
  },
};

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  isLoading: boolean;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    loadThemeMode().then((savedMode) => {
      if (!isMounted) return;
      if (savedMode) setModeState(savedMode);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  function setMode(nextMode: ThemeMode) {
    setModeState(nextMode);
    void saveThemeMode(nextMode);
  }

  return (
    <ThemeContext.Provider value={{ mode, colors: PALETTES[mode], isLoading, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme должен вызываться внутри ThemeProvider');
  }
  return context;
}
