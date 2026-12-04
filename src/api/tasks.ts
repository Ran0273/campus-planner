// Слой задач API (ЛР 7, пункт 2). Только здесь собираются адреса /tasks и
// разбираются ответы сервера. Экраны вызывают эти функции через хуки TanStack Query
// (src/features/tasks) и не знают ни про fetch, ни про заголовки.
//
// Токен — последний параметр каждой функции: так требует задание
// (getTasks(token), getTaskById(id, token) и т. д.).

import {
  CreateTaskInput,
  Task,
  TaskListParams,
  TaskListResponse,
  TaskResponse,
  UpdateTaskInput,
} from '../types/task';
import { apiRequest, apiRequestNoContent } from './client';

// Путь к одной задаче. encodeURIComponent — защита от «/» и других символов в id.
function taskPath(id: string): string {
  return `/tasks/${encodeURIComponent(id)}`;
}

// GET /tasks — задачи текущего пользователя. params — серверный фильтр (доп. задание).
export async function getTasks(token: string, params: TaskListParams = {}): Promise<Task[]> {
  // URLSearchParams собирает строку ?status=active&q=... и сам кодирует кириллицу и пробелы.
  const search = new URLSearchParams();
  if (params.status) search.set('status', params.status);
  if (params.q?.trim()) search.set('q', params.q.trim());
  const query = search.toString(); // '' — если параметров нет

  const body = await apiRequest<TaskListResponse>(query ? `/tasks?${query}` : '/tasks', token);
  return body.items; // массив лежит в items, а не в корне ответа
}

// GET /tasks/:id — одна задача. Нет или чужая — 404.
export async function getTaskById(id: string, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>(taskPath(id), token);
  return body.item; // задача лежит в item
}

// POST /tasks — создание. Ответ 200 с созданной задачей (id и даты назначил сервер).
export async function createTask(input: CreateTaskInput, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>('/tasks', token, { method: 'POST', body: input });
  return body.item;
}

// PATCH /tasks/:id — частичное изменение: передаём только меняющиеся поля.
export async function updateTask(id: string, input: UpdateTaskInput, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>(taskPath(id), token, { method: 'PATCH', body: input });
  return body.item; // сервер возвращает задачу целиком
}

// DELETE /tasks/:id — ответ 204 без тела.
export async function deleteTask(id: string, token: string): Promise<void> {
  await apiRequestNoContent(taskPath(id), token, { method: 'DELETE' });
}
