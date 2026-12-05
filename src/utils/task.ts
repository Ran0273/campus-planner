// Чистая бизнес-логика над задачами (пункт 5 задания).
//
// Функции не обращаются к React-состоянию и UI: получают данные — возвращают
// результат. Исходный массив никогда не изменяется.
//
// Что сюда переехало из экранов и компонентов ЛР 1–2:
// - подсчёт выполненных (был прямо в app/index.tsx)    → countTasks
// - фильтрация по статусу (была там же)                → filterByStatus
// - проверка полей формы (была в TaskForm.handleSubmit) → validateTaskForm
// - создание id (было Date.now() в контексте)           → createTaskId (с ЛР 7 id выдаёт сервер, функция удалена)
// Новое: сортировка, поиск, просрочка, преобразования форма ↔ задача.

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

// Подсчёт активных и завершённых задач.
export function countTasks(tasks: Task[]): TaskCounts {
  const completed = tasks.filter((task) => task.status === 'completed').length;
  return { total: tasks.length, active: tasks.length - completed, completed };
}

// Чем меньше вес, тем выше задача в списке.
const PRIORITY_WEIGHT: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

// Функция сравнения для sort: отрицательное число — a раньше b, положительное — позже.
// ISO-строки дат можно сравнивать как текст: '2026-11-07...' > '2026-11-06...'.
// b перед a — значит, по убыванию: новые выше.
function byNewest(a: Task, b: Task): number {
  return b.createdAt.localeCompare(a.createdAt);
}

// Сортировка по приоритету: сначала высокий; при равном приоритете — более новые выше.
// [...tasks] — копия массива: sort меняет массив на месте, а исходный трогать нельзя.
// a - b || byNewest(a, b): если разница весов 0 (равный приоритет), 0 — «ложь»,
// и || берёт второе сравнение.
// ЛР 8: <T extends Task> — generic: «любой тип, у которого есть все поля Task».
// Функция возвращает тот же тип, что получила. Экрану дедлайнов это важно:
// он передаёт DeadlineTask (срок точно есть) и получает обратно DeadlineTask, а не Task.
export function sortByPriority<T extends Task>(tasks: T[]): T[] {
  return [...tasks].sort(
    (a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] || byNewest(a, b),
  );
}

export function sortTasks(tasks: Task[], mode: TaskSortMode): Task[] {
  return mode === 'priority' ? sortByPriority(tasks) : [...tasks].sort(byNewest);
}

// Фильтрация по статусу.
export function filterByStatus(tasks: Task[], filter: TaskStatusFilter): Task[] {
  if (filter === 'all') return tasks;
  return tasks.filter((task) => task.status === filter);
}

// Поиск по названию или предмету без учёта регистра (доп. задание ЛР 3).
// Задание требует именно отдельную чистую функцию filterTasks, а не код в JSX.
export function filterTasks(tasks: Task[], query: string): Task[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return tasks; // пустой запрос — показываем всё
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(normalized) ||
      task.subject.toLowerCase().includes(normalized),
  );
}

// Всё, что нужно списку, одной функцией: статус → поиск → сортировка.
// Экран списка вызывает только её и не знает порядка шагов.
export function selectVisibleTasks(
  tasks: Task[],
  options: { status: TaskStatusFilter; query: string; sort: TaskSortMode },
): Task[] {
  return sortTasks(filterTasks(filterByStatus(tasks, options.status), options.query), options.sort);
}

// Просрочена ли задача: срок указан, он раньше сегодняшнего дня, а задача ещё активна.
// Строки ГГГГ-ММ-ДД сравниваются как обычные строки — порядок совпадает с порядком дат.
// Pick<Task, 'dueDate' | 'status'> — функции нужны только эти два поля.
// today = new Date() — значение по умолчанию; в тестах можно передать любую «сегодняшнюю» дату.
export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>, today: Date = new Date()): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  return task.dueDate < toDateKey(today);
}

// Ограничить число диапазоном [min, max] (ЛР 4).
// Math.max поднимает слишком маленькое до min, Math.min опускает слишком большое до max.
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Доля выполненных задач от 0 до 1 для блока «Прогресс» (ЛР 4, пункт 4):
// completedCount / totalCount. Задач нет — прогресс 0, а не деление на ноль (NaN).
// clamp — страховка, чтобы полоса никогда не стала шире дорожки.
export function getCompletionRatio(counts: TaskCounts): number {
  if (counts.total === 0) return 0;
  return clamp(counts.completed / counts.total, 0, 1);
}

// active → completed, completed → active.
export function getNextStatus(status: TaskStatus): TaskStatus {
  return status === 'active' ? 'completed' : 'active';
}

// Проверка формы. Возвращает объект ошибок; пустой объект — ошибок нет.
// В ЛР 1–2 те же проверки были внутри TaskForm. Теперь форма вызывает эту функцию.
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

// Есть ли хоть одна ошибка. Object.values — массив значений объекта;
// some(Boolean) — есть ли среди них хоть одно «истинное» (непустая строка).
export function hasErrors(errors: TaskFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}

// Значения формы → данные для создания/изменения задачи.
// Пустой срок '' превращается в null — «срока нет». ЛР 7: так понимает сервер;
// пустую строку он не примет, а undefined в PATCH значил бы «не менять срок».
export function formValuesToInput(values: TaskFormValues): CreateTaskInput {
  const dueDate = values.dueDate.trim();
  return {
    title: values.title.trim(),
    subject: values.subject.trim(),
    priority: values.priority,
    dueDate: dueDate || null,
  };
}

// ЛР 7: удалённая задача → тело POST /tasks. Сервер не умеет восстанавливать
// удалённое, поэтому «Отменить» создаёт задачу заново с теми же данными.
export function taskToCreateInput(task: Task): CreateTaskInput {
  return {
    title: task.title,
    subject: task.subject,
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate,
  };
}

// Задача → начальные значения формы редактирования (обратное преобразование).
export function taskToFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    subject: task.subject,
    priority: task.priority,
    dueDate: task.dueDate ?? '',
  };
}
