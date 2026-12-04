// Контекст задач: общее хранилище задач для всех экранов.
//
// Зачем. В ЛР 1 был один экран, и состояние задач жило прямо в App.tsx.
// Теперь задачи нужны нескольким экранам сразу: списку, деталям, редактированию,
// созданию. Передавать их через props не получится — экраны не вложены друг в
// друга, их показывает навигатор. Контекст решает это: значение кладётся «сверху»
// (Provider в app/_layout.tsx), а любой компонент ниже достаёт его хуком.
//
// Схема:
//   TasksProvider (хранит useState с задачами)
//     └─ навигатор
//          ├─ список      ─┐
//          ├─ детали       ├─ useTasksContext() → { tasks, addTask, ... }
//          └─ редактирование┘

import { createContext, ReactNode, useContext, useState } from 'react';

import { INITIAL_TASKS } from '../data/initialTasks';
import { Task, TaskFormValues } from '../types/task';

// Что лежит в контексте: сами задачи и функции, которые их меняют.
// Экраны не получают setTasks напрямую — только готовые операции.
// Так вся логика изменения задач собрана в одном файле.
interface TasksContextValue {
  tasks: Task[];
  addTask: (values: TaskFormValues) => void;
  updateTask: (id: string, values: TaskFormValues) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

// createContext создаёт «канал». Начальное значение null означает
// «провайдера над компонентом нет» — эту ошибку ловим в useTasksContext ниже.
const TasksContext = createContext<TasksContextValue | null>(null);

// Провайдер — обычный компонент. Он хранит состояние и отдаёт его всем,
// кто внутри него. children — то, что обёрнуто в <TasksProvider>...</TasksProvider>.
export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  // Те же приёмы, что в ЛР 1: не меняем массив, а создаём новый.
  function addTask(values: TaskFormValues) {
    const newTask: Task = { id: String(Date.now()), ...values, isCompleted: false };
    setTasks((prev) => [newTask, ...prev]);
  }

  // Новое в ЛР 2 — редактирование. { ...task, ...values }: берём все поля старой
  // задачи (id, isCompleted) и поверх кладём новые title, subject, priority.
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

  // value — то, что получат все useTasksContext() ниже по дереву.
  // Когда tasks меняется, провайдер перерисовывается, value становится новым,
  // и React перерисовывает все компоненты, которые читают этот контекст.
  return (
    <TasksContext.Provider value={{ tasks, addTask, updateTask, toggleTask, deleteTask }}>
      {children}
    </TasksContext.Provider>
  );
}

// Собственный хук — функция, имя которой начинается с use и которая вызывает
// другие хуки. Экраны пишут const { tasks } = useTasksContext() и не думают
// о том, как устроен контекст.
export function useTasksContext(): TasksContextValue {
  const context = useContext(TasksContext);
  // Если забыли обернуть приложение в TasksProvider, сразу получим понятную
  // ошибку, а не «cannot read property tasks of null» где-то в глубине экрана.
  if (!context) {
    throw new Error('useTasksContext должен вызываться внутри TasksProvider');
  }
  return context;
}
