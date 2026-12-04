import {
  CreateTaskInput,
  Task,
  TaskListParams,
  TaskListResponse,
  TaskResponse,
  UpdateTaskInput,
} from '../types/task';
import { apiRequest, apiRequestNoContent } from './client';

function taskPath(id: string): string {
  return `/tasks/${encodeURIComponent(id)}`;
}

export async function getTasks(token: string, params: TaskListParams = {}): Promise<Task[]> {
  const search = new URLSearchParams();
  if (params.status) search.set('status', params.status);
  if (params.q?.trim()) search.set('q', params.q.trim());
  const query = search.toString();

  const body = await apiRequest<TaskListResponse>(query ? `/tasks?${query}` : '/tasks', token);
  return body.items;
}

export async function getTaskById(id: string, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>(taskPath(id), token);
  return body.item;
}

export async function createTask(input: CreateTaskInput, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>('/tasks', token, { method: 'POST', body: input });
  return body.item;
}

export async function updateTask(id: string, input: UpdateTaskInput, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>(taskPath(id), token, { method: 'PATCH', body: input });
  return body.item;
}

export async function deleteTask(id: string, token: string): Promise<void> {
  await apiRequestNoContent(taskPath(id), token, { method: 'DELETE' });
}
