// Хук доступа к UI-состоянию списка (ЛР 7): фильтр, сортировка, поиск, подсветка новой задачи.
//
// В ЛР 3–6 на этом месте был useTasks() — массив задач и CRUD. В ЛР 7 сами задачи
// берутся из хуков TanStack Query (src/features/tasks), а этот хук отдаёт только
// настройки отображения.

import { useContext } from 'react';

import { TasksContext, TasksUiContextValue } from '../context/TasksContext';

export function useTasksUi(): TasksUiContextValue {
  const context = useContext(TasksContext);
  // Если забыть обернуть приложение в <TasksProvider>, ошибка сразу скажет, в чём дело.
  if (!context) {
    throw new Error('useTasksUi() должен вызываться внутри <TasksProvider>');
  }
  return context;
}
