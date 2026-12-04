// Контекст темы: какая тема выбрана, её цвета и функция смены.
//
// Что изменилось с ЛР 2: палитры и тип ThemeMode переехали в дизайн-токены
// (src/theme/colors.ts). Контекст больше не знает ни одного цвета — он только
// выбирает набор: palettes[mode].

import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { loadThemeMode, saveThemeMode } from '../storage/themeStorage';
import { palettes, ThemeColors, ThemeMode } from '../theme/colors';

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors; // набор дизайн-токенов текущей темы
  isLoading: boolean; // true, пока тема читается из AsyncStorage
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState(true);

  // При запуске один раз читаем сохранённую тему (как в ЛР 2).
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

  // Тема не меняет цвета по одному — она выбирает готовый набор токенов.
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
