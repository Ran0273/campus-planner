import { useContext } from 'react';

import { TasksContext, TasksUiContextValue } from '../context/TasksContext';

export function useTasksUi(): TasksUiContextValue {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasksUi() должен вызываться внутри <TasksProvider>');
  }
  return context;
}
