// Дизайн-токены цветов (пункт 4 задания).
//
// Токен — именованное значение дизайна: не '#1B1F29', а colors.text.
// Экраны и компоненты не пишут цвета вручную, а берут их из набора текущей темы.
//
// В ЛР 2 палитры лежали внутри ThemeContext.tsx, а цвета приоритетов — в TaskCard
// (одинаковые для обеих тем). Теперь все цвета в одном файле, а у тёмной темы
// свои, более светлые цвета приоритетов — так они читаются на тёмном фоне.

export type ThemeMode = 'light' | 'dark';

// Список токенов. Обе палитры обязаны задать каждый из них (иначе ошибка типов).
export interface ThemeColors {
  background: string; // фон экрана
  card: string; // фон карточек, заголовков, форм
  cardMuted: string; // приглушённый фон (выполненная задача, поля ввода)
  text: string; // основной текст
  textSecondary: string; // второстепенный текст
  border: string;
  primary: string; // акцентный цвет (кнопки, выбранные элементы)
  onPrimary: string; // текст поверх primary
  danger: string; // удаление, ошибки, просрочка
  success: string;
  warning: string;
  priorityLow: string;
  priorityMedium: string;
  priorityHigh: string;
}

export const lightColors: ThemeColors = {
  background: '#F2F4F8',
  card: '#FFFFFF',
  cardMuted: '#F6F7FA',
  text: '#1B1F29',
  textSecondary: '#5B6372',
  border: '#E3E6EC',
  primary: '#4F6BED',
  onPrimary: '#FFFFFF',
  danger: '#D64545',
  success: '#2E9D5B',
  warning: '#D98E04',
  priorityLow: '#2E9D5B',
  priorityMedium: '#D98E04',
  priorityHigh: '#D64545',
};

export const darkColors: ThemeColors = {
  background: '#0F1218',
  card: '#1A1F2A',
  cardMuted: '#151A23',
  text: '#E8EBF2',
  textSecondary: '#9AA3B5',
  border: '#2A3140',
  primary: '#7088F5',
  onPrimary: '#FFFFFF',
  danger: '#F06A6A',
  success: '#4CC283',
  warning: '#F0B13A',
  priorityLow: '#4CC283',
  priorityMedium: '#F0B13A',
  priorityHigh: '#F06A6A',
};

// Тема выбирает один из наборов — и всё приложение перекрашивается.
// Требование ЛР 3: «тема выбирает набор цветов, а не меняет десятки значений на экранах».
export const palettes: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};
