// Чтение и запись выбранной темы в AsyncStorage (без изменений с ЛР 2, кроме
// импорта: тип ThemeMode теперь живёт в дизайн-токенах).

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ThemeMode } from '../theme/colors';

export const THEME_STORAGE_KEY = '@campus-planner/theme';

// Type guard: из хранилища может прийти что угодно — проверяем.
function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

// Возвращает сохранённую тему или null, если её ещё не выбирали.
export async function loadThemeMode(): Promise<ThemeMode | null> {
  try {
    const value = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(value) ? value : null;
  } catch {
    return null;
  }
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Не удалось сохранить — тема всё равно применена в текущем запуске.
  }
}
