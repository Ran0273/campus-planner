// Хук-обёртка для всех запросов к задачам (ЛР 7, пункт 7 — недействительная сессия).
//
// 1) подставляет текущий токен из AuthContext — экранам и хукам задач не нужно его искать;
// 2) если сервер ответил 401 — вызывает signOut() (токен и кэш очищаются, открывается вход);
// 3) любые другие ошибки (сеть, 400, 404, 500) просто пробрасывает дальше — выхода НЕ будет,
//    экран покажет ошибку запроса.
//
// Использование: const authorized = useAuthorizedRequest();
//                authorized((token) => getTasks(token));

import { useCallback } from 'react';

import { ApiError, isUnauthorizedError } from '../api/client';
import { useAuth } from './AuthContext';

export function useAuthorizedRequest() {
  const { accessToken, signOut } = useAuth();

  return useCallback(
    // <T> — что вернёт запрос (Task[], Task, void...). request получает токен и делает запрос.
    async <T>(request: (token: string) => Promise<T>): Promise<T> => {
      if (!accessToken) throw new ApiError(401, 'Нет активной сессии.');
      try {
        return await request(accessToken);
      } catch (error) {
        if (isUnauthorizedError(error)) await signOut(); // только 401 → выход
        throw error; // ошибку всё равно отдаём дальше — TanStack Query запишет её в error
      }
    },
    [accessToken, signOut],
  );
}
