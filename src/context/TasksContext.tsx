import { createContext, ReactNode, useCallback, useState } from 'react';

import { TaskSortMode, TaskStatusFilter } from '../types/task';

export interface TasksUiContextValue {
  statusFilter: TaskStatusFilter;
  setStatusFilter: (filter: TaskStatusFilter) => void;
  sortMode: TaskSortMode;
  setSortMode: (mode: TaskSortMode) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  lastCreatedId: string | null;
  markCreated: (id: string) => void;
  clearLastCreatedId: () => void;
}

export const TasksContext = createContext<TasksUiContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [sortMode, setSortMode] = useState<TaskSortMode>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);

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
