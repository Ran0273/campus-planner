// Хук useTasks() — единственная точка доступа экранов к задачам (пункт 2 задания).
//
// В ЛР 2 этот хук назывался useTasksContext и лежал в файле контекста.
// Задание ЛР 3 требует хук useTasks() с понятной ошибкой вне TasksProvider.
// Экраны пишут: const { tasks, createTask } = useTasks();

import { useContext } from 'react';

import { TasksContext, TasksContextValue } from '../context/TasksContext';

export function useTasks(): TasksContextValue {
  const context = useContext(TasksContext);
  // Если забыть обернуть приложение в <TasksProvider>, ошибка сразу скажет, в чём дело.
  if (!context) {
    throw new Error('useTasks() должен вызываться внутри <TasksProvider>');
  }
  return context;
}
