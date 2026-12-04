import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getTaskById, getTasks } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { useAuthorizedRequest } from '../../auth/useAuthorizedRequest';
import { TaskListParams } from '../../types/task';
import { taskKeys } from './queryKeys';

export function useTasksQuery(params: TaskListParams = {}) {
  const { user, accessToken } = useAuth();
  const authorized = useAuthorizedRequest();

  return useQuery({
    queryKey: taskKeys.list(user?.id ?? 'guest', params),
    queryFn: () => authorized((token) => getTasks(token, params)),
    enabled: Boolean(accessToken && user),
    placeholderData: keepPreviousData,
  });
}

export function useTaskQuery(taskId: string) {
  const { user, accessToken } = useAuth();
  const authorized = useAuthorizedRequest();

  return useQuery({
    queryKey: taskKeys.detail(user?.id ?? 'guest', taskId),
    queryFn: () => authorized((token) => getTaskById(taskId, token)),
    enabled: Boolean(accessToken && user && taskId),
  });
}
