// Типы предметной области. Здесь только описание данных — никакой логики и React.
//
// Что изменилось в ЛР 3 (пункт 1 задания — «уточните модель данных»):
// - isCompleted: boolean → status: 'active' | 'completed'. Union-тип читается
//   понятнее и расширяется: можно добавить, например, 'archived', не ломая логику;
// - новые поля createdAt (когда создана) и dueDate (необязательный срок);
// - отдельные типы для создания и изменения задачи;
// - типы фильтра, сортировки и статистики, чтобы не писать их «на месте».
//
// ЛР 7: задачи приходят с сервера, поэтому модель точно совпадает с JSON учебного
// API (API.md, раздел 3): dueDate всегда есть (string | null), добавился updatedAt,
// появились типы ответов сервера и параметров списка.

// Union-типы: переменная может принять только одно из перечисленных значений.
export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  // ЛР 7: в ответе сервера поле есть всегда. null — «срока нет» (было dueDate?: string).
  dueDate: string | null; // 'ГГГГ-ММ-ДД' или null
  createdAt: string; // ISO-строка в UTC, например 2026-11-07T10:00:00.000Z; ставит сервер
  updatedAt: string; // ЛР 7: время последнего изменения; ставит сервер
}

// Тело POST /tasks — точный тип из API.md. Прежний Omit<Task, 'id' | 'createdAt' | 'status'>
// после появления updatedAt требовал бы лишнее служебное поле, поэтому описан явно.
// status? и dueDate? — необязательные: сервер подставит 'active' и null.
export interface CreateTaskInput {
  title: string;
  subject: string;
  priority: TaskPriority;
  status?: TaskStatus;
  dueDate?: string | null;
}

// Тело PATCH /tasks/:id: любое подмножество полей создания.
// Partial<T> делает ВСЕ поля T необязательными — передаём только то, что меняется.
export type UpdateTaskInput = Partial<CreateTaskInput>;

// ЛР 7, доп. задание: параметры GET /tasks (?status=active&q=...).
export interface TaskListParams {
  status?: TaskStatus;
  q?: string;
}

// Ответы сервера: список лежит в items, одна задача — в item (а не в корне ответа).
export interface TaskListResponse {
  items: Task[];
}

export interface TaskResponse {
  item: Task;
}

// Значения формы. Pick «выбирает» нужные поля из Task (противоположность Omit).
// Срок в форме — всегда строка (у поля ввода не бывает «нет значения»):
// пустая строка означает «без срока».
export type TaskFormValues = Pick<Task, 'title' | 'subject' | 'priority'> & {
  dueDate: string;
};

// Ошибки формы: для каждого поля формы — необязательный текст ошибки.
// keyof TaskFormValues = 'title' | 'subject' | 'priority' | 'dueDate';
// Record<ключи, string> — объект с этими ключами; Partial — все необязательные.
export type TaskFormErrors = Partial<Record<keyof TaskFormValues, string>>;

// Настройки отображения списка.
// 'all' | TaskStatus = 'all' | 'active' | 'completed' — фильтр строится из статуса,
// поэтому новый статус автоматически станет вариантом фильтра.
export type TaskStatusFilter = 'all' | TaskStatus;
export type TaskSortMode = 'newest' | 'priority';

// Результат подсчёта задач (utils/task.ts → countTasks).
export interface TaskCounts {
  total: number;
  active: number;
  completed: number;
}
