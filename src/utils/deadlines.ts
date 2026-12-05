// Собственная функция ЛР 8: «Дедлайны» — активные задачи, сгруппированные по сроку.
//
// Здесь только чистые функции (как в utils/task.ts): получили задачи и «сегодня» —
// вернули группы. Экран app/(app)/deadlines.tsx их вызывает и показывает.
// Группы: Просрочено → Сегодня → Завтра → Ближайшие 7 дней → Позже.
// Выполненные задачи и задачи без срока в группы не попадают.

import { Task } from '../types/task';
import { isValidDateKey } from './date';
import { sortByPriority } from './task';

export type DeadlineGroupKey = 'overdue' | 'today' | 'tomorrow' | 'week' | 'later';

// Задача, у которой срок точно есть. Task & { dueDate: string } — «пересечение типов»:
// все поля Task, но dueDate уже не string | null, а только string.
export type DeadlineTask = Task & { dueDate: string };

// Одна группа на экране. Поля title и data — именно такие ждёт SectionList.
export interface DeadlineSection {
  key: DeadlineGroupKey;
  title: string;
  data: DeadlineTask[];
}

// Порядок групп на экране — от самых срочных.
const GROUP_ORDER: DeadlineGroupKey[] = ['overdue', 'today', 'tomorrow', 'week', 'later'];

export const DEADLINE_GROUP_TITLES: Record<DeadlineGroupKey, string> = {
  overdue: 'Просрочено',
  today: 'Сегодня',
  tomorrow: 'Завтра',
  week: 'Ближайшие 7 дней',
  later: 'Позже',
};

const DAY_MS = 24 * 60 * 60 * 1000; // миллисекунд в сутках

// Type guard: true — задача активна и у неё корректный срок. После filter(hasDeadline)
// TypeScript знает, что в массиве DeadlineTask, и dueDate можно не проверять на null.
export function hasDeadline(task: Task): task is DeadlineTask {
  return task.status === 'active' && task.dueDate !== null && isValidDateKey(task.dueDate);
}

// Сколько календарных дней от сегодня до срока: 0 — сегодня, 1 — завтра, -2 — позавчера.
// Обе даты берём на полночь по местному времени, чтобы часы не влияли на результат.
// Math.round — страховка от перевода часов: такие сутки длятся 23 или 25 часов.
export function daysUntil(dateKey: string, today: Date = new Date()): number {
  const [year, month, day] = dateKey.split('-').map(Number);
  const due = new Date(year, month - 1, day);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((due.getTime() - start.getTime()) / DAY_MS);
}

// Число дней → группа.
export function getDeadlineGroup(days: number): DeadlineGroupKey {
  if (days < 0) return 'overdue';
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days <= 7) return 'week';
  return 'later';
}

// 1 день, 2 дня, 5 дней, 11 дней, 21 день — русское склонение по последним цифрам.
// % — остаток от деления: 21 % 10 = 1, 112 % 100 = 12.
export function formatDays(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} день`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} дня`;
  return `${count} дней`;
}

// Подпись срока в строке задачи: «просрочено на 2 дня», «сегодня», «через 5 дней».
export function describeDeadline(days: number): string {
  if (days < 0) return `просрочено на ${formatDays(-days)}`;
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  return `через ${formatDays(days)}`;
}

// Главная функция: задачи → группы для SectionList. Пустые группы не возвращаются.
// Внутри группы: раньше срок — выше; при одном сроке — выше приоритет.
// Приём: сначала sortByPriority, потом сортировка по сроку. sort в JavaScript
// «стабильный» — при равных сроках сохраняет прежний порядок, то есть по приоритету.
export function groupTasksByDeadline(tasks: Task[], today: Date = new Date()): DeadlineSection[] {
  const sorted = sortByPriority(tasks.filter(hasDeadline)).sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate),
  );
  return GROUP_ORDER.map((key) => ({
    key,
    title: DEADLINE_GROUP_TITLES[key],
    data: sorted.filter((task) => getDeadlineGroup(daysUntil(task.dueDate, today)) === key),
  })).filter((section) => section.data.length > 0);
}

// Сколько задач в каждой группе — для плашки на экране списка.
export function countByDeadlineGroup(tasks: Task[], today: Date = new Date()): Record<DeadlineGroupKey, number> {
  const counts: Record<DeadlineGroupKey, number> = { overdue: 0, today: 0, tomorrow: 0, week: 0, later: 0 };
  for (const task of tasks.filter(hasDeadline)) {
    counts[getDeadlineGroup(daysUntil(task.dueDate, today))] += 1;
  }
  return counts;
}

// Активные задачи без срока: экран дедлайнов подсказывает, что они есть.
export function countActiveWithoutDeadline(tasks: Task[]): number {
  return tasks.filter((task) => task.status === 'active' && !task.dueDate).length;
}
