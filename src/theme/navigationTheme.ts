import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';

import { ThemeColors, ThemeMode } from './colors';

export function createNavigationTheme(mode: ThemeMode, colors: ThemeColors): Theme {
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
    },
  };
}
