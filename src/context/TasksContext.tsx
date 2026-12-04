import { createContext, ReactNode, useContext, useState } from 'react';

import { INITIAL_TASKS } from '../data/initialTasks';
import { Task, TaskFormValues } from '../types/task';

interface TasksContextValue {
  tasks: Task[];
  addTask: (values: TaskFormValues) => void;
  updateTask: (id: string, values: TaskFormValues) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  function addTask(values: TaskFormValues) {
    const newTask: Task = { id: String(Date.now()), ...values, isCompleted: false };
    setTasks((prev) => [newTask, ...prev]);
  }

  function updateTask(id: string, values: TaskFormValues) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...values } : task)));
  }

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, isCompleted: !task.isCompleted } : task)),
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return (
    <TasksContext.Provider value={{ tasks, addTask, updateTask, toggleTask, deleteTask }}>
      {children}
    </TasksContext.Provider>
  );
}

export function useTasksContext(): TasksContextValue {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasksContext должен вызываться внутри TasksProvider');
  }
  return context;
}
