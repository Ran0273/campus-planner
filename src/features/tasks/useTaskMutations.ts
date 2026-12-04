import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createTask, deleteTask, updateTask } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { useAuthorizedRequest } from '../../auth/useAuthorizedRequest';
import { useTasksUi } from '../../hooks/useTasksUi';
import { CreateTaskInput, Task, UpdateTaskInput } from '../../types/task';
import { getNextStatus } from '../../utils/task';
import { taskKeys } from './queryKeys';

function useTasksCache() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'guest';

  const invalidateTasks = () => queryClient.invalidateQueries({ queryKey: taskKeys.all(userId) });

  return { queryClient, userId, invalidateTasks };
}

export function useCreateTaskMutation() {
  const authorized = useAuthorizedRequest();
  const { invalidateTasks } = useTasksCache();
  const { markCreated } = useTasksUi();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => authorized((token) => createTask(input, token)),
    onSuccess: (task) => {
      markCreated(task.id);
      return invalidateTasks();
    },
  });
}

export function useUpdateTaskMutation() {
  const authorized = useAuthorizedRequest();
  const { queryClient, userId, invalidateTasks } = useTasksCache();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      authorized((token) => updateTask(id, input, token)),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(userId, task.id), task);
      return invalidateTasks();
    },
  });
}

export function useDeleteTaskMutation() {
  const authorized = useAuthorizedRequest();
  const { queryClient, userId, invalidateTasks } = useTasksCache();

  return useMutation({
    mutationFn: (id: string) => authorized((token) => deleteTask(id, token)),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: taskKeys.detail(userId, id), exact: true });
      return invalidateTasks();
    },
  });
}

export function useToggleTaskStatus() {
  const mutation = useUpdateTaskMutation();
  return {
    ...mutation,
    toggleTaskStatus: (task: Task) =>
      mutation.mutate({ id: task.id, input: { status: getNextStatus(task.status) } }),
  };
}
