// Типы предметной области. Здесь только описание данных — никакой логики и React.
//
// Что изменилось в ЛР 3 (пункт 1 задания — «уточните модель данных»):
// - isCompleted: boolean → status: 'active' | 'completed'. Union-тип читается
//   понятнее и расширяется: можно добавить, например, 'archived', не ломая логику;
// - новые поля createdAt (когда создана) и dueDate (необязательный срок);
// - отдельные типы для создания и изменения задачи;
// - типы фильтра, сортировки и статистики, чтобы не писать их «на месте».

// Union-типы: переменная может принять только одно из перечисленных значений.
export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string; // ISO-строка, например 2026-11-07T10:00:00.000Z
  dueDate?: string; // ? — поле может отсутствовать; срок в формате ГГГГ-ММ-ДД
}

// Данные для создания: всё, кроме полей, которые назначает само приложение.
// Omit «вычитает» поля из типа Task. Итог: { title; subject; priority; dueDate? }.
export type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'status'>;

// Данные для изменения: любые поля создания + статус.
// Partial<T> делает ВСЕ поля T необязательными — можно передать только то, что меняется.
// & (пересечение) — «и то, и другое»: объединяет два типа в один.
export type UpdateTaskInput = Partial<CreateTaskInput> & {
  status?: TaskStatus;
};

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
