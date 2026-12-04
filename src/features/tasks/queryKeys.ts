import { TaskListParams } from '../../types/task';

export const taskKeys = {
  all: (userId: string) => ['tasks', userId] as const,
  list: (userId: string, params: TaskListParams) => ['tasks', userId, params] as const,
  detail: (userId: string, taskId: string) => ['tasks', userId, taskId] as const,
};
