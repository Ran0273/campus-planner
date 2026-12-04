// Чтение и запись выбранной темы в AsyncStorage.
//
// AsyncStorage — простое хранилище «ключ → строка» на устройстве. Данные
// переживают перезапуск приложения. Все операции асинхронные: они возвращают
// Promise (обещание результата), а не сам результат, потому что обращение
// к памяти устройства занимает время и не должно блокировать интерфейс.
//
// Код хранилища вынесен из контекста в отдельный файл: контекст решает,
// КОГДА читать и писать, а этот файл — КАК именно.

import AsyncStorage from '@react-native-async-storage/async-storage';

// import type — импортируем только тип, в сборку этот импорт не попадёт.
import type { ThemeMode } from '../context/ThemeContext';

// Ключ, под которым лежит тема. Префикс с именем приложения — чтобы ключи
// разных частей приложения не пересеклись.
export const THEME_STORAGE_KEY = '@campus-planner/theme';

// Type guard (охранник типа): возвращает true/false, а запись
// «value is ThemeMode» сообщает TypeScript: если true — значит, это ThemeMode.
// Нужен, потому что из хранилища может прийти что угодно (null, старый формат).
function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

// async-функция всегда возвращает Promise. Внутри можно писать await —
// «дождаться результата», и код читается сверху вниз, как обычный.
// Возвращает сохранённую тему или null, если её ещё не выбирали.
export async function loadThemeMode(): Promise<ThemeMode | null> {
  try {
    const value = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(value) ? value : null;
  } catch {
    // Хранилище недоступно — работаем с темой по умолчанию.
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
