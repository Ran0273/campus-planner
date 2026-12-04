// Подписи и варианты выбора для значений из типов.
//
// В ЛР 2 подписи приоритетов жили в TaskCard и экспортировались оттуда в экран
// деталей; варианты приоритета — в TaskForm; варианты фильтра — на экране списка.
// Теперь всё в одном файле констант.
//
// Record<Тип, string> гарантирует, что подпись есть для каждого значения:
// забыть одно TypeScript не даст.

import { TaskPriority, TaskSortMode, TaskStatus, TaskStatusFilter } from '../types/task';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  active: 'Активна',
  completed: 'Выполнена',
};

// Варианты для ChipGroup (выбор приоритета в форме).
export const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: PRIORITY_LABELS.low },
  { value: 'medium', label: PRIORITY_LABELS.medium },
  { value: 'high', label: PRIORITY_LABELS.high },
];

// Фильтр по статусу на экране списка.
export const STATUS_FILTER_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
];

// Сортировка на экране списка (новое в ЛР 3).
export const SORT_OPTIONS: { value: TaskSortMode; label: string }[] = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'priority', label: 'По приоритету' },
];
