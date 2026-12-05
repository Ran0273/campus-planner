import { Task } from '../types/task';
import { isValidDateKey } from './date';
import { sortByPriority } from './task';

export type DeadlineGroupKey = 'overdue' | 'today' | 'tomorrow' | 'week' | 'later';

export type DeadlineTask = Task & { dueDate: string };

export interface DeadlineSection {
  key: DeadlineGroupKey;
  title: string;
  data: DeadlineTask[];
}

const GROUP_ORDER: DeadlineGroupKey[] = ['overdue', 'today', 'tomorrow', 'week', 'later'];

export const DEADLINE_GROUP_TITLES: Record<DeadlineGroupKey, string> = {
  overdue: 'Просрочено',
  today: 'Сегодня',
  tomorrow: 'Завтра',
  week: 'Ближайшие 7 дней',
  later: 'Позже',
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function hasDeadline(task: Task): task is DeadlineTask {
  return task.status === 'active' && task.dueDate !== null && isValidDateKey(task.dueDate);
}

export function daysUntil(dateKey: string, today: Date = new Date()): number {
  const [year, month, day] = dateKey.split('-').map(Number);
  const due = new Date(year, month - 1, day);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((due.getTime() - start.getTime()) / DAY_MS);
}

export function getDeadlineGroup(days: number): DeadlineGroupKey {
  if (days < 0) return 'overdue';
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days <= 7) return 'week';
  return 'later';
}

export function formatDays(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} день`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} дня`;
  return `${count} дней`;
}

export function describeDeadline(days: number): string {
  if (days < 0) return `просрочено на ${formatDays(-days)}`;
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  return `через ${formatDays(days)}`;
}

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

export function countByDeadlineGroup(tasks: Task[], today: Date = new Date()): Record<DeadlineGroupKey, number> {
  const counts: Record<DeadlineGroupKey, number> = { overdue: 0, today: 0, tomorrow: 0, week: 0, later: 0 };
  for (const task of tasks.filter(hasDeadline)) {
    counts[getDeadlineGroup(daysUntil(task.dueDate, today))] += 1;
  }
  return counts;
}

export function countActiveWithoutDeadline(tasks: Task[]): number {
  return tasks.filter((task) => task.status === 'active' && !task.dueDate).length;
}
