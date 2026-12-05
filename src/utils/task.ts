import {
  Task,
  TaskCounts,
  TaskFormErrors,
  TaskFormValues,
  TaskPriority,
  TaskSortMode,
  TaskStatus,
  TaskStatusFilter,
  CreateTaskInput,
} from '../types/task';
import { isValidDateKey, toDateKey } from './date';

export function countTasks(tasks: Task[]): TaskCounts {
  const completed = tasks.filter((task) => task.status === 'completed').length;
  return { total: tasks.length, active: tasks.length - completed, completed };
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

function byNewest(a: Task, b: Task): number {
  return b.createdAt.localeCompare(a.createdAt);
}

export function sortByPriority<T extends Task>(tasks: T[]): T[] {
  return [...tasks].sort(
    (a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] || byNewest(a, b),
  );
}

export function sortTasks(tasks: Task[], mode: TaskSortMode): Task[] {
  return mode === 'priority' ? sortByPriority(tasks) : [...tasks].sort(byNewest);
}

export function filterByStatus(tasks: Task[], filter: TaskStatusFilter): Task[] {
  if (filter === 'all') return tasks;
  return tasks.filter((task) => task.status === filter);
}

export function filterTasks(tasks: Task[], query: string): Task[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return tasks;
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(normalized) ||
      task.subject.toLowerCase().includes(normalized),
  );
}

export function selectVisibleTasks(
  tasks: Task[],
  options: { status: TaskStatusFilter; query: string; sort: TaskSortMode },
): Task[] {
  return sortTasks(filterTasks(filterByStatus(tasks, options.status), options.query), options.sort);
}

export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>, today: Date = new Date()): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  return task.dueDate < toDateKey(today);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function getCompletionRatio(counts: TaskCounts): number {
  if (counts.total === 0) return 0;
  return clamp(counts.completed / counts.total, 0, 1);
}

export function getNextStatus(status: TaskStatus): TaskStatus {
  return status === 'active' ? 'completed' : 'active';
}

export function validateTaskForm(values: TaskFormValues): TaskFormErrors {
  const errors: TaskFormErrors = {};
  if (!values.title.trim()) errors.title = 'Введите название задачи';
  if (!values.subject.trim()) errors.subject = 'Введите предмет';
  const dueDate = values.dueDate.trim();
  if (dueDate && !isValidDateKey(dueDate)) {
    errors.dueDate = 'Дата в формате ГГГГ-ММ-ДД, например 2026-12-01';
  }
  return errors;
}

export function hasErrors(errors: TaskFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function formValuesToInput(values: TaskFormValues): CreateTaskInput {
  const dueDate = values.dueDate.trim();
  return {
    title: values.title.trim(),
    subject: values.subject.trim(),
    priority: values.priority,
    dueDate: dueDate || null,
  };
}

export function taskToCreateInput(task: Task): CreateTaskInput {
  return {
    title: task.title,
    subject: task.subject,
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate,
  };
}

export function taskToFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    subject: task.subject,
    priority: task.priority,
    dueDate: task.dueDate ?? '',
  };
}
