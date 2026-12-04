// Контекст задач: хранит массив задач и операции над ним (пункт 2 задания).
//
// Что изменилось с ЛР 2:
// - операции переименованы по заданию: createTask, removeTask, toggleTaskStatus;
//   добавлена getTaskById — экраны больше не ищут задачу сами через tasks.find;
// - updateTask принимает UpdateTaskInput: можно передать только меняющиеся поля;
// - хук доступа вынесен в отдельный файл src/hooks/useTasks.ts (как в целевой
//   структуре задания), поэтому контекст и его тип теперь экспортируются;
// - логика «следующий статус» и «новый id» — в чистых функциях utils/task.ts.
//
// ЛР 4 (доп. задание): контекст запоминает id последней созданной задачи, чтобы
// список подсветил её карточку. Это обычное React-состояние, а не SharedValue:
// «какая задача новая» — данные, а не кадры анимации.
//
// ЛР 5 (доп. задание): restoreTask возвращает удалённую задачу по кнопке «Отменить».

import { createContext, ReactNode, useCallback, useState } from 'react';

import { INITIAL_TASKS } from '../data/initialTasks';
import { CreateTaskInput, Task, UpdateTaskInput } from '../types/task';
import { createTaskId, getNextStatus } from '../utils/task';

// Публичный интерфейс контекста: что могут делать экраны с задачами.
// Как именно хранится массив (useState, сервер, база) — экранам знать не нужно.
// Если в ЛР 7 задачи начнут приходить с сервера, поменяется этот файл, а не экраны.
export interface TasksContextValue {
  tasks: Task[];
  createTask: (input: CreateTaskInput) => Task; // возвращает созданную задачу
  updateTask: (id: string, input: UpdateTaskInput) => void;
  removeTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  getTaskById: (id: string) => Task | undefined; // undefined — такой задачи нет
  restoreTask: (task: Task) => void; // ЛР 5: вернуть удалённую задачу
  // ЛР 4: id только что созданной задачи (null — подсвечивать нечего) и сброс подсветки.
  lastCreatedId: string | null;
  clearLastCreatedId: () => void;
}

// null по умолчанию: так хук useTasks() поймёт, что его вызвали вне провайдера.
export const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);

  // Поля, которые назначает приложение, а не пользователь: id, статус, дата создания.
  function createTask(input: CreateTaskInput): Task {
    const task: Task = {
      ...input,
      id: createTaskId(),
      status: 'active',
      createdAt: new Date().toISOString(), // текущее время в формате ISO
    };
    setTasks((prev) => [task, ...prev]);
    setLastCreatedId(task.id); // список подсветит эту карточку
    return task;
  }

  // useCallback возвращает одну и ту же функцию между перерисовками.
  // Карточка указывает её в зависимостях useEffect; новая функция на каждом
  // рендере перезапускала бы эффект подсветки и сбрасывала таймер.
  const clearLastCreatedId = useCallback(() => setLastCreatedId(null), []);

  // { ...task, ...input } — поля из input заменяют старые, остальные остаются.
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

  // Поиск по id теперь в одном месте, а не на каждом экране.
  function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
  }

  // Возвращаем задачу целиком (с прежними id, статусом и датой создания) в начало списка.
  // some — есть ли уже задача с таким id: двойное нажатие «Отменить» не создаст дубликат.
  function restoreTask(task: Task) {
    setTasks((prev) => (prev.some((item) => item.id === task.id) ? prev : [task, ...prev]));
  }

  // Явный тип value: если забыть операцию, TypeScript сразу укажет на ошибку.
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
