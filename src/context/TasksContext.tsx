// Контекст задач — с ЛР 7 только UI-состояние списка (пункт 6 задания).
//
// В ЛР 3–6 здесь жили массив задач и CRUD (createTask, updateTask, removeTask...).
// С ЛР 7 задачи хранятся на сервере, а их копия — в кэше TanStack Query. Если бы
// контекст тоже держал массив, появилось бы два источника правды, которые
// расходятся (обязательное требование 9 запрещает это). Поэтому здесь осталось
// только то, что сервер не хранит: выбранный фильтр, сортировка, строка поиска и
// id только что созданной задачи для подсветки.
// (Версия с массивом и CRUD — теги lab-03m … lab-06m.)
//
// Почему не локальное состояние экрана: фильтр и поиск переживают переход в
// детали и обратно, а подсветку новой задачи ставит мутация создания на другом экране.

import { createContext, ReactNode, useCallback, useState } from 'react';

import { TaskSortMode, TaskStatusFilter } from '../types/task';

export interface TasksUiContextValue {
  statusFilter: TaskStatusFilter;
  setStatusFilter: (filter: TaskStatusFilter) => void;
  sortMode: TaskSortMode;
  setSortMode: (mode: TaskSortMode) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  // ЛР 4: id только что созданной задачи (null — подсвечивать нечего).
  // markCreated вызывает мутация создания, когда сервер вернул задачу с id.
  lastCreatedId: string | null;
  markCreated: (id: string) => void;
  clearLastCreatedId: () => void;
}

// null по умолчанию: так хук useTasksUi() поймёт, что его вызвали вне провайдера.
export const TasksContext = createContext<TasksUiContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [sortMode, setSortMode] = useState<TaskSortMode>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);

  // useCallback возвращает одну и ту же функцию между перерисовками.
  // Карточка указывает clearLastCreatedId в зависимостях useEffect; новая функция
  // на каждом рендере перезапускала бы эффект подсветки.
  const markCreated = useCallback((id: string) => setLastCreatedId(id), []);
  const clearLastCreatedId = useCallback(() => setLastCreatedId(null), []);

  const value: TasksUiContextValue = {
    statusFilter,
    setStatusFilter,
    sortMode,
    setSortMode,
    searchQuery,
    setSearchQuery,
    lastCreatedId,
    markCreated,
    clearLastCreatedId,
  };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}
