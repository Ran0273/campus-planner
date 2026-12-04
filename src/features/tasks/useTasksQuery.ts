// Запросы чтения задач через useQuery (ЛР 7, пункт 4).
//
// useQuery сам хранит data, состояние загрузки и ошибку, кэширует ответ по ключу
// и умеет повторять запрос (refetch). Экрану остаётся показать нужное состояние.

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getTaskById, getTasks } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { useAuthorizedRequest } from '../../auth/useAuthorizedRequest';
import { TaskListParams } from '../../types/task';
import { taskKeys } from './queryKeys';

// Список задач текущего пользователя (GET /tasks).
// params.status — серверный фильтр (доп. задание): он входит в ключ кэша.
export function useTasksQuery(params: TaskListParams = {}) {
  const { user, accessToken } = useAuth();
  const authorized = useAuthorizedRequest();

  return useQuery({
    // 'guest' — заглушка на момент, когда пользователя ещё нет (запрос тогда выключен, см. enabled).
    queryKey: taskKeys.list(user?.id ?? 'guest', params),
    // queryFn — функция, которая получает данные. Вызывается TanStack Query, а не нами.
    queryFn: () => authorized((token) => getTasks(token, params)),
    // Запрос выполняется, только когда уже есть и токен, и пользователь (требование задания).
    enabled: Boolean(accessToken && user),
    // При смене фильтра показываем прежний список, пока грузится новый, — без «мигания» спиннера.
    placeholderData: keepPreviousData,
  });
}

// Одна задача (GET /tasks/:id) — для экранов деталей и редактирования.
// Отдельный ключ ['tasks', userId, id], как требует задание.
export function useTaskQuery(taskId: string) {
  const { user, accessToken } = useAuth();
  const authorized = useAuthorizedRequest();

  return useQuery({
    queryKey: taskKeys.detail(user?.id ?? 'guest', taskId),
    queryFn: () => authorized((token) => getTaskById(taskId, token)),
    enabled: Boolean(accessToken && user && taskId),
  });
}
