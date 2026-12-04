// Тема для навигатора (цвет заголовков, фон между экранами), собранная из наших цветов.
//
// ЛР 6: раньше этот код был прямо в app/_layout.tsx. Теперь стеков два (корневой
// и стек раздела (app)), и layout стал сложнее — вынесли в отдельную функцию.

import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';

import { ThemeColors, ThemeMode } from './colors';

export function createNavigationTheme(mode: ThemeMode, colors: ThemeColors): Theme {
  // Берём стандартную светлую или тёмную тему и подменяем цвета на наши.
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
