import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './client';

const NON_RETRYABLE_STATUSES = [400, 401, 404];

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && NON_RETRYABLE_STATUSES.includes(error.status)) return false;
        return failureCount < 1;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
