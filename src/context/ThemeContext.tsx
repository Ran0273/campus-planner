import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { loadThemeMode, saveThemeMode } from '../storage/themeStorage';
import { palettes, ThemeColors, ThemeMode } from '../theme/colors';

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

  const value: ThemeContextValue = { mode, colors: palettes[mode], isLoading, setMode };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme() должен вызываться внутри <ThemeProvider>');
  }
  return context;
}
