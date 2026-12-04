// Контекст темы: какая тема выбрана, её цвета и функция смены.
//
// Задание требует хранить тему «в контексте, не передавать через props через
// несколько уровней». Тема нужна почти каждому компоненту (фон, текст, карточки),
// и передавать её через props от экрана к карточке и дальше было бы утомительно.

import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { loadThemeMode, saveThemeMode } from '../storage/themeStorage';

export type ThemeMode = 'light' | 'dark';

// Набор цветов одной темы. Экраны берут цвета отсюда (colors.text, colors.card...),
// а не пишут '#FFFFFF' прямо в стилях. Поэтому смена темы — это просто выбор
// другого набора, и весь интерфейс перекрашивается сам.
export interface ThemeColors {
  background: string; // фон экранов
  card: string; // фон карточек, формы, заголовка
  text: string; // основной текст
  textSecondary: string; // второстепенный текст
  border: string; // рамки
  primary: string; // основной цвет кнопок
  onPrimary: string; // текст на кнопке основного цвета
  inputBackground: string; // фон полей ввода
  danger: string; // удаление и ошибки
}

// Две палитры. Record<ThemeMode, ThemeColors> — для каждой темы обязана быть палитра.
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
  mode: ThemeMode; // выбранная тема
  colors: ThemeColors; // цвета выбранной темы
  isLoading: boolean; // true, пока тема читается из хранилища
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // setModeState — «сырая» функция useState. Наружу отдаём свою setMode (ниже),
  // которая заодно сохраняет выбор в хранилище.
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState(true);

  // useEffect(функция, зависимости) — «выполни это ПОСЛЕ отрисовки».
  // Пустой массив зависимостей [] — выполнить один раз, при первом появлении
  // компонента (при запуске приложения). Сюда кладут то, что не относится
  // к рисованию: запросы, таймеры, чтение хранилища.
  useEffect(() => {
    // Флаг защищает от записи в состояние после того, как компонент исчез
    // (чтение асинхронное — компонент мог пропасть, пока ждали ответ).
    let isMounted = true;

    // .then(...) — «когда Promise выполнится, вызови эту функцию с результатом».
    loadThemeMode().then((savedMode) => {
      if (!isMounted) return;
      if (savedMode) setModeState(savedMode); // тему выбирали раньше — применяем
      setIsLoading(false); // в любом случае загрузка закончена
    });

    // Функция, которую возвращает эффект, — «уборка». React вызовет её,
    // когда компонент исчезнет.
    return () => {
      isMounted = false;
    };
  }, []);

  function setMode(nextMode: ThemeMode) {
    setModeState(nextMode); // применяем сразу
    // Сохраняем, чтобы выбор пережил перезапуск. void — «результат Promise нам
    // не нужен, ждать не будем»: интерфейс не должен ждать записи на диск.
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
