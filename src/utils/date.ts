// Чистые функции для работы с датами в формате ГГГГ-ММ-ДД («ключ даты»).
//
// Чистая функция: результат зависит только от аргументов, и она ничего не меняет
// снаружи (нет React, состояния, хранилища). Такие функции легко проверить:
// дал вход — сравнил выход. Это подготовка к тестам (пункт 5 задания).

// Регулярное выражение: ровно 4 цифры, дефис, 2 цифры, дефис, 2 цифры.
// ^ и $ — начало и конец строки, \d — цифра, {4} — четыре раза.
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

// 7 → '07'
function pad(value: number): string {
  return String(value).padStart(2, '0');
}

// Date → '2026-11-07' по локальному времени устройства.
// getMonth() считает месяцы с нуля (январь = 0), поэтому + 1.
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Дата + N дней. Создаём копию, чтобы не изменить переданный объект.
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Проверяет и формат, и существование даты: '2026-02-31' — некорректна.
// Приём: собираем Date из частей. Для 31 февраля JavaScript «перескочит»
// на 3 марта, и проверка «месяц совпал?» не пройдёт.
export function isValidDateKey(value: string): boolean {
  if (!DATE_KEY_PATTERN.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number); // '2026-11-07' → [2026, 11, 7]
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

// '2026-11-20' → '20 ноября 2026'
export function formatDateKey(value: string): string {
  if (!isValidDateKey(value)) return value;
  const [year, month, day] = value.split('-').map(Number);
  return `${day} ${MONTHS_GENITIVE[month - 1]} ${year}`;
}

// ISO-время → '7 ноября 2026, 14:05'
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso; // строка не распозналась как дата
  return `${formatDateKey(toDateKey(date))}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
