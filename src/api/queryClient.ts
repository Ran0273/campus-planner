// QueryClient — «хранилище» TanStack Query (ЛР 7, пункт 3): кэш ответов сервера
// и настройки запросов для всего приложения.
//
// Создаётся ОДИН раз — здесь, на уровне модуля, а не внутри компонента. Код модуля
// выполняется один раз при первом импорте. Если написать new QueryClient() в функции
// компонента, каждый рендер создавал бы новый пустой кэш, и данные терялись бы.
// В корневом layout он передаётся в <QueryClientProvider client={queryClient}>.

import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './client';

// Ошибки, которые бессмысленно повторять автоматически: ответ будет тем же.
// 400 — неверные данные, 401 — нет сессии, 404 — записи нет.
const NON_RETRYABLE_STATUSES = [400, 401, 404];

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 30 секунд данные считаются свежими: повторный заход на экран не шлёт запрос.
      // 30_000 — то же, что 30000; «_» только для читаемости.
      staleTime: 30_000,
      // По умолчанию TanStack Query повторяет упавший запрос 3 раза. Нам нужно:
      // 400/401/404 — не повторять, сеть и 500 — одна повторная попытка.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && NON_RETRYABLE_STATUSES.includes(error.status)) return false;
        return failureCount < 1;
      },
    },
    mutations: {
      // Изменения не повторяем: повторный POST создал бы вторую такую же задачу
      // (API не проверяет дубликаты).
      retry: false,
    },
  },
});
