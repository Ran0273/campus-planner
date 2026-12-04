// Изменения задач через useMutation (ЛР 7, пункт 5): создание, изменение, удаление.
//
// useMutation не кэширует результат, как useQuery: он выполняет действие и даёт
// состояние — isPending (идёт запрос), error, а также колбэки onSuccess / onError.
// После успеха кэш задач инвалидируется: TanStack Query помечает данные
// устаревшими и перезапрашивает те, что сейчас на экране. Так список и детали
// всегда совпадают с сервером.

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createTask, deleteTask, updateTask } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { useAuthorizedRequest } from '../../auth/useAuthorizedRequest';
import { useTasksUi } from '../../hooks/useTasksUi';
import { CreateTaskInput, Task, UpdateTaskInput } from '../../types/task';
import { getNextStatus } from '../../utils/task';
import { taskKeys } from './queryKeys';

// Общая часть трёх мутаций: queryClient, id пользователя и «обновить кэш задач».
function useTasksCache() {
  const queryClient = useQueryClient(); // тот самый queryClient из QueryClientProvider
  const { user } = useAuth();
  const userId = user?.id ?? 'guest';

  // invalidateQueries по префиксу ['tasks', userId] — все списки (любой фильтр) и детали.
  // Возвращает Promise: мутация считается завершённой, когда данные перезапрошены.
  const invalidateTasks = () => queryClient.invalidateQueries({ queryKey: taskKeys.all(userId) });

  return { queryClient, userId, invalidateTasks };
}

// Создание (POST /tasks).
export function useCreateTaskMutation() {
  const authorized = useAuthorizedRequest();
  const { invalidateTasks } = useTasksCache();
  const { markCreated } = useTasksUi();

  return useMutation({
    // mutationFn — само действие. Вызывается через mutate(input).
    mutationFn: (input: CreateTaskInput) => authorized((token) => createTask(input, token)),
    // onSuccess получает ответ сервера — созданную задачу с настоящим id.
    onSuccess: (task) => {
      markCreated(task.id); // список подсветит новую карточку (доп. задание ЛР 4)
      return invalidateTasks();
    },
  });
}

// Изменение (PATCH /tasks/:id): форма редактирования и смена статуса.
export function useUpdateTaskMutation() {
  const authorized = useAuthorizedRequest();
  const { queryClient, userId, invalidateTasks } = useTasksCache();

  return useMutation({
    // У mutate один аргумент, поэтому id и поля передаём одним объектом.
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      authorized((token) => updateTask(id, input, token)),
    onSuccess: (task) => {
      // Сервер вернул задачу целиком — сразу кладём её в кэш деталей
      // (экран деталей обновится без ожидания), затем инвалидируем всё про задачи.
      queryClient.setQueryData(taskKeys.detail(userId, task.id), task);
      return invalidateTasks();
    },
  });
}

// Удаление (DELETE /tasks/:id → 204).
export function useDeleteTaskMutation() {
  const authorized = useAuthorizedRequest();
  const { queryClient, userId, invalidateTasks } = useTasksCache();

  return useMutation({
    mutationFn: (id: string) => authorized((token) => deleteTask(id, token)),
    // Второй аргумент onSuccess — то, что передали в mutate (здесь id). _result — ответа нет (204).
    onSuccess: (_result, id) => {
      // Детали удалённой задачи убираем из кэша совсем: перезапрос вернул бы 404.
      queryClient.removeQueries({ queryKey: taskKeys.detail(userId, id), exact: true });
      return invalidateTasks();
    },
  });
}

// Смена статуса — частный случай изменения: отдельного маршрута в API нет,
// это PATCH { status: 'completed' } или { status: 'active' }.
export function useToggleTaskStatus() {
  const mutation = useUpdateTaskMutation();
  return {
    ...mutation, // isPending, error и остальное состояние мутации
    toggleTaskStatus: (task: Task) =>
      mutation.mutate({ id: task.id, input: { status: getNextStatus(task.status) } }),
  };
}
