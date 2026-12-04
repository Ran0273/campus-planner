import { createContext, ReactNode, useCallback, useState } from 'react';

import { INITIAL_TASKS } from '../data/initialTasks';
import { CreateTaskInput, Task, UpdateTaskInput } from '../types/task';
import { createTaskId, getNextStatus } from '../utils/task';

export interface TasksContextValue {
  tasks: Task[];
  createTask: (input: CreateTaskInput) => Task;
  updateTask: (id: string, input: UpdateTaskInput) => void;
  removeTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  getTaskById: (id: string) => Task | undefined;
  restoreTask: (task: Task) => void;
  lastCreatedId: string | null;
  clearLastCreatedId: () => void;
}

export const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);

  function createTask(input: CreateTaskInput): Task {
    const task: Task = {
      ...input,
      id: createTaskId(),
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [task, ...prev]);
    setLastCreatedId(task.id);
    return task;
  }

  const clearLastCreatedId = useCallback(() => setLastCreatedId(null), []);

  function updateTask(id: string, input: UpdateTaskInput) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...input } : task)));
  }

  function removeTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function toggleTaskStatus(id: string) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: getNextStatus(task.status) } : task)),
    );
  }

  function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
  }

  function restoreTask(task: Task) {
    setTasks((prev) => (prev.some((item) => item.id === task.id) ? prev : [task, ...prev]));
  }

  const value: TasksContextValue = {
    tasks,
    createTask,
    updateTask,
    removeTask,
    toggleTaskStatus,
    getTaskById,
    restoreTask,
    lastCreatedId,
    clearLastCreatedId,
  };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}
